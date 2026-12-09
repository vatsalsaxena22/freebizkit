export const SITE_NAME = 'FreeBizKit'
export const SITE_TAGLINE = 'Free business tools that work in your browser'
export const SITE_DESCRIPTION =
  'Free invoice, quotation and receipt generators plus GST, margin, markup, discount, freelance rate and ROI calculators. No sign-up, no server uploads — everything runs in your browser.'
export const SITE_URL = 'https://freebizkit.netlify.app'
export const THEME_COLOR = '#27845F'
export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: 'FreeBizKit — Less busywork. More business. Free invoice, quotation and receipt generators plus business calculators.',
}

const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

/**
 * Absolute canonical URL for a page path, always with a trailing slash — the form
 * Netlify serves prerendered pages at, so canonicals never point at a redirect.
 */
export function absoluteUrl(path: string) {
  const clean = `/${path}`.replace(/\/+/g, '/').replace(/\/$/, '')
  return `${SITE_URL}${clean}/`
}

/**
 * Build the standard per-page <head> set: title, description, robots, canonical,
 * Open Graph and Twitter card tags. Pass `noindex` for private or utility pages.
 */
export function pageHead({
  title,
  description,
  path,
  noindex = false,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  noindex?: boolean
  type?: 'website' | 'article'
}) {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
  const url = absoluteUrl(path)
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { name: 'robots', content: noindex ? 'noindex, nofollow' : INDEX_ROBOTS },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: OG_IMAGE.url },
      { property: 'og:image:secure_url', content: OG_IMAGE.url },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: String(OG_IMAGE.width) },
      { property: 'og:image:height', content: String(OG_IMAGE.height) },
      { property: 'og:image:alt', content: OG_IMAGE.alt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: OG_IMAGE.url },
      { name: 'twitter:image:alt', content: OG_IMAGE.alt },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

function jsonLd(data: Record<string, unknown>) {
  return {
    type: 'application/ld+json',
    // Escape "<" so content can never close the script tag early.
    children: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(
      /</g,
      '\\u003c',
    ),
  }
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return jsonLd({
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  })
}

/** Breadcrumb trail; the home page is added automatically. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const trail = [{ name: 'Home', path: '/' }, ...items]
  return jsonLd({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  })
}

/** Describes a free, browser-based tool page as a WebApplication. */
export function webAppJsonLd({
  name,
  description,
  path,
  category = 'BusinessApplication',
}: {
  name: string
  description: string
  path: string
  category?: string
}) {
  return jsonLd({
    '@type': 'WebApplication',
    name,
    description,
    url: absoluteUrl(path),
    applicationCategory: category,
    operatingSystem: 'Any (runs in a web browser)',
    browserRequirements: 'Requires JavaScript. Works offline once installed.',
    isAccessibleForFree: true,
    image: OG_IMAGE.url,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': `${SITE_URL}/#organization` },
  })
}

/** A list of tools for directory pages. */
export function itemListJsonLd(name: string, items: { name: string; path: string }[]) {
  return jsonLd({
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  })
}

/** Site-wide Organization + WebSite graph, rendered once from the root route. */
export function siteJsonLd() {
  return jsonLd({
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: OG_IMAGE.url,
        description: SITE_DESCRIPTION,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: 'Free Biz Kit',
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  })
}
