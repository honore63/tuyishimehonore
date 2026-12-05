const fs = require('fs');
const path = require('path');

const root = process.cwd();
const outDir = path.join(root, 'public');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const folder of ['frontend', 'docs']) {
  const src = path.join(root, folder);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(outDir, folder), { recursive: true });
  }
}

console.log('Assembled Vercel static output directory: public/{frontend,docs}');
