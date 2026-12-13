# Veridostu Araçlar

[tools.veridostu.com](https://tools.veridostu.com/) için Türkçeleştirilmiş, ücretsiz tarayıcı araçları koleksiyonu.

<!-- stats:start -->1079 araç · 35 kategori<!-- stats:end -->

Metin ve veri işleme, JSON / Base64, görsel düzenleme, tarih ve zaman, hesaplama, dönüştürme, güvenlik ve geliştirici araçlarına tek yerden erişin. Araçları arayın, kategoriye göre filtreleyin, favorilerinize ekleyin veya son kullandıklarınıza dönün. Açık ve koyu tema desteklenir.

## Yerel kurulum

Node.js 24 LTS ve npm gerekir.

```bash
git clone https://github.com/emreaslan0609-prog/veridostu-html-tools.git
cd veridostu-html-tools
npm ci
npm run dev
```

Yerel adres: `http://localhost:3000`. Araç bağlantıları için `.html` uzantılarını çözen bu geliştirme sunucusunu kullanın.

## Derleme ve doğrulama

```bash
npm run build
npm test
npm run check:links
npm run lint
npm run format:check
npm run test:e2e
```

Derleme çıktısı `dist/` klasöründedir. Uçtan uca testler için ilk kurulumda `npx playwright install chromium` gerekebilir.

## Yayınlama ve alan adı

- Yayınlanacak klasör: `dist/`; derleme komutu: `npm run build`.
- Asıl adres: `https://tools.veridostu.com`. Canonical, sitemap, Open Graph ve PWA bilgileri bu adrese göre ayarlanmıştır.
- GitHub Pages kullanırken Actions dağıtımını ve özel alan adını depo ayarlarında yapılandırın. `CNAME` dosyası derlemeye dahil edilir.
- DNS sağlayıcınızda `tools` alt alanını seçtiğiniz barındırma hizmetinin verdiği hedefe yönlendirin; ardından HTTPS’i etkinleştirin.
- Cloudflare Actions dağıtımı için `CLOUDFLARE_PROJECT_NAME` depo değişkenini ve ilgili hesap/API sırlarını kendi hesabınıza göre yapılandırın.
- Vercel, Netlify ve Cloudflare için yapılandırmalar depodadır. `.html` uzantısı olmayan araç adreslerinin ilgili fiziksel dosyalara çözülmesi gerekir. Sıradan bir statik sunucu bu yönlendirmeleri otomatik uygulamayabilir.
- Eski sahibin alan adı ve doğrulama dosyaları kullanılmaz. Arama motoru doğrulamasını kendi hesabınızdan yeniden yapın.

## Türkçe içerik ve marka

`tools.json` araç adlarının, açıklamalarının, kategorilerin ve yolların kaynağıdır. `npm run sync` ana sayfayı, kategori sayfalarını, sitemap ve diğer türetilmiş içerikleri günceller. Bu nedenle katalog metinlerini doğrudan üretilmiş ana sayfa dizisinde değiştirmeyin.

Statik arayüz ve SEO metinleri Türkçedir. Dinamik olarak üretilen eski Çince arayüz ifadeleri, `assets/js/locale-tr.js` ve yerel `i18n/tr-phrases.js` sözlüğüyle çevrilir. Kullanım sırasında çeviri servisine istek gönderilmez. Girilen metinler, düzenlenebilir alanlar ve kod örnekleri çeviri kapsamının dışındadır. Çince işleyen özel araçların verileri ve dil kuralları korunur.

Toplu çeviriler otomatik hazırlanmıştır; özellikle teknik terimler ve bölgesel içerikler için editoryal kontrol gerekebilir. Çin mevzuatı, para birimi veya diline özgü araçların Türkçe arayüzü, Türkiye için uyarlanmış mevzuat veya hesaplama modeli anlamına gelmez.

Logo ve simgeler `favicon.svg`, PNG simgeler ve `social-preview.png` dosyalarındadır. Alan adı kaynağı `scripts/public-url.mjs` dosyasıdır.

## Gizlilik ve çevrimdışı kullanım

Çoğu biçimlendirme, hesaplama ve dönüştürme işlemi tarayıcıda yapılır. Ağ istemcileri, harici API, CDN, yazı tipi veya görsel kullanan araçlar üçüncü taraflara bağlanabilir. Tüm araçların tamamen çevrimdışı çalıştığı varsayılmamalıdır. Favoriler, tema ve son kullanılan araçlar tarayıcının yerel depolamasında saklanır.

## Lisans ve kaynak

MIT lisansı geçerlidir; özgün telif ve lisans bildirimi `LICENSE` ve `NOTICE` dosyalarında korunur. Bu depo, chicogong tarafından geliştirilen HTML araçları projesinin Veridostu için Türkçeleştirilmiş türevidir. Ürün ve depo bağlantıları bu Veridostu deposuna yönelir.

## Güvenlik temizliği ve yerelleştirme

Bilinen kod çalıştırma/XSS riskleri ve savunmasız kütüphaneler nedeniyle HTML önizleme, JavaScript oyun alanı, Excel görüntüleyici, SVG düzenleyici/PNG dönüştürücü/görüntüleyici, PDF görüntü dönüştürücü/bölme/birleştirme/sıkıştırma, HTML–Markdown ve zengin metin temizleme araçları kaldırıldı (12 araç). Katalog, kategori bağlantıları ve sitemap buna göre yenilendi. Yeni servis çalışanı önbelleği eski sayfaları temizler. Bu işlem bütün kalan araçlar için güvenlik garantisi değildir; harici CDN bağımlılıkları ayrıca takip edilmelidir.

Saat dilimi dönüştürücüler Türkçe ve İstanbul başlangıç ayarı kullanır. Dönüşüm seçilen kaynak saat dilimini ve yaz saatini hesaba katar. Genel hesaplayıcılardaki para simgesi TL olarak güncellendi; ülkeye özel döviz referansları gerçek para birimi kodlarını korur.

Fork kaynağından otomatik kod eşitlemesi yapılmaz. `npm run sync` yalnızca bu deponun yerel `tools.json` verisinden sayfa üretir. İş akışları bu deponun kodunu test eder ve yayımlar. Kaynak proje ve üçüncü taraf kütüphanelerin lisans/atıf bağlantıları korunur.
