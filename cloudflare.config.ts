import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'horangfilm',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-17',
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*', '/share/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      CONSULT_KV: bindings.kv(),
    },
  },
});
