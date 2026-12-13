// @ts-check
/**
 * Punto de entrada del backend simulado de PetCare.
 *
 *   node server/index.mjs            → API en http://localhost:3001 (desarrollo, junto a Vite)
 *   node server/index.mjs --serve    → API + app compilada (dist/) en http://localhost:4173
 *
 * Variables opcionales: PORT, PETCARE_DATA (archivo de datos), PETCARE_OPEN=1 (abre el navegador).
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PetCareApp } from './app.mjs';

const serveApp = process.argv.includes('--serve');
const port = Number(process.env.PORT ?? (serveApp ? 4173 : 3001));
const dataFile = process.env.PETCARE_DATA ?? fileURLToPath(new URL('./data/db.json', import.meta.url));
const staticDir = serveApp ? fileURLToPath(new URL('../dist', import.meta.url)) : null;

const { server } = new PetCareApp({ dataFile, staticDir });

server.on('error', (error) => {
  if (/** @type {NodeJS.ErrnoException} */ (error).code === 'EADDRINUSE') {
    console.error(`\n[petcare] El puerto ${port} ya está en uso. Cierra la otra ventana de PetCare o usa PORT=<otro> .\n`);
    process.exit(1);
  }
  throw error;
});

server.listen(port, () => {
  const url = `http://localhost:${port}`;
  console.info(`\n🐾 PetCare API simulada lista en ${url}/api/salud`);
  if (serveApp) console.info(`🐾 Aplicación PetCare disponible en ${url}\n   (Ctrl + C para detener)\n`);
  if (serveApp && process.env.PETCARE_OPEN === '1') openBrowser(url);
});

/** Abre el navegador predeterminado según el sistema operativo. @param {string} url */
function openBrowser(url) {
  const command = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  spawn(command, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
