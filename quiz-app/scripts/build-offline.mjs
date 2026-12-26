import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const targetFile = path.resolve(appRoot, '..', 'quiz-offline.html');

execSync('npx vite build', {
  cwd: appRoot,
  stdio: 'inherit',
  env: { ...process.env, SINGLE_FILE: 'true' },
});

const builtHtml = path.join(appRoot, 'dist-offline', 'index.html');
if (!fs.existsSync(builtHtml)) {
  throw new Error('Không tìm thấy file dist-offline/index.html sau khi build.');
}

fs.copyFileSync(builtHtml, targetFile);
fs.rmSync(path.join(appRoot, 'dist-offline'), { recursive: true, force: true });
const sizeKb = (fs.statSync(targetFile).size / 1024).toFixed(1);
console.log(`Đã xuất bản offline thành công: ${targetFile} (${sizeKb} KB)`);
