import { readFileSync, writeFileSync } from 'node:fs';
const layout = readFileSync(new URL('../company/layout.blood',import.meta.url),'utf8');
const values = [...layout.matchAll(/^const ([A-Z0-9_]+): [iu]\d+ = (\d+)$/gm)];
writeFileSync(new URL('../docs/play/layout.js',import.meta.url),
  '// Generated from company/layout.blood with node scripts/bindings.mjs\n' +
  values.map(([,k,v])=>'export const '+k+' = '+v+';').join('\n')+'\n');
