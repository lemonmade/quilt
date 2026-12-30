import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
  test: {
    // Template files are copied into generated projects and tested there,
    // so only run this package's own tests.
    include: ['source/**/*.test.{ts,tsx}'],
  },
});
