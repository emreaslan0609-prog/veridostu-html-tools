// Apply a reviewed local dictionary without reserializing HTML or changing tool logic.
// Usage: node scripts/localization/apply.mjs /absolute/path/dictionary.json
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parse } from 'parse5';
const dictionary = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const pattern = /[\u3400-\u9fff]+(?:[，。！？、：；（）《》【】“”‘’· \t]*[\u3400-\u9fff]+)*/g;
Object.assign(dictionary, {
  首页: 'Ana sayfa',
  全部: 'Tümü',
  收藏: 'Favoriler',
  最近: 'Son kullanılanlar',
  全部工具: 'Tüm araçlar',
  返回全部工具: 'Tüm araçlara dön',
  切换到暗色主题: 'Koyu temaya geç',
  切换到亮色主题: 'Açık temaya geç',
  复制: 'Kopyala',
  复制成功: 'Kopyalandı',
  已复制: 'Kopyalandı',
  清空: 'Temizle',
  重置: 'Sıfırla',
  下载: 'İndir',
  生成: 'Oluştur',
  输入: 'Girdi',
  输出: 'Çıktı',
  结果: 'Sonuç',
  计算: 'Hesapla',
  搜索: 'Ara',
  搜索工具: 'Araç ara',
  添加收藏: 'Favorilere ekle',
  取消收藏: 'Favorilerden kaldır',
  展开分类: 'Kategorileri göster',
  收起分类: 'Kategorileri daralt',
  更多分类: 'Daha fazla kategori',
  使用说明: 'Kullanım',
  示例: 'Örnek',
  加载中: 'Yükleniyor',
  免费: 'Ücretsiz',
  返回首页: 'Ana sayfaya dön',
  没有找到匹配的工具: 'Eşleşen araç bulunamadı'
});
const translate = (s) => s.replace(pattern, (phrase) => dictionary[phrase] || phrase);
const index = fs.readFileSync('index.html', 'utf8');
const catBlock = index.match(/const CATEGORIES = \[[\s\S]*?\n\s*\];/)?.[0];
const toolBlock = index.match(/const TOOLS = \[[\s\S]*?\n\s*\];/)?.[0];
const previous = vm.runInNewContext(`${catBlock}\n${toolBlock}\n({CATEGORIES,TOOLS})`);
const data = JSON.parse(fs.readFileSync('tools.json', 'utf8'));
for (const [id, cat] of Object.entries(data.categories)) {
  const existing = previous.CATEGORIES.find((c) => c.id === id);
  if (existing && !/[\u3400-\u9fff]/.test(existing.name)) dictionary[cat.name] = existing.name;
  cat.name = existing?.name || translate(cat.name);
  cat.intro = translate(cat.intro || '');
}
for (const tool of Object.values(data.tools)) {
  const existing = previous.TOOLS.find((t) => t.url === tool.path);
  for (const key of ['name', 'description', 'keywords'])
    if (tool[key]) tool[key] = translate(tool[key]);
  if (existing && !/[\u3400-\u9fff]/.test(existing.name)) tool.name = existing.name;
}
fs.writeFileSync('tools.json', JSON.stringify(data, null, 2) + '\n');
const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
function files(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const htmls = ['index.html', 'offline.html', ...files('tools').filter((f) => f.endsWith('.html'))];
for (const file of htmls) {
  let source = fs.readFileSync(file, 'utf8');
  const edits = [];
  const visit = (n) => {
    const loc = n.sourceCodeLocation;
    if (
      n.nodeName === '#text' &&
      loc &&
      !['script', 'style', 'textarea', 'code', 'pre'].includes(n.parentNode?.tagName)
    ) {
      const raw = source.slice(loc.startOffset, loc.endOffset);
      const translated = raw.replace(pattern, (p) => esc(dictionary[p] || p));
      if (translated !== raw) edits.push([loc.startOffset, loc.endOffset, translated]);
    }
    for (const a of n.attrs || [])
      if (['title', 'placeholder', 'aria-label', 'alt', 'content'].includes(a.name)) {
        const aloc = loc?.attrs?.[a.name];
        if (!aloc) continue;
        const raw = source.slice(aloc.startOffset, aloc.endOffset);
        const translated = raw.replace(pattern, (p) => esc(dictionary[p] || p));
        if (raw !== translated) edits.push([aloc.startOffset, aloc.endOffset, translated]);
      }
    if (
      n.tagName === 'script' &&
      n.attrs?.some((a) => a.name === 'type' && a.value === 'application/ld+json')
    ) {
      const c = n.childNodes?.[0];
      if (c?.sourceCodeLocation) {
        const l = c.sourceCodeLocation;
        const raw = source.slice(l.startOffset, l.endOffset);
        const updated = raw.replace(pattern, (p) =>
          JSON.stringify(dictionary[p] || p)
            .slice(1, -1)
            .replaceAll('<', '\\u003c')
        );
        if (raw !== updated) edits.push([l.startOffset, l.endOffset, updated]);
      }
    }
    if (n.tagName !== 'script' && n.tagName !== 'style')
      for (const c of n.childNodes || []) visit(c);
  };
  visit(parse(source, { sourceCodeLocationInfo: true }));
  for (const [start, end, replacement] of edits.sort((a, b) => b[0] - a[0]))
    source = source.slice(0, start) + replacement + source.slice(end);
  if (!source.includes('assets/js/locale-tr.js')) {
    let relative = path.relative(path.dirname(file), '.').replaceAll(path.sep, '/');
    relative = relative ? relative + '/' : '';
    source = source.replace(
      '</head>',
      `  <script src="${relative}i18n/tr-phrases.js" defer></script>\n    <script src="${relative}assets/js/locale-tr.js" defer></script>\n  </head>`
    );
  }
  fs.writeFileSync(file, source);
}
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
manifest.name = 'Veridostu Araçlar';
manifest.short_name = 'Veridostu';
manifest.lang = 'tr';
manifest.screenshots[0].label = 'Veridostu Araçlar ana sayfası';
function tr(o) {
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === 'string') o[k] = translate(v);
    else if (v && typeof v === 'object') tr(v);
  }
}
tr(manifest);
fs.writeFileSync('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
fs.writeFileSync(
  'i18n/tr-phrases.js',
  `// Otomatik çeviri; ortak arayüz terimleri elle düzeltilmiştir.\nwindow.VeridostuTranslations = ${JSON.stringify(dictionary, null, 2).replaceAll('<', '\\u003c')};\n`
);
const trJson = JSON.parse(fs.readFileSync('i18n/en.json', 'utf8'));
trJson.lang = 'tr';
trJson.name = 'Türkçe';
trJson.ui = {
  title: 'Veridostu Araçlar',
  subtitle: `${Object.keys(data.tools).length}+ ücretsiz tarayıcı aracı`,
  search: 'Araç ara...',
  categories: 'Kategoriler',
  all: 'Tümü',
  tools: 'Araçlar',
  home: 'Ana sayfa',
  noResults: 'Eşleşen araç bulunamadı',
  loading: 'Yükleniyor...',
  darkMode: 'Koyu tema',
  lightMode: 'Açık tema',
  language: 'Dil',
  backToTop: 'Yukarı dön',
  footer: 'Çoğu işlem tarayıcınızda yapılır; ağ araçları üçüncü taraflara bağlanabilir.'
};
for (const [id, cat] of Object.entries(data.categories)) trJson.categories[id] = cat.name;
fs.writeFileSync('i18n/tr.json', JSON.stringify(trJson, null, 2) + '\n');
console.log(`Türkçe uygulandı: ${htmls.length} HTML, ${Object.keys(dictionary).length} ifade.`);
