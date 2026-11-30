import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

if (existsSync(DIST)) {
  rmSync(DIST, { recursive: true, force: true });
}
mkdirSync(DIST, { recursive: true });

cpSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
cpSync(path.join(ROOT, 'src'), path.join(DIST, 'src'), { recursive: true });

console.log('Built dist/ (index.html + src/)');
