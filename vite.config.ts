import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    outDir: isSsrBuild ? 'dist-ssr' : 'dist',
    sourcemap: !isSsrBuild,
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'react-router-dom', 'zustand'],
              'mui-vendor': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
            },
          },
        },
  },
  ssr: {
    noExternal: [
      '@mui/material',
      '@mui/icons-material',
      '@mui/system',
      '@mui/utils',
      '@mui/private-theming',
      '@mui/styled-engine',
      '@emotion/react',
      '@emotion/styled',
      '@emotion/cache',
    ],
  },
  server: {
    port: 3000,
  },
}));