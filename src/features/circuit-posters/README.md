# Pist afişleri

Sezon takvimindeki kartlar. Temayı sezon belirler: 2026 ve öncesi **sade** (`art/plain.js`), 2027 ve sonrası **varsayılan** (`art/wild/`, pistin kendisi başka bir şeye dönüşür). Bir pistin o sezona ait teması yoksa temel afiş çizilir.
`art/lower.js`: on bir afişin (Suzuka, Silverstone, Spielberg, Spa, Hungaroring, Monza, Madrid, Austin, Mexico City, Las Vegas, Lusail) başlığın altındaki sahnesi. Podyum dolunca tekil figürler kalkar, fotoğraflara yer açılır.

| Nerede | Ne |
|---|---|
| `art/engine.ts` | Kabartma pist, start anının gerçek gökyüzü, renk yardımcıları |
| `art/kit.js` | Varsayılan temaların ortak çizim araçları (396 genişlikte kart) |
| `art/shapes.js` | Küçük şekiller: daire, çizgi, yol, inci dizmek için `walk` |
| `art/wild/<circuitId>.js` | Pist başına bir çizim, `index.js` içinde listelenir |
| `art/palette.ts` | Ülke renkleri ve bayrak kodu; bayraklar `public/posters/flags` |
| `components/Poster.tsx` | Kartın metni, podyumu ve tuvali |
| `server.ts` | İçe aktarılmış sezon veritabanından, duyurulmuş sezon OpenF1'den |
| `data/new-circuits.ts` | Takvimde olup veritabanında olmayan pistler |

## Yeni pist teması

1. `art/wild/<circuitId>.js` ekle, `types.ts` içindeki `Theme` sözleşmesine uy. `full(o)` içinde `kit(o)` ile çiz; `paint(K, anahtar, fn)` sabit katmanı önbelleğe alır, `K.t` hareket saatidir (dururken 0).
2. Çizim kartın üst %53'ünde bitsin, başlığa değmesin. Pist büyük dursun (`fit: 1` kutuyu doldurur).
3. Yazı tipini `fonts/` ve `fonts.css` içine koy; `latin-ext` parçasını unutma, yoksa İ, ş, ğ başka yazı tipinden gelir. Başlık stili `posters.css`.

Resmi yarış afişi ve takım logosu kullanılmaz. Yazı tipleri @fontsource (OFL), bayrak parçaları flag-icons (MIT), hayvan ve iskambil figürleri Fluent Emoji High Contrast (MIT); kalan çizimler kendimizin.

2027 takvimindeki her pistin özel teması var.

Site herkese açılırsa hak açısından bakılacaklar: Maranello levhası ve kırmızı araba, Singapur aslanı, Interlagos (Senna'nın kaskı ve 1991 arabası), metro haritası.
