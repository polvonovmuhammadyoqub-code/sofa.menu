import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';

/** Kompyuterda ham /api/telegram ishlaydi; token va chat id .env faylidan olinadi. */
function api(): Plugin {
  const mount = async (server: { middlewares: Connect.Server; config: { mode: string } }) => {
    // @ts-ignore oddiy JS fayl
    const { createHandler } = await import('./api/telegram.js');
    const handler = createHandler({ env: { ...process.env, ...loadEnv(server.config.mode, process.cwd(), 'TELEGRAM_') } });
    server.middlewares.use('/api/telegram', (req, res) => void handler(req, res));
  };
  return { name: 'local-api', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({
  base: './',
  plugins: [react(), api()],
  build: { chunkSizeWarningLimit: 700 },
});
