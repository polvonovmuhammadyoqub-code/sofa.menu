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

/** Telegram va Instagramdagi havola ko'rinishi uchun to'liq manzil kerak; Vercel uni build paytida beradi. */
function preview(): Plugin {
  const host = process.env.SITE_HOST || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'sofa-menu-woad.vercel.app';
  return { name: 'link-preview', transformIndexHtml: (html) => html.replaceAll('%SITE%', `https://${host}`) };
}

export default defineConfig({
  base: './',
  plugins: [react(), api(), preview()],
  build: { chunkSizeWarningLimit: 700 },
});
