import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SIZE_LIMITS_ENFORCED } from '../eslint.config.js';

const MAX_LINES = 400;
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (path.endsWith('.css')) files.push(path);
  }
};
walk('src');
let errors = 0;
let warnings = 0;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (/\/\*[\s\S]*?\*\//.test(text)) {
    console.error(`${file}: Keine Kommentare im CSS (AGENTS.md).`);
    errors++;
  }
  if (
    !file.endsWith('tokens.css') &&
    /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(text)
  ) {
    console.error(
      `${file}: Farben nur als Variablen aus tokens.css verwenden (docs/ARCHITECTURE.md).`,
    );
    errors++;
  }
  const lines = text.split('\n').length;
  if (lines > MAX_LINES) {
    const message = `${file}: ${lines} Zeilen, höchstens ${MAX_LINES} erlaubt (AGENTS.md).`;
    if (SIZE_LIMITS_ENFORCED) {
      console.error(message);
      errors++;
    } else {
      console.warn(`Warnung: ${message}`);
      warnings++;
    }
  }
}
console.log(`CSS-Regeln: ${errors} Fehler, ${warnings} Warnungen.`);
process.exit(errors ? 1 : 0);
