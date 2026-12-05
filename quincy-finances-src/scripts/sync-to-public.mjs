import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const publicDir = path.resolve(__dirname, '../../public/quincy-finances');
const rootHtml = path.resolve(__dirname, '../../public/quincy-finances.html');

if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run vite build first.');
  process.exit(1);
}

fs.rmSync(publicDir, { recursive: true, force: true });
fs.cpSync(distDir, publicDir, { recursive: true });

// Keep root /quincy-finances.html synced for Firebase cleanUrls
fs.copyFileSync(path.join(distDir, 'index.html'), rootHtml);

// Also copy emma/index.html to public/quincy-finances/emma.html for cleanUrls compatibility
const emmaIndex = path.join(distDir, 'emma/index.html');
if (fs.existsSync(emmaIndex)) {
  fs.copyFileSync(emmaIndex, path.join(publicDir, 'emma.html'));
}

console.log('Synced quincy-finances dist/ -> public/quincy-finances/ and public/quincy-finances.html');
