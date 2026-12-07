import Link from 'next/link';
import { LanguageMenu, type LanguageOption } from '@/components/i18n/language-switcher';
import { SearchButton } from '@/components/search/search-button';
import { ThemeToggle } from '@/components/theme/theme-toggle';

interface NavbarProps {
  logo: { light: string; dark: string; href: string } | null;
  name: string;
  links: { label: string; href: string }[];
  primary?: { label: string; href: string };
  languages: LanguageOption[];
}

export function Navbar({ logo, name, links, primary, languages }: NavbarProps) {
  return (
    <header
      id="navbar"
      className="sticky top-0 z-30 w-full border-b border-gray-500/5 bg-background-light/90 backdrop-blur-md dark:border-gray-300/[0.06] dark:bg-background-dark/90"
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 lg:px-8">
        <div className="flex flex-1 items-center">
          <Link href={logo?.href ?? '/'} className="flex items-center" aria-label={name}>
            {logo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.light} alt={name} className="h-7 w-auto dark:hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.dark} alt={name} className="hidden h-7 w-auto dark:block" />
              </>
            ) : (
              <span className="text-lg font-semibold text-gray-900 dark:text-gray-200">{name}</span>
            )}
          </Link>
        </div>

        <div className="flex justify-center lg:w-full lg:max-w-[28rem]">
          <SearchButton />
        </div>

        <div className="flex flex-1 items-center justify-end gap-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 lg:block dark:text-gray-400 dark:hover:text-gray-200"
            >
              {link.label}
            </a>
          ))}
          {primary && (
            <a
              href={primary.href}
              className="hidden rounded-xl bg-primary-dark px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 lg:block"
            >
              {primary.label}
            </a>
          )}
          <LanguageMenu languages={languages} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
