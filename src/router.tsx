import { createRouter } from '@tanstack/react-router'
import { RouteErrorPage } from '@/components/error-pages'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    defaultErrorComponent: RouteErrorPage,
    scrollRestoration: true,
    // Netlify serves prerendered pages at /path/ (folder index), so links use the same form
    // and crawlers never hit a redirect.
    trailingSlash: 'always',
    defaultPreloadStaleTime: 0,
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
