import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import envCompatible from 'vite-plugin-env-compatible';
import eslintPlugin from 'vite-plugin-eslint2';
import viteTsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig({
  envPrefix: 'REACT_APP_',
  // depending on your application, base can also be "/"
  base: '/',
  build: {
    outDir: 'build',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Get the name of the module by splitting on 'node_modules/' and taking the part after,
            // then remove the path and extension to get the module name alone.
            const [modulePath] = id.split('node_modules/')[1].split('/');
            const [modules] = modulePath.split('?');
            return `vendor_${modules}`;
          }
        },
      },
    },
  },
  plugins: [
    react(),
    viteTsconfigPaths(),
    envCompatible(),
    eslintPlugin({
      cache: false,
      include: ['./src/**/*.ts', './src/**/*.tsx'],
      exclude: [],
    }),
  ],
  server: {
    // this ensures that the browser opens upon server start
    open: true,
    // this sets a default port to 4000
    port: 5000,
  },
});
