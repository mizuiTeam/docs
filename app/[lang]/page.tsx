import { notFound, redirect } from 'next/navigation';
import { getFirstPageHref } from '@/lib/docs/navigation';

/** Como no Mintlify: a raiz de cada idioma abre a primeira página da navegação. */
export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const href = getFirstPageHref((await params).lang);
  if (!href) notFound();
  redirect(href);
}
