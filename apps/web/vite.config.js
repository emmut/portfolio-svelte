import { sveltekit } from '@sveltejs/kit/vite';

const cmsProxy = { target: 'http://localhost:3001', xfwd: true };

/** @type {import('vite').UserConfig} */
const config = {
  plugins: [sveltekit()],
  server: {
    proxy: {
      '/admin': cmsProxy,
      '/api/payload': cmsProxy,
      '/_next': { ...cmsProxy, ws: true },
    },
  },
};

export default config;
