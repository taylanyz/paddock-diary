# Pist afişi: nasıl yapılıyor

Kullanıcının seçtiği tasarım (23 Aralık 2026). Pist kartları bu şekilde yapılır; 2027 takvimi de aynı kaynaktan üretilir.

## Afişte ne var

- **Zemin ve halkalar:** ülke bayrağının renkleri. Pistin tabandaki izi 5 kez, dıştan içe daralan kalın çizgiyle çizilir (kart genişliğinin %10,5'i x 1,15 x sıra); tek sıralar halka rengi, çiftler zemin.
- **Kabartma pist:** OpenF1 `trackOutline` noktaları (1/10 m), `rotation` ile döndürülür, 0,55 eğimle yandan görünür. Yükseklik bütün pistlerde 8 kat abartılır, böylece kartlar karşılaştırılabilir. Duvarlar arkadan öne sıralanıp çizilir, üst kenar 3,6 px çizgidir.
- **Bayrak:** sağ üstte dik üçgen, dik açı köşede (118 px). Bayrak kırpılmaz, `bayrak.py` içinde üçgene göre yeniden dizilir: bütün şeritler, arma ve yıldızlar görünür. Yeni ülke eklenince `ART` tablosuna düzeni yazılır; yoksa bayrak kareye gerilir. Kontrol: üçgeni parlak bir zeminde büyüt, kenarda boşluk ve arma çevresinde çizgi olmasın.
- **Sol üst:** Türkiye saatine göre tarih, şehir ve ülke, `16:00 TSİ`.
- **Alt:** pist adı (Barlow Condensed 800, büyük harf), uzunluk ve kot farkı, ilk üçün podyumu. Basamaklar afişin yazı renginde, takım rengi yalnız fotoğrafın arkasında. Yarış bitmediyse boş 1-2-3 basamakları.
- **Oran:** 3 / 4,7, masaüstünde 3 sütun. Üzerine gelince pist döner; `prefers-reduced-motion` açıksa dönmez.
- Resmi yarış afişi ve takım logosu kullanılmaz.

Ülke renkleri `afis.html` içindeki `C` tablosunda: `[bayrak kodu, zemin, halka, yedek renk, yazı]`.

- **Gökyüzü perdesi (seçildi):** en üstte start anının gökyüzü, kart yüksekliğinin %36'sında tamamen şeffaflaşır. `sun()` gerçek güneş yüksekliğini hesaplar (enlem, boylam, UTC saat): -3°'nin altı gece (hilal, yıldız), 12°'nin altı gün batımı, üstü gündüz. Güneş ışınlı bir disk (`sunDisc()`), ay kraterli ve o gecenin gerçek evresinde (`moon()`, `phase()`); yeni ay görünmeyeceği için ince hilal çizilir. Güneş ne kadar yüksekse kartta o kadar yukarıda; sağ-sol yeri yalnızca yerleşim. `skyFx()`.

Temel çıktı: `taslaklar/pist-afisleri.html`.

## Özel temalar (kullanıcı beğendi, temelin yanında tutulacak)

İskelet aynı kalır. **Kural: pistin etrafındaki halkalar o yerin bir nesnesine dönüşür**; yazı tipi ve podyum basamağı buna uyar. Kart başına tek büyük fikir, resmi afiş ya da etkinlik yazısı kopyalanmaz. Çıktı: `taslaklar/pist-temalari.html`, kod: `tema.js`, `tema.css`.

| Pist | Halkalar | Yazı tipi |
|---|---|---|
| Şanghay | 12 hayvanlı takvim, öndeki yarış yılının hayvanı (2026 At, 2027 Keçi; kendiliğinden döner) | ZCOOL QingKe HuangYou, fırça 上海 |
| Suzuka | zen bahçesi tırmık izleri, kiraz dalı | Dela Gothic One, 鈴鹿 |
| Monaco | rulet çarkı, Riviera güneş ışınları | Limelight |
| Monza | üç renkli hız çizgileri | Racing Sans One |
| Meksiko | kadife çiçeği çelengi, papel picado (yarış Ölüler Günü'ne denk geliyor) | Barrio |
| Las Vegas | neon tüpler, ampullü tabela, iskambil basamaklar | Yellowtail, Bungee |

Kalan pistler için fikirler: Silverstone (eski pist uçağı, pist ışıkları), Spa (Ardenler, yağmur, çizgi roman), Zandvoort (Delft çinisi, lale), Hungaroring (Macar nakışı), Interlagos (kaldırım mozaiği, sokak yazısı), Austin (rodeo, ahşap baskı afiş), Marina Bay (fenerler), Bakü (halı deseni, alevler), Katar ve Abu Dabi (geometrik yıldız örgü), Montreal (akçaağaç, Expo 67), Barselona (Gaudí mozaiği), Madrid (yelpaze), Red Bull Ring (Alp kâğıt kesme), Melbourne (tramvay, siyah kuğu), Miami (art deco pastel), Sepang (batik), İstanbul (İznik çinisi), Portimão (azulejo).

Yazı tipleri @fontsource paketlerinden (OFL), hayvan ve iskambil figürleri Fluent Emoji High Contrast'tan (MIT); geri kalanı kendi çizimimiz.

## Uçuk temalar (kullanıcı çok beğendi, ANA görünüm bu)

Sayfa: `taslaklar/pist-ucuk.html`. İskelet kırılır: pistin kendisi başka bir şeye dönüşür. 2026'nın 23 pisti + İstanbul GP 2027 hazır.

**Üç düğme (kullanıcı kararı):** "Varsayılan tema" = uçuk temalar, "Sade tema" = `pist-temalari.html#tema` kartları (özel teması olmayan pistte temel afiş), "Temel tema" = temel afiş. Üçü de bu sayfada.

| Pist | Pist neye dönüşüyor | Üzerine gelince |
|---|---|---|
| istanbul | minareler arasında mahya, 8. viraj kırmızı; başlık Berkshire Swash (kullanıcı altı seçenek arasından seçti) | vapur yürür, martılar uçar, kediler kuyruk sallar (hep gün batımı) |
| albert_park | sarı yol levhası | kanguru tur atar |
| shanghai | ejderha | dalgalanır, inciyi kovalar |
| suzuka | çiçek açmış sakura dalı (kintsugi denendi, kullanıcı beğenmedi) | esinti dolaşır, yaprak dökülür |
| miami | 144 piksellik atari oyunu, podyum yerine puan tablosu | hareketli |
| villeneuve | kara dökülen akçaağaç şurubu | parıltı akar |
| monaco | pırlanta kolye, firkete yakut | taşlar parlar |
| catalunya | kırık çini mozaik (Voronoi) | hareketli |
| red_bull_ring | porte; notalar turun gerçek yükseklik profili | düğmeyle 24 vuruşluk vals çalar |
| silverstone | metro haritası, duraklar viraj adları; başlık durak levhası, halkası lastik | tren yürür |
| spa | çizgi roman, bir yan güneş bir yan yağmur | yağmur, şimşek |
| hungaroring | renk küpü | üst kat döner |
| zandvoort | girdaplı, kalın fırça darbeli tablo | darbeler pistin yönünde akar |
| monza | kırmızılı tifosi kalabalığı; üç renkli jet dumanı, Maranello levhası, 27 numaralı eski kırmızı yarış arabası (mucit defteri zayıf bulundu) | araba geçer, kalabalık dalgalanır |
| madring | yelpaze | kapanıp açılır |
| baku | düğüm düğüm dokunmuş halının göbeği, adı da dokuma | hareketli |
| sepang | batik | boya yayılır |
| marina_bay | aslan başlı balığın fıskiyesinden çıkan su; dükkân evler, dev ağaçlar, Peranakan çinisi (devre kartı beğenilmedi) | su akar |
| americas | gitarın kablosu; kovboy şapkası, köprüden çıkan yarasalar, meclis kubbesi (kement beğenilmedi) | sinyal akar, yarasalar uçar |
| rodriguez | taş halkalar | halkalar ters döner |
| interlagos | Brezilya bayrağındaki mavi küre; yağmurda bayrak kaldıran pilot silüeti, 1991'e gönderme (kask ve isim kullanılmaz) | yağmur, bayrak dalgalanır |
| vegas | slot makinesi; fişler, zarlar, piramit, kule, dönme dolap, küre. Başlık, yol kenarındaki ampullü "Welcome to Fabulous Las Vegas" tabelası (kullanıcı fikri, kendi çizimimiz) | makaralar döner, para dökülür |
| losail | takımyıldızı; parlak ve adı yazılı yıldızlar start anındaki gerçek gökyüzü (en küçük noktalar süs) | hareketli |
| yas_marina | marinanın üstünde altın havai fişek; yatlar, ışıklı otel, damalı bant: sezon finali | fişekler patlar |

Dosyalar: ilk altısı `ucuk.js/.css`, diğerleri `ucuk/*.js/.css` (`0-ortak.js` ortak çizim araçları). Tema `full(o)` içinde `kit(o)` ile 396 genişlikte çizer; `paint(K,anahtar,fn)` sabit zemini önbelleğe alır; `o.t` hareket (dururken 0). Çizim başlığın üstünde, kart yüksekliğinin yaklaşık %53'ünde bitmeli.

Yazı tipi eklerken `latin-ext` parçasını da göm; yoksa İ, ş, ğ başka yazı tipinden gelir.

`fit:1`: pist kutuyu dönmüş haliyle tam doldurur (dönmeyen temalarda kullan; kullanıcı küçük pist istemiyor).

Madring: MultiViewer'da 2026 haritası yok, açı 0 geliyor; doğrusu 270 (`veri-cikar.ts` içindeki `ROTATION`). Sitenin veritabanında da 0, siteye geçerken düzelt.

Site herkese açılırsa hak açısından bakılacaklar: Maranello levhası ve kırmızı araba, Singapur aslanı, 1991 göndermesi. Hepsi kendi çizimimiz.

## Bir pist için seçenek sayfası

`olustur.py`'den sonra `python taslaklar/kaynak/secenek.py silverstone` (ya da `istanbul`). Kartlar `secenek-<ad>.js/.css`, sıra ve açıklamalar `secenek-<ad>-liste.js`. Seçilen kart `ucuk/` içine taşınır, yazı tipi `ucuk-fontlar.css`'e eklenir.

- **Silverstone: metro haritası kaldı (kullanıcı kararı)**, başlığı lastikten halkalı durak levhası (Londra metrosunun tescilli logosu kopyalanmadı, ona gönderme). Beğenilmeyen beş seçenek `secenek-silverstone.*` içinde duruyor.
- **İstanbul: mahya ve alttaki çiniler kaldı, üst manzara birleştirildi (kullanıcının seçtiği parçalar, onaylandı).** Gün batımı ve küçük vapur (3), uzakta Ayasofya ve Galata ile Kız Kulesi (2), köprü (4), duvarda iki oturan ve bir uyuyan kedi (1). Kod `ucuk/6-istanbul-manzara.js`; çizim parçaları aynı dosyada `CIZIM` içinde: `ayasofya`, `kizkulesi`, `galata`, `vapur`, `yali`, `ucan`/`tuneyen` (martı), `oturan`/`uyuyan`/`yuruyen` (kedi), `nazar`. Beş ara taslak `secenek-istanbul.*`, ilk altı fikir `secenek-istanbul-eski.*`.

- **2027'nin yeni pistleri (23 Aralık 2026, hepsi seçildi):** `secenek.py bahreyn`, `cidde`, `portimao`; pist başına beş taslak ve seçilenlerin ayrıntılı halleri. Seçilenler sitede: Bahreyn Dilmun mührü (`b6`), Cidde Asir duvarı (`j6`; kullanıcı pistin belirgin olmasını istedi, o yüzden pist düz kırmızı, içi sarı). Portimão deniz mağarası (`p7`). Pist verisi `veri-yeni-2027.json` (yükseklik verisi yok), ortak şekiller `secenek-ortak.js`. Çizim y=335'te bitmeli, yoksa başlık piste biniyor.

**Sitede temayı artık düğme değil sezon belirliyor:** 2026 sade, 2027 varsayılan (kullanıcı kararı). Sitedeki kod: `src/features/circuit-posters`.

## Yeni sezon (2027)

1. `npm run import -- 2027` (Jolpica takvimi yayınlayınca).
2. `npx tsx taslaklar/kaynak/veri-cikar.ts 2027 taslaklar/kaynak/veri-2027.json`. Pist çizimi ya da start saati olmayan haftaları uyarıp atlar.
3. `C` tablosunda olmayan ülke varsa ekle, bayrağını `flag-icons` paketinden (MIT) `bayraklar/` içine koy. Türkiye ve Portekiz hazır.
4. `python taslaklar/kaynak/olustur.py veri-2027.json pist-2027.html` (üç tema aynı sayfada)

Siteye geçerken: `afis.html` içindeki `relief()`, `flag()`, `sun()` ve `poster()` React bileşenine taşınır, veri doğrudan veritabanından gelir.

## Ana sayfa taslakları (`anasayfa/`)

Beş ayrı site teması; her biri tek dosyalık bir sayfa, gerçek veri ve sitenin kendi afiş bileşeniyle.

| Dosya | Fikir |
| --- | --- |
| `pit.html` | Pit duvarı: monitörler, telsiz, masadaki takvim düğmeleri büyük ekranı değiştirir |
| `defter.html` | Yarış defteri: bantlı afiş, bilet, yapışkan notlar, takvim damgaları |
| `duvar.html` | Afiş duvarı: tuğlaya yapıştırılmış, yırtık afişler; puan durumu konser afişi gibi |
| `garaj.html` | Gece garajı: açılan kepenk, neon, örtülü araba, ışık şalteri, takvim çekmeceleri |
| `yol.html` | Sezon yolu: 24 yarış tek pistte, araba kaydırdıkça ilerler, zemin afişlerin rengini alır |

Pit duvarı seçildikten sonra aynı konseptte dört yorum daha:

| Dosya | Fikir |
| --- | --- |
| `pit-ufuk.html` | **Seçilen yön.** İki arka plan, sol alttaki düğmeyle: Pist (dev çizgi, halkalar) ve Figürler (`anasayfa/sahneler.js`: afiş sahneleri pistsiz, eksik kalanlara yeni figürler, kadraj `FIGUR`). Siteye taşırken sahneler hazır resim olmalı: ilk çizim 1 saniyeyi buluyor; askıda afiş ve geri sayım, 24 düğmeli takvim, altta pit monitörleri; bütün renkler yarışa göre değişir |
| `interlagos.html` | Interlagos denemeleri. Seçilen zafer turu artık sitede (`art/wild/interlagos.js`); vizör (`senna-temalari.js`) ve ilk üç fikir (`interlagos-temalari.js`) duruyor. Çıktısı `taslaklar/interlagos.html`. |
| `pit-afis.html` | Pit duvarı ile afiş duvarı: sarı duvarda dev afiş, askıda monitörler, altta takvim afişleri |
| `pit-retro.html` | 1976: ahşap, tüplü televizyon, çevirmeli pano, kronometreler, kasetler |
| `pit-masa.html` | Kuşbakışı pit masası: tablet, zaman kâğıdı, telsiz; takvim 24 lastik |

1. `node taslaklar/kaynak/anasayfa/olustur.mjs veri` veritabanından `veri.json` üretir (kişisel notlar içerir, git'e girmez).
2. `node taslaklar/kaynak/anasayfa/olustur.mjs [ad …]` → `taslaklar/anasayfa-<ad>.html`.

Ortak parçalar: `ortak.js` (sayaç, pist çizgisi, `afisK` ile küçültülmüş afiş), `ortak.css`, `afis.tsx` (sitedeki `Poster`), `fontlar/`.
