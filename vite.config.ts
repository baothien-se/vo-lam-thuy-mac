import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Võ Lâm Thủy Mặc: Ngũ Hành Hóa Kình',
        short_name: 'Võ Lâm Thủy Mặc',
        description: '2D Ink-Wash Wuxia Action RPG — Five Elements Reactions, Martial Sects, Boss Hunts & Song-Jin Battlefield',
        theme_color: '#1b1917',
        background_color: '#f2eadb',
        display: 'standalone',
        orientation: 'any',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
});
