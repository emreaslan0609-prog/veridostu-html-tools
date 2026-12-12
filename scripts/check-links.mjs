import fs from 'node:fs';
import path from 'node:path';
import { load } from 'cheerio';
import { SITE_URL } from './public-url.mjs';
const root = path.resolve(process.argv[2] || 'dist');
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}
const broken = [];
let checked = 0;
const external = new Set();
for (const file of files(root).filter((f) => f.endsWith('.html'))) {
  const source = fs.readFileSync(file, 'utf8');
  const $ = load(source);
  $('a[href],script[src],link[href],img[src]').each((_, node) => {
    const ref = $(node).attr('href') || $(node).attr('src');
    if (!ref || /^(?:#|data:|blob:|javascript:|mailto:|tel:)/i.test(ref) || ref.includes('${')) return;
    const base = `${SITE_URL}/${path.relative(root, file).split(path.sep).join('/')}`;
    let url;
    try { url = new URL(ref, base); } catch { return; }
    if (url.origin !== SITE_URL) {
      external.add(url.origin);
      if (/chicogong|realtime-ai\.chat|afdian\.com/.test(url.href)) broken.push(`${path.relative(root, file)} → ${ref} (eski proje)`);
      return;
    }
    const pathname = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const target = path.resolve(root, pathname);
    if (!target.startsWith(root + path.sep) && target !== root) {
      broken.push(`${path.relative(root, file)} → ${ref} (kök dışı)`);
      return;
    }
    checked++;
    const candidates = [target, target + '.html', path.join(target, 'index.html')];
    if (!candidates.some((f) => fs.existsSync(f) && fs.statSync(f).isFile()))
      broken.push(`${path.relative(root, file)} → ${ref}`);
  });
}
console.log(`${checked} yerel bağlantı/kaynak kontrol edildi; ${external.size} harici alan adı.`);
if (broken.length) {
  console.error([...new Set(broken)].join('\n'));
  process.exitCode = 1;
} else console.log('Kırık yerel bağlantı veya eski projeye yönlendirme bulunamadı.');
