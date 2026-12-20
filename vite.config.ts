import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const isProd = process.env.NODE_ENV === 'production'
/** Double-clickable HTML zip (`npm run share`) — relative assets, no server. */
const isOffline = process.env.VITE_OFFLINE === 'true'

const config = defineConfig({
  base: isOffline ? './' : isProd ? '/mensatubes/' : '/',
  resolve: { tsconfigPaths: true },
  server: {
    port: 3000,
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
      },
      router: {
        basepath: isOffline ? '/' : '/mensatubes/',
      },
    }),
    viteReact(),
    isOffline
      ? {
          name: 'mensatubes-offline-client-bundle',
          apply: 'build',
          configEnvironment(name) {
            if (name !== 'client') return
            return {
              build: {
                modulePreload: false,
                rolldownOptions: {
                  output: {
                    codeSplitting: false,
                  },
                },
              },
            }
          },
        }
      : null,
  ],
})

export default config
