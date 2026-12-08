// Prints do painel do Cashing com dados fictícios, para a central de ajuda.
//
// O painel (repositório cashingfront) roda localmente e este script abre as telas num navegador
// de verdade, respondendo no próprio navegador as chamadas à API (/apiBase) com a loja fictícia de
// ./mock. Nada chega a uma API ou banco real.
//
//   1. No cashingfront: npx nuxt dev --port 3100 --host 127.0.0.1
//   2. Aqui: npm run prints:cashing                    # todos os prints
//            npm run prints:cashing -- --only cupons   # só os ids que casam com a regex
//            npm run prints:cashing -- --explore /coupons   # abre a tela e lista as rotas sem simulação
//
// Um print com aviso de erro, imagem quebrada, carregamento pela metade ou gráfico em branco não é
// salvo: o script mostra o problema e termina com erro.
//
// Variáveis: CASHING_FRONT_URL (padrão http://127.0.0.1:3100), PRINTS_BROWSER (canal do navegador
// instalado, padrão msedge; chrome também serve).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { openInPanel } from './helpers.mjs';
import { createRouter } from './mock/router.mjs';
import { shots } from './shots/index.mjs';

const BASE = (process.env.CASHING_FRONT_URL || 'http://127.0.0.1:3100').replace(/\/+$/, '');
const ROOT = path.resolve(import.meta.dirname, '../..');
const IMAGES = path.join(ROOT, 'content/images');
const SCRATCH = path.join(ROOT, '.prints');

const args = process.argv.slice(2);
const flag = (name) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};
const only = flag('only') ? new RegExp(flag('only')) : null;
const explore = flag('explore');
const locales = (flag('locale') || 'pt,es').split(',');

// Tela de notebook comum, em alta densidade: nítido na central de ajuda sem pesar
const DESKTOP = { width: 1366, height: 820 };

async function openContext(browser, locale, viewport = DESKTOP, adjust = []) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1.5,
    locale: locale === 'es' ? 'es-ES' : 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const host = new URL(BASE).hostname;
  // A sessão: o painel só confere o cookie de expiração (o token fica num cookie httpOnly)
  await context.addCookies([
    { name: 'token_exp', value: String(Date.now() + 7 * 24 * 3600_000), domain: host, path: '/' },
  ]);
  const router = createRouter({ locale, adjust });
  await context.route(`${BASE}/apiBase/**`, router.handle);
  // Nada sai para a internet (métricas, tempo real, monitoramento): o print não depende de rede
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
  return { context, router };
}

/** Espera a tela assentar: sem esqueleto de carregamento e sem requisições pendentes */
async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page
    .waitForFunction(() => !document.querySelector('[aria-busy="true"], .animate-pulse'), null, { timeout: 8000 })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // Os avisos do modo de desenvolvimento do painel e os sublinhados do corretor ortográfico não entram no print
  await page.addStyleTag({
    content: 'nuxt-devtools-frame, #nuxt-devtools-container, vite-error-overlay, [id^="nuxt-devtools"] { display: none !important; }'
      + ' ::spelling-error, ::grammar-error { text-decoration: none !important; }',
  });
  await page.waitForTimeout(400);
}

/**
 * Abre a tela do print. Por padrão entra pelo início e navega por dentro do painel (`openInPanel`):
 * carregar o endereço direto deixa os gráficos em branco. `direct: true` carrega o endereço (login).
 */
async function openShot(page, shot) {
  if (shot.direct || shot.path === '/') {
    await page.goto(`${BASE}${shot.path}`);
    return;
  }
  await page.goto(`${BASE}/`);
  await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$router), null, { timeout: 60_000 });
  await openInPanel(page, shot.path);
}

// Textos que nunca podem aparecer num print da central de ajuda
const BROKEN_TEXT = /Element not found|TypeError|ReferenceError|Cannot read|reading '|is not a function|Não foi possível carregar|No se pudo cargar|Algo deu errado|Algo salió mal|Something went wrong|undefined|NaN|\[object Object\]/;

/**
 * O que deixa um print impróprio para a central: aviso de erro na tela, imagem quebrada, esqueleto
 * de carregamento ou gráfico que falhou ao desenhar. Com problema, o print não é salvo.
 */
async function problemsOf(page, chartFailures) {
  const found = await page.evaluate((pattern) => {
    const broken = new RegExp(pattern);
    const visible = (node) => {
      const box = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
    };
    const issues = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim();
      const parent = walker.currentNode.parentElement;
      if (text && broken.test(text) && parent && !parent.closest('script, style, [data-print-ok]') && visible(parent)) {
        issues.push(`texto de erro: "${text.slice(0, 80)}"`);
      }
    }
    for (const image of document.images) {
      if (visible(image) && image.complete && image.naturalWidth === 0) issues.push(`imagem quebrada: ${image.src.slice(0, 80)}`);
    }
    if ([...document.querySelectorAll('[aria-busy="true"], .animate-pulse')].some(visible)) issues.push('carregamento pela metade');
    return [...new Set(issues)];
  }, BROKEN_TEXT.source);
  if (chartFailures.length) found.push(`gráfico em branco (${chartFailures[0]})`);
  return found;
}

/**
 * Fotografa a tela inteira, um elemento (`clip` como seletor) ou uma área (`clip` como função que
 * devolve um locator ou um retângulo, ex.: `areaOf`). O PNG sai com paleta reduzida: a tela do
 * painel tem poucas cores, e o arquivo fica bem menor sem perda visível.
 */
async function capture(page, shot, file, context = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let buffer;
  const target = typeof shot.clip === 'function' ? await shot.clip(page, context) : shot.clip;
  if (typeof target === 'string') {
    buffer = await page.locator(target).first().screenshot({ animations: 'disabled' });
  } else if (target && typeof target.screenshot === 'function') {
    buffer = await target.screenshot({ animations: 'disabled' });
  } else {
    buffer = await page.screenshot({ clip: target, fullPage: Boolean(shot.fullPage), animations: 'disabled' });
  }
  await sharp(buffer).png({ palette: true, quality: 90, compressionLevel: 9, effort: 8 }).toFile(file);
}

async function main() {
  const browser = await chromium.launch({ channel: process.env.PRINTS_BROWSER || 'msedge' });

  if (explore) {
    const locale = locales[0];
    const { context, router } = await openContext(browser, locale);
    const page = await context.newPage();
    page.on('console', (message) => message.type() === 'error' && console.log('[console]', message.text()));
    await openShot(page, { path: explore });
    await settle(page);
    const file = path.join(SCRATCH, `explore-${explore.replace(/[^a-z0-9]+/gi, '-')}.png`);
    await capture(page, {}, file);
    console.log(`URL final: ${page.url()}\nPrint: ${file}`);
    console.log('Rotas sem simulação:', [...router.missing.keys()]);
    await browser.close();
    return;
  }

  const selected = shots.filter((shot) => !only || only.test(shot.id));
  const missing = new Map();
  for (const locale of locales) {
    for (const shot of selected) {
      if (shot.locales && !shot.locales.includes(locale)) continue;
      const { context, router } = await openContext(browser, locale, shot.viewport ?? DESKTOP, shot.mock);
      const page = await context.newPage();
      const chartFailures = [];
      page.on('console', (message) => /Element not found/.test(message.text()) && chartFailures.push(message.text().slice(0, 60)));
      page.on('pageerror', (error) => /Element not found/.test(error.message) && chartFailures.push(error.message.slice(0, 60)));
      try {
        await openShot(page, shot);
        await settle(page);
        if (shot.prepare) {
          await shot.prepare(page, { locale });
          await settle(page);
        }
        const problems = await problemsOf(page, chartFailures);
        if (problems.length) throw new Error(`print com problema: ${problems.join('; ')}`);
        const out = path.join(IMAGES, locale === 'pt' ? '' : locale, `${shot.out}.png`);
        await capture(page, shot, out, { locale });
        console.log(`ok  ${locale} ${shot.id}`);
      } catch (error) {
        console.log(`ERRO ${locale} ${shot.id}: ${error.message.split('\n')[0]}`);
        process.exitCode = 1;
      }
      for (const key of router.missing.keys()) missing.set(key, shot.id);
      await context.close();
    }
  }
  if (missing.size) console.log('Rotas sem simulação:', Object.fromEntries(missing));
  await browser.close();
}

main();
