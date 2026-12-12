import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import * as espree from 'espree';
const root = process.cwd();
const phrases = new Set();
export const pattern =
  /[\u3400-\u9fff]+(?:[，。！？、：；（）《》【】“”‘’· \t]*[\u3400-\u9fff]+)*/g;
function collect(s) {
  for (const m of s.matchAll(pattern)) phrases.add(m[0]);
}
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const htmls = ['index.html', 'offline.html', ...walk('tools').filter((p) => p.endsWith('.html'))];
let errors = [];
for (const file of htmls) {
  const source = fs.readFileSync(file, 'utf8');
  const visit = (n) => {
    if (n.nodeName === '#text' && !['style', 'script'].includes(n.parentNode?.tagName))
      collect(n.value);
    for (const a of n.attrs || [])
      if (['title', 'placeholder', 'aria-label', 'alt', 'content'].includes(a.name))
        collect(a.value);
    if (n.tagName === 'script') {
      const s = (n.childNodes || []).map((c) => c.value || '').join('');
      if (n.attrs?.some((a) => a.value === 'application/ld+json')) {
        collect(s);
        return;
      }
      try {
        for (const t of espree.tokenize(s, { ecmaVersion: 'latest', range: true }))
          if (['String', 'Template'].includes(t.type)) collect(t.value);
      } catch (e) {
        errors.push(file);
      }
    }
    for (const c of n.childNodes || []) visit(c);
  };
  visit(parse(source));
}
for (const file of walk('assets/js').filter((p) => p.endsWith('.js'))) {
  for (const t of espree.tokenize(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest' }))
    if (['String', 'Template'].includes(t.type)) collect(t.value);
}
function jsonStrings(o) {
  if (typeof o === 'string') collect(o);
  else if (o && typeof o === 'object') Object.values(o).forEach(jsonStrings);
}
jsonStrings(JSON.parse(fs.readFileSync('tools.json', 'utf8')));
jsonStrings(JSON.parse(fs.readFileSync('manifest.json', 'utf8')));
fs.writeFileSync('/private/tmp/veridostu-phrases.json', JSON.stringify([...phrases]));
console.log({
  phrases: phrases.size,
  characters: [...phrases].join('\n').length,
  parseErrors: errors
});
