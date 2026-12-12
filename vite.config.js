import { defineConfig } from 'vite';

// Relative asset paths so the production build works both at a domain root
// (local preview) and under a subpath such as GitHub Pages
// (https://usornates-web.github.io/SK-Paradise/).
export default defineConfig({
  base: './',
});
