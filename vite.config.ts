import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { installWaitlist } from './server/waitlist'

// Dev and preview send the routes vercel.json rewrites to a local Contexa Worker.
const worker = new URL(process.env.CONTEXA_WORKER_URL || 'http://localhost:8787').origin

const toWorker: ProxyOptions = {
  target: worker,
  changeOrigin: true,
  configure(proxy) {
    // The Worker accepts POST /auth/logout only from its own origin. Rewrite the Origin of
    // requests made by this site; cross-site requests keep theirs, and the Worker refuses them.
    proxy.on('proxyReq', (proxyReq, req) => {
      if (req.headers.origin === `http://${req.headers.host}`) proxyReq.setHeader('Origin', worker)
    })
  },
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'contexa-local-waitlist',
      configureServer: installWaitlist,
      configurePreviewServer: installWaitlist,
    },
  ],
  // preview.proxy defaults to this as well.
  server: { proxy: { '/auth/': toWorker, '/api/context': toWorker, '/api/dashboard': toWorker, '/api/repository': toWorker, '/api/search': toWorker } },
})
