import 'server-only';
import { cached } from '@/lib/cache';
import { getConfig } from '@/lib/docs/config';
import { getDefaultLocale, getLocales } from '@/lib/docs/locales';
import type { Page } from '@/lib/docs/pages';
import { getMessages } from '@/lib/i18n/locale';
import { headingTitle } from '@/lib/mdx/headings';
import { blockText, cleanText, jsxAttribute, parsePageTree } from '@/lib/mdx/page-tree';
import { visit, type MdNode } from '@/lib/mdx/tree';
import { getOrigin } from '@/lib/site';
import { absoluteUrl, breadcrumbLinks, ogImageHref, pageLastModified } from './page';

const MAX_TEXT = 2000;
const isQuestion = (text: string) => /\?\s*$/.test(text);
// "1. O vídeo está ativo?" -> "O vídeo está ativo?"
const questionName = (text: string) => text.replace(/^\d+[.)]\s*/, '');
const isJsx = (node: MdNode, name: string) =>
  (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === name;
const textOf = (nodes: MdNode[]) => cleanText(nodes.map(blockText).join(' ')).slice(0, MAX_TEXT);

interface Question {
  name: string;
  answer: string;
}

interface HowTo {
  name: string;
  steps: { name: string; text: string; image?: string }[];
}

function firstImage(node: MdNode): string | undefined {
  let src: string | undefined;
  visit(node, (child) => {
    if (src) return;
    if (isJsx(child, 'img')) src = jsxAttribute(child, 'src');
    else if (child.type === 'image' && typeof child.url === 'string') src = child.url;
  });
  return src;
}

/**
 * Perguntas e passo a passo da página, lidos da estrutura do conteúdo:
 * seções com título em forma de pergunta e <Accordion title="...?"> viram FAQ; cada <Steps> vira um HowTo.
 */
function extractAnswers(page: Page): { questions: Question[]; howTos: HowTo[] } {
  const tree = parsePageTree(page);
  const questions: Question[] = [];
  const howTos: HowTo[] = [];
  let open: { name: string; nodes: MdNode[] } | undefined;
  let section = page.title;

  const closeQuestion = () => {
    const answer = open && textOf(open.nodes);
    if (open && answer) questions.push({ name: open.name, answer });
    open = undefined;
  };

  for (const node of tree.children ?? []) {
    if (node.type === 'heading' && (node.depth === 2 || node.depth === 3)) {
      closeQuestion();
      section = headingTitle(node);
      if (isQuestion(section)) open = { name: questionName(section), nodes: [] };
      continue;
    }
    open?.nodes.push(node);

    visit(node, (child) => {
      const title = isJsx(child, 'Accordion') ? jsxAttribute(child, 'title') : undefined;
      if (title && isQuestion(title) && !open) {
        const answer = textOf(child.children ?? []);
        if (answer) questions.push({ name: questionName(title), answer });
      }
      if (!isJsx(child, 'Steps')) return;
      const steps = (child.children ?? [])
        .filter((step) => isJsx(step, 'Step'))
        .map((step) => ({
          name: jsxAttribute(step, 'title') ?? '',
          text: textOf(step.children ?? []),
          image: firstImage(step),
        }))
        .filter((step) => step.name || step.text);
      // "Cartpanda: Passo a passo" em vez de só "Passo a passo".
      if (steps.length >= 2) howTos.push({ name: section === page.title ? section : `${page.title}: ${section}`, steps });
    });
  }
  closeQuestion();
  return { questions, howTos };
}

/** JSON-LD da página (schema.org): organização, site, artigo, trilha, FAQ e passo a passo. */
export function buildPageJsonLd(page: Page, breadcrumbs: string[]) {
  return cached(`jsonld:${page.href}`, () => {
    const config = getConfig();
    const origin = getOrigin();
    const url = absoluteUrl(page.href);
    const organizationId = `${origin}/#organization`;
    const websiteId = `${origin}/#website`;
    const { questions, howTos } = extractAnswers(page);
    const product = breadcrumbs[0];
    const image = absoluteUrl(ogImageHref(page));

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: config.name,
        url: origin || undefined,
        logo: absoluteUrl('/logo/logo-mizui.png'),
        sameAs: Object.values(config.footer?.socials ?? {}),
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: absoluteUrl('/'),
        name: `${getMessages(getDefaultLocale()).site.helpCenter} ${config.name}`,
        description: getMessages(page.locale).site.description,
        inLanguage: getLocales(),
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: page.title,
        description: page.description,
        url,
        mainEntityOfPage: url,
        inLanguage: page.locale,
        image,
        dateModified: pageLastModified(page),
        articleSection: breadcrumbs.join(' / ') || undefined,
        about: product ? { '@type': 'SoftwareApplication', name: product, applicationCategory: 'BusinessApplication' } : undefined,
        isPartOf: { '@id': websiteId },
        publisher: { '@id': organizationId },
        author: { '@id': organizationId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: breadcrumbLinks(page, breadcrumbs).map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: absoluteUrl(item.href),
        })),
      },
    ];

    if (questions.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: page.locale,
        mainEntity: questions.map((question) => ({
          '@type': 'Question',
          name: question.name,
          acceptedAnswer: { '@type': 'Answer', text: question.answer },
        })),
      });
    }

    howTos.forEach((howTo, index) =>
      graph.push({
        '@type': 'HowTo',
        '@id': `${url}#howto-${index + 1}`,
        name: howTo.name,
        description: howTos.length === 1 ? page.description : undefined,
        inLanguage: page.locale,
        step: howTo.steps.map((step, position) => ({
          '@type': 'HowToStep',
          position: position + 1,
          name: step.name || undefined,
          text: step.text || step.name,
          image: step.image?.startsWith('/') ? absoluteUrl(step.image) : step.image,
        })),
      }),
    );

    return { '@context': 'https://schema.org', '@graph': graph };
  });
}

/** Serializa para <script type="application/ld+json"> sem permitir fechar a tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
