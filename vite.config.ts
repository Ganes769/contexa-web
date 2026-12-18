import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { installWaitlist } from './server/waitlist'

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
})
