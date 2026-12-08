// Prints da loja virtual: como cada recurso de conversão da Mizui aparece para quem compra.
//
// Uma loja Nuvemshop fictícia (Loja Florescer, ./store) roda localmente com os bundles de verdade
// das features (repositório scripts, compilados fora dele em .prints/storefront-dist) e a API da
// Mizui respondida no próprio navegador (./mock). Nada sai para a internet.
//
//   npm run prints:loja                              # todos os prints, em pt e es
//   npm run prints:loja -- --only '^cupons'          # só os ids que casam com a regex
//   npm run prints:loja -- --only '^cupons' --locale pt --debug
//   npm run prints:loja -- --build                   # recompila os bundles antes
//   npm run prints:loja -- --build coupon,shipping   # recompila só esses
//
// Variáveis: SCRIPTS_REPO (padrão ../scripts, ao lado deste repositório) e PRINTS_BROWSER (canal do
// navegador instalado, padrão msedge; chrome também serve).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { NOW } from '../cashing-prints/mock/data.mjs';
import { assetFor } from './mock/assets.mjs';
import { createApi } from './mock/index.mjs';
import { buildLines, cartCookie } from './store/cart.mjs';
import { startStore } from './store/server.mjs';
import { shots } from './shots/index.mjs';
import { settle } from './helpers.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const IMAGES = path.join(ROOT, 'content/images');
const SCRATCH = path.join(ROOT, '.prints');
const DIST = path.join(SCRATCH, 'storefront-dist');
const SCRIPTS_REPO = path.resolve(process.env.SCRIPTS_REPO || path.join(ROOT, '../scripts'));

const FEATURES = ['cashbacks', 'coupon', 'discounts', 'evaluations', 'gifts', 'lead_captures', 'measurement_guide', 'offers', 'personal_shopper', 'shipping', 'virtual_try_on', 'warnme'];

const args = process.argv.slice(2);
const flag = (name) => {
  const index = args.indexOf(`--${name}`);
  if (index === -1) return undefined;
  const value = args[index + 1];
  return value && !value.startsWith('--') ? value : true;
};
const only = typeof flag('only') === 'string' ? new RegExp(flag('only')) : null;
const locales = (typeof flag('locale') === 'string' ? flag('locale') : 'pt,es').split(',');
const debug = Boolean(flag('debug'));

// Notebook comum em alta densidade; o celular é um iPhone de tamanho médio
const DESKTOP = { viewport: { width: 1366, height: 820 }, deviceScaleFactor: 1.5 };
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

/**
 * Compila os bundles da loja no repositório scripts sem escrever nada nele: o `vite build` lê
 * APP/FEATURE/PLATFORM do ambiente (que ganha do dev.config.json) e a saída vai para .prints.
 */
function build(features) {
  for (const feature of features) {
    console.log(`build ${feature}`);
    const result = spawnSync(
      'npx',
      ['vite', 'build', '--mode', 'production', '--configLoader', 'runner', '--outDir', path.join(DIST, feature), '--emptyOutDir'],
      { cwd: SCRIPTS_REPO, env: { ...process.env, APP: 'cashing', FEATURE: feature, PLATFORM: 'nuvemshop' }, stdio: debug ? 'inherit' : 'ignore', shell: true },
    );
    if (result.status !== 0) throw new Error(`O build de ${feature} falhou (rode com --debug para ver o log)`);
  }
}

const resolve = (value, context) => (typeof value === 'function' ? value(context) : value);

async function openPage(browser, store, shot, locale) {
  const device = shot.viewport === 'mobile' ? MOBILE : DESKTOP;
  const context = await browser.newContext({
    ...device,
    locale: locale === 'es' ? 'es-AR' : 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const ctx = { locale };
  const cookies = [{ name: 'flr_lang', value: locale, url: store.url }];
  const cart = resolve(shot.cart, ctx);
  if (cart?.length) {
    const [name, value] = cartCookie(buildLines(cart)).split(';')[0].split('=');
    cookies.push({ name, value, url: store.url });
  }
  if (shot.customer) cookies.push({ name: 'flr_customer', value: String(shot.customer), url: store.url });
  await context.addCookies(cookies);

  const api = createApi({ locale, shot });
  // Nada sai para a internet: só a loja local, a API simulada e as ilustrações do CDN desenhadas aqui
  await context.route(/^https?:\/\//, (route) => {
    const url = route.request().url();
    if (url.startsWith(store.url)) return route.fallback();
    if (url.startsWith('https://api.cashing.com.br/')) return api.handle(route);
    if (url.startsWith('https://static.cashing.com.br/')) return route.fulfill(assetFor(url));
    if (debug) console.log(`  bloqueado: ${url}`);
    return route.abort();
  });

  await context.addInitScript(
    ({ modules, storage }) => {
      window.__PRINT_MODULES__ = modules;
      for (const [key, value] of Object.entries(storage.local ?? {})) localStorage.setItem(key, value);
      for (const [key, value] of Object.entries(storage.session ?? {})) sessionStorage.setItem(key, value);
    },
    { modules: resolve(shot.modules, ctx) ?? {}, storage: resolve(shot.storage, ctx) ?? {} },
  );

  const page = await context.newPage();
  // Data fixa: contagens regressivas e prazos saem iguais a cada execução
  await page.clock.setFixedTime(shot.now ?? NOW);
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
    if (debug) console.log(`  [${message.type()}] ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return { context, page, api, errors };
}

// Texto que nunca pode aparecer num print: valor indefinido, erro de código ou falha de carregamento
const BROKEN_TEXT = /undefined|NaN|TypeError|Não foi possível|No fue posible|No se pudo/;

/**
 * Confere a página antes do print: nenhum texto quebrado e nenhuma imagem sem carregar, também
 * dentro das raízes isoladas (Shadow DOM) dos widgets.
 */
async function assertClean(page) {
  const problems = await page.evaluate((pattern) => {
    const regex = new RegExp(pattern);
    const found = [];
    const visit = (root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode.textContent;
        const parent = walker.currentNode.parentElement;
        if (regex.test(text) && parent && !parent.closest('script, style') && parent.getClientRects().length) found.push(`texto: ${text.trim().slice(0, 80)}`);
      }
      root.querySelectorAll('img').forEach((img) => {
        if (img.getClientRects().length && img.complete && !img.naturalWidth) found.push(`imagem: ${img.src.slice(0, 80)}`);
      });
      root.querySelectorAll('*').forEach((node) => node.shadowRoot && visit(node.shadowRoot));
    };
    visit(document.body);
    return found;
  }, BROKEN_TEXT.source);
  if (problems.length) throw new Error(`print com problema: ${problems.join(' | ')}`);
}

/** PNG com paleta reduzida: a loja tem poucas cores e o arquivo fica bem menor sem perda visível */
async function capture(page, shot, file, ctx) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const target = shot.clip ? await shot.clip(page, ctx) : undefined;
  const buffer =
    target && typeof target.screenshot === 'function'
      ? await target.screenshot({ animations: 'disabled' })
      : await page.screenshot({ clip: target, fullPage: Boolean(shot.fullPage), animations: 'disabled' });
  await sharp(buffer).png({ palette: true, quality: 92, compressionLevel: 9, effort: 8 }).toFile(file);
}

async function main() {
  const rebuild = flag('build');
  if (rebuild) build(rebuild === true ? FEATURES : rebuild.split(','));
  const absent = FEATURES.filter((feature) => !fs.existsSync(path.join(DIST, feature, 'nuvemshop.js')));
  if (absent.length) build(absent);

  const store = await startStore({ dist: DIST });
  const browser = await chromium.launch({ channel: process.env.PRINTS_BROWSER || 'msedge' });
  const selected = shots.filter((shot) => !only || only.test(shot.id));
  if (!selected.length) console.log('Nenhum print com esse id.');

  for (const locale of locales) {
    for (const shot of selected) {
      if (shot.locales && !shot.locales.includes(locale)) continue;
      const { context, page, api, errors } = await openPage(browser, store, shot, locale);
      const ctx = { locale, store, api };
      try {
        await page.goto(`${store.url}${resolve(shot.url, ctx)}`);
        await settle(page);
        if (shot.waitFor) await page.locator(resolve(shot.waitFor, ctx)).first().waitFor({ state: 'visible', timeout: 10000 });
        if (shot.prepare) {
          await shot.prepare(page, ctx);
          await settle(page, 400);
        }
        const file = path.join(IMAGES, locale === 'pt' ? '' : locale, 'conversao', shot.page, 'loja', `${shot.out}.png`);
        await assertClean(page);
        await capture(page, shot, file, ctx);
        console.log(`ok   ${locale} ${shot.id}`);
      } catch (error) {
        console.log(`ERRO ${locale} ${shot.id}: ${error.message.split('\n')[0]}`);
        await page.screenshot({ path: path.join(SCRATCH, `erro-${locale}-${shot.id}.png`) }).catch(() => {});
        process.exitCode = 1;
      }
      for (const route of api.missing) console.log(`     sem simulação: ${route}`);
      for (const signal of api.signals) console.log(`     telemetria: ${signal}`);
      for (const error of errors) console.log(`     console: ${error.slice(0, 200)}`);
      await context.close();
    }
  }
  await browser.close();
  await store.close();
}

main();
