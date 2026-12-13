import { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/seo/config';
import { getBlogPosts } from '@/lib/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;
  // Stable date for static pages. Do NOT use `new Date()` here: a fresh
  // timestamp on every deploy makes <lastmod> churn, which teaches Google the
  // freshness signal is untrustworthy and suppresses recrawl. Bump this only
  // when the static pages' content actually changes.
  const lastModified = new Date('2026-07-21');
  const servicesLastModified = new Date('2026-12-13');

  // Define pages with their localized paths and hreflang alternates
  const pages: Array<{
    en: string;
    pl: string;
    priority: number;
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    // Override the x-default target. Only the homepage needs this: the apex is
    // the Accept-Language redirector, which is what x-default is defined for.
    xDefault?: string;
  }> = [
    // Homepage
    {
      en: '/en',
      pl: '/pl',
      priority: 1.0,
      changeFrequency: 'weekly',
      xDefault: '/',
    },
    // About
    {
      en: '/en/about',
      pl: '/pl/o-mnie',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // Contact
    {
      en: '/en/contact',
      pl: '/pl/kontakt',
      priority: 0.7,
      changeFrequency: 'monthly',
    },
    // Projects
    {
      en: '/en/projects',
      pl: '/pl/projekty',
      priority: 0.8,
      changeFrequency: 'weekly',
    },
    // Blog listing
    {
      en: '/en/blog',
      pl: '/pl/artykuly',
      priority: 0.8,
      changeFrequency: 'weekly',
    },
    // Services main page
    {
      en: '/en/services',
      pl: '/pl/uslugi',
      priority: 0.9,
      changeFrequency: 'monthly',
    },
    // Service: Web Development
    {
      en: '/en/services/web-development',
      pl: '/pl/uslugi/tworzenie-stron',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // Service: SaaS & Web Apps
    {
      en: '/en/services/saas-web-apps',
      pl: '/pl/uslugi/aplikacje-webowe',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // Service: E-commerce
    {
      en: '/en/services/ecommerce-development',
      pl: '/pl/uslugi/sklepy-internetowe',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // Service: SEO & Performance
    {
      en: '/en/services/seo-performance-optimization',
      pl: '/pl/uslugi/pozycjonowanie',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // Service: AI Integration
    {
      en: '/en/services/ai-integration',
      pl: '/pl/uslugi/integracja-ai',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
    // FAQ
    {
      en: '/en/faq',
      pl: '/pl/pytania',
      priority: 0.7,
      changeFrequency: 'monthly',
    },
    // Case Study: FlowMate
    {
      en: '/en/projects/flowmate',
      pl: '/pl/projekty/flowmate',
      priority: 0.8,
      changeFrequency: 'monthly',
    },
  ];

  // Generate sitemap entries with hreflang alternates
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // The apex. Google canonicalised the English homepage to `/` (the 307 in
  // middleware.ts is language-varying, so Google keeps the redirecting URL) and
  // then reported /en as "Duplicate without user-selected canonical". Declaring
  // the apex here stops the URL Google actually indexed from being absent from
  // our own sitemap. Listed first so it reads as the entry point.
  sitemapEntries.push({
    url: `${baseUrl}/`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 1.0,
    alternates: {
      languages: {
        en: `${baseUrl}/en`,
        pl: `${baseUrl}/pl`,
        'x-default': `${baseUrl}/`,
      },
    },
  });

  pages.forEach((page) => {
    const xDefault = `${baseUrl}${page.xDefault ?? page.en}`;
    const pageLastModified = /^\/en\/services(?:\/|$)/.test(page.en) ? servicesLastModified : lastModified;

    // English version
    sitemapEntries.push({
      url: `${baseUrl}${page.en}`,
      lastModified: pageLastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: {
        languages: {
          en: `${baseUrl}${page.en}`,
          pl: `${baseUrl}${page.pl}`,
          'x-default': xDefault,
        },
      },
    });

    // Polish version
    sitemapEntries.push({
      url: `${baseUrl}${page.pl}`,
      lastModified: pageLastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: {
        languages: {
          en: `${baseUrl}${page.en}`,
          pl: `${baseUrl}${page.pl}`,
          'x-default': xDefault,
        },
      },
    });
  });

  // Add blog posts dynamically. Enumerate BOTH locales and dedupe by the EN
  // canonical path so a PL-only article (no EN twin) is still discoverable.
  const [enPosts, plPosts] = await Promise.all([
    getBlogPosts('en'),
    getBlogPosts('pl'),
  ]);
  const postsByEn = new Map<string, { en: string; pl: string; lastmod: string }>();
  for (const post of [...enPosts, ...plPosts]) {
    postsByEn.set(post.hrefLang.en, {
      en: post.hrefLang.en,
      pl: post.hrefLang.pl,
      lastmod: post.dateModified || post.datePublished,
    });
  }

  for (const post of postsByEn.values()) {
    const enPath = post.en;
    const plPath = post.pl;

    // English version
    sitemapEntries.push({
      url: `${baseUrl}${enPath}`,
      lastModified: new Date(post.lastmod),
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: `${baseUrl}${enPath}`,
          pl: `${baseUrl}${plPath}`,
          'x-default': `${baseUrl}${enPath}`,
        },
      },
    });

    // Polish version
    sitemapEntries.push({
      url: `${baseUrl}${plPath}`,
      lastModified: new Date(post.lastmod),
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: `${baseUrl}${enPath}`,
          pl: `${baseUrl}${plPath}`,
          'x-default': `${baseUrl}${enPath}`,
        },
      },
    });
  }

  return sitemapEntries;
}
