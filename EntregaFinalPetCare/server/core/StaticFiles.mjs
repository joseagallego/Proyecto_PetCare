// @ts-check
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/**
 * Sirve la app compilada (`dist/`) y aplica el "fallback" de SPA:
 * cualquier ruta desconocida devuelve index.html para que React Router la resuelva.
 */
export class StaticFiles {
  #root;

  /** @param {string} root Carpeta con el build de Vite. */
  constructor(root) {
    this.#root = resolve(root);
  }

  get available() {
    return existsSync(join(this.#root, 'index.html'));
  }

  /**
   * @param {import('node:http').ServerResponse} res
   * @param {string} pathname
   */
  serve(res, pathname) {
    const requested = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
    let file = resolve(this.#root, requested);
    // Evita salir de la carpeta pública (path traversal).
    if (file !== this.#root && !file.startsWith(this.#root + sep)) file = join(this.#root, 'index.html');
    if (!existsSync(file) || statSync(file).isDirectory()) {
      // Una imagen/asset inexistente responde 404; una ruta de la app, index.html.
      if (extname(file)) {
        res.writeHead(404).end();
        return;
      }
      file = join(this.#root, 'index.html');
    }
    const type = MIME[/** @type {keyof typeof MIME} */ (extname(file).toLowerCase())] ?? 'application/octet-stream';
    const cache = file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache });
    createReadStream(file).pipe(res);
  }
}
