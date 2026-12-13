import type { SupportedLocale } from '@/types/i18n';

type ServiceLink = { href: string; lead: string; label: string };

// Editorial links for indexed articles where the next step fits the reader's
// question. This does not modify their Contentful copy or add site-wide links.
const related: Record<SupportedLocale, Readonly<Record<string, ServiceLink>>> = {
  en: {
    'html-first-websites-winning-again': {
      href: '/en/services',
      lead: 'Deciding whether you need a simple site, a rebuild or an app?',
      label: 'Compare website and app services',
    },
    'custom-web-app-vs-ready-made-software': {
      href: '/en/services/web-development',
      lead: 'If customers only need to read your offer and get in touch, you may not need an app.',
      label: 'See what a custom business website includes',
    },
    'ai-automation-finding-businesses-without-websites': {
      href: '/en/services/saas-web-apps',
      lead: 'If your workflow needs a shared queue, approvals and a dashboard, give it a home your team can use.',
      label: 'Explore custom workflow apps',
    },
  },
  pl: {
    'aplikacja-dedykowana-czy-gotowy-program': {
      href: '/pl/uslugi',
      lead: 'Jeśli zakres projektu nie jest jeszcze jasny, zacznij od porównania usług.',
      label: 'Sprawdź, czy potrzebujesz strony, aplikacji czy sklepu',
    },
    'koszt-strony-internetowej-dla-malej-firmy': {
      href: '/pl/uslugi/sklepy-internetowe',
      lead: 'Jeśli klienci mają składać zamówienia i płacić online, do budżetu dochodzą koszyk oraz obsługa płatności.',
      label: 'Zobacz, co obejmuje budowa sklepu internetowego',
    },
  },
};

export function getRelatedService(locale: SupportedLocale, slug: string): ServiceLink | undefined {
  const links = related[locale];
  return Object.hasOwn(links, slug) ? links[slug] : undefined;
}
