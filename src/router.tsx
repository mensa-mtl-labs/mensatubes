import {
  createHashHistory,
  createRouter as createTanStackRouter,
} from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { getContext } from './integrations/tanstack-query/root-provider'

/** Offline zip (`VITE_OFFLINE=true`): hash routes so file:// navigation works. */
const isOffline = import.meta.env.VITE_OFFLINE === 'true'

export function getRouter() {
  const context = getContext()
  const router = createTanStackRouter({
    routeTree,
    context,
    ...(isOffline && typeof document !== 'undefined'
      ? { history: createHashHistory() }
      : {}),
    basepath: isOffline ? '/' : '/mensatubes/',
    scrollRestoration: true,
    defaultPreload: isOffline ? false : 'intent',
    defaultPreloadStaleTime: 0,
  })
  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient })
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
