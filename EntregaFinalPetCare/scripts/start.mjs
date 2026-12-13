// "Ejecutable" de PetCare: compila la app si hace falta y la sirve junto al backend simulado
// en http://localhost:4173 (abre el navegador automáticamente).
import { spawnSync, spawn } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const [major] = process.versions.node.split('.').map(Number);
if (major < 22) {
  console.error(`\n[petcare] Se requiere Node.js 22 o superior (tienes ${process.versions.node}). Descárgalo en https://nodejs.org\n`);
  process.exit(1);
}
if (!existsSync(join(root, 'node_modules'))) {
  console.error('\n[petcare] Faltan dependencias. Ejecuta primero:  npm install\n');
  process.exit(1);
}

/** Fecha de modificación más reciente dentro de una carpeta (para saber si hay que recompilar). */
function newest(dir) {
  let latest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    latest = Math.max(latest, entry.isDirectory() ? newest(path) : statSync(path).mtimeMs);
  }
  return latest;
}

const distIndex = join(root, 'dist', 'index.html');
const needsBuild = !existsSync(distIndex) || newest(join(root, 'src')) > statSync(distIndex).mtimeMs || process.argv.includes('--build');
if (needsBuild) {
  console.info('[petcare] Compilando la aplicación (solo la primera vez o tras cambios)…');
  const result = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

spawn(process.execPath, ['server/index.mjs', '--serve'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PETCARE_OPEN: process.env.PETCARE_OPEN ?? '1' },
}).on('exit', (code) => process.exit(code ?? 0));
