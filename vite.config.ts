import { defineConfig } from 'vite';

// Shared links need the full address of the preview picture. Vercel and Netlify tell us the address while building.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const site = env.SITE_URL
  ?? (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : env.URL ?? '.');

// Relative paths, so the build also works in a sub-folder such as GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [{ name: 'site-address', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', site) }],
});
