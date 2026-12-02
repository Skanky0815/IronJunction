import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(png|jpe?g|gif|bmp)$/i.test(path)) files.push(path);
  }
};
walk('src');
for (const file of files)
  console.error(`${file}: Bildassets nur als WebP einbinden (AGENTS.md).`);
if (files.length) process.exit(1);
