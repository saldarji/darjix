import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/quincy-finances/',
  plugins: [react()],
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        main: new URL('./index.html', import.meta.url).pathname,
        emma: new URL('./emma/index.html', import.meta.url).pathname,
      },
    },
  },
});
