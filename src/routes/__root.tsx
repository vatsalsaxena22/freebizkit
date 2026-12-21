import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'

import { AuthCallback } from '@/components/auth-callback'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { PwaSetup } from '@/components/pwa'
import { pageHead, siteJsonLd, SITE_DESCRIPTION, SITE_NAME, THEME_COLOR } from '@/lib/site'
import '../styles.css'

const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=IBM+Plex+Sans:wght@400;450;500;600;700&display=swap'

export const Route = createRootRoute({
  head: () => {
    // Site-wide defaults; each page's pageHead() overrides title, description, robots and OG tags.
    const defaults = pageHead({
      title: `${SITE_NAME} — Your everyday business toolkit`,
      description: SITE_DESCRIPTION,
      path: '/',
    })
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        ...defaults.meta,
        { name: 'application-name', content: SITE_NAME },
        { name: 'apple-mobile-web-app-title', content: SITE_NAME },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'theme-color', content: THEME_COLOR },
        { name: 'color-scheme', content: 'light' },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
      ],
      links: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        { rel: 'stylesheet', href: FONT_CSS },
      ],
      scripts: [siteJsonLd()],
    }
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag("js", new Date()); var gtmScript = document.createElement("script"); gtmScript.async = true; gtmScript.src = "https://www.googletagmanager.com/gtm.js?id=GTM-PFDT3Q83"; document.head.appendChild(gtmScript);',
          }}
        />
      </head>
      <body>
        <TooltipProvider>
          <AuthCallback />
          <SiteHeader />
          {children}
          <SiteFooter />
        </TooltipProvider>
        <Toaster />
        <PwaSetup />
        <Scripts />
      </body>
    </html>
  )
}
