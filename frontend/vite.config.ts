import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/dompi/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Dompet Pintar', short_name: 'Dompi', theme_color: '#a7f3d0', background_color: '#fffdf5', display: 'standalone', icons: [] } }),
  ],
  build: {
    outDir: '../public/dompi',
    emptyOutDir: true,
    // Firebase SDK cukup besar; batas dinaikkan agar peringatan tetap bermakna.
    chunkSizeWarningLimit: 900,
  },
})
