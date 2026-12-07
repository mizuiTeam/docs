import Link from 'next/link';
import { getFirstPageHref } from '@/lib/docs/navigation';
import { getRequestLocale, getRequestMessages } from '@/lib/i18n/request';

export default function NotFound() {
  const t = getRequestMessages();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-24 text-center">
      <title>{t.notFound.title}</title>
      <p className="text-5xl font-semibold text-primary dark:text-primary-light">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-gray-200">{t.notFound.title}</h1>
      <p className="mt-2 text-base text-gray-600 dark:text-gray-400">{t.notFound.description}</p>
      <Link
        href={getFirstPageHref(getRequestLocale()) ?? '/'}
        className="mt-6 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
      >
        {t.notFound.action}
      </Link>
    </div>
  );
}
