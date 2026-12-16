# Padok Günlüğü (Paddock Diary) — Claude Code için proje brief'i

> Bu dosya, Padok Günlüğü projesine Claude Code ile başlamak için hazırlandı. Proje kapsamını, tasarım kararlarını, sayfa yapılarını ve yol haritasını tek yerde toplar.
> Bu dosya GitHub reposunun kökünde `CLAUDE.md` adıyla durur. Repoyu proje klasörüne (`C:\Users\tako0\paddock-diary`) klonla; Claude Code dosyayı her oturumda otomatik okur.
>
> Hazırlanma tarihi: 16 Aralık 2026 · Son güncelleme: 16 Aralık 2026 (proje adı "Padok Günlüğü / Paddock Diary" oldu)

---

## 0. Claude Code için çalışma kuralları

- **Proje adı:** Türkçe **Padok Günlüğü**, İngilizce **Paddock Diary**. Arayüzde Türkçe ad kullanılır. Repo, paket ve kod içi adlar İngilizce ve küçük harflidir: `paddock-diary`. Eski çalışma adı "F1 Günlüğü" artık kullanılmaz.
- **Dil:** Kullanıcıyla Türkçe konuş. Arayüz metinleri Türkçe olsun. Kod, değişken adları ve commit mesajları İngilizce olabilir.
- **Kullanıcı:** Proje tek bir kişinin kişisel kullanımı için. Uygulama yerel çalışır ve şimdilik internete açılmaz.
- **Çalışma biçimi:** Bu henüz açık bir soru (bkz. §11). Kullanıcı karar verene kadar her aşamayı küçük, çalışır adımlarla ilerlet. Her adımın sonunda neyin çalıştığını göster ve bir sonraki adımı öner.
- **Temel ilke:** Her aşama hem **günlük** (notlar, anılar, tahminler) hem **veri** (telemetri, replay, grafikler) tarafından çalışan bir parça teslim eder. İki taraf eşit ağırlıktadır.
- **Veri:** API'ye tekrar tekrar gitme. Çekilen veriyi veritabanında sakla, sonra oradan oku. Büyük veriyi (konum, telemetri) yalnızca açılan yarışlar için çek.
- **Görseller:** Takım logolarını kullanma, çünkü tescilli marka. Takımları takım rengi şeridi ve takım adıyla göster. Pilot fotoğrafı yoksa yuvarlak bir yer tutucu kullan.
- **Örnek veri:** Gerçek veri bağlanana kadar arayüzde kullanılan sonuç, isim ve yıllar açıkça "örnek" diye işaretlensin. Gerçek sonuç gibi görünen uydurma tablolar üretme.

---

## 1. Vizyon

Padok Günlüğü (Paddock Diary), her yarış haftasının verisini ve kullanıcının kişisel notlarını tek sayfada toplayan bir web uygulamasıdır. Veriyi API getirir, yorumu kullanıcı ekler. Sezon sonunda ortaya kişisel bir F1 arşivi çıkar.

- **Kullanıcı:** Tek kişi, kişisel kullanım.
- **Temel birim:** Yarış haftası. Her şey bir Grand Prix sayfasına bağlanır.
- **İki eşit ayak:** Günlük ve veri. Her aşama ikisinden de bir parça teslim eder.

---

## 2. Teknoloji

| Katman | Seçim |
|---|---|
| Arayüz ve sunucu | Next.js |
| Veritabanı | PostgreSQL (Docker, **port 5435**) + Prisma |
| Grafikler | Tarayıcıda çalışan SVG/Canvas tabanlı bir grafik kütüphanesi (henüz seçilmedi) |
| Proje klasörü | `C:\Users\tako0\paddock-diary` |
| Kaynak kod | GitHub reposu `paddock-diary` (özel) |

Notlar:
- **Git:** Anlamlı her adımda küçük bir commit at. Commit mesajları İngilizce ve kısa olsun (ör. `Add Prisma schema for meetings and sessions`). `.env` ve veritabanı dosyalarını commit'leme.
- Port 5435 bilinçli bir seçim; varsayılan 5432 yerine bunu kullan.
- Grafik kütüphanesini 2. aşamadan önce birlikte seç. Telemetri ve replay için yüksek nokta sayısını kaldırabilmesi gerekiyor.
- 3D pist görünümü için (4. aşama) bir WebGL kütüphanesi gerekebilir. Bunu o aşamada değerlendir.

---

## 3. Veri kaynakları

İki ücretsiz API yeterli: güncel veri için OpenF1, tarihsel veri için Jolpica.

| Kaynak | Ne sağlar | Kapsam |
|---|---|---|
| [OpenF1](https://openf1.org) | Tur süreleri, telemetri (hız, gaz, fren, vites), araç konumu (x, y, z), pit stoplar, lastik stint'leri, takım telsizi kayıtları, hava durumu, pilot fotoğrafı ve takım rengi | 2023 ve sonrası |
| [Jolpica](https://github.com/jolpica/jolpica-f1) (Ergast'ın devamı) | Sonuçlar, puan durumları, pilot/takım/pist geçmişi | 1950 ve sonrası |

Uygulamaya başlamadan önce iki API'nin güncel dokümanlarını kontrol et: uç noktaları, istek limitleri ve parametre adları değişmiş olabilir. Başlangıç için bilinen adresler şunlar:
- OpenF1: `https://api.openf1.org/v1/...` (ör. `meetings`, `sessions`, `drivers`, `laps`, `car_data`, `location`, `pit`, `stints`, `team_radio`, `weather`, `intervals`, `position`, `race_control`)
- Jolpica: `https://api.jolpi.ca/ergast/f1/...`

Önemli sonuçlar:
- **Pist haritası** OpenF1 konum verisinden çizilir, hazır görsel gerekmez. Yükseklik (z) verisi de aynı kaynaktan gelir.
- **Olay verisi** (kırmızı bayrak, güvenlik aracı, cezalar) yalnızca 2023 ve sonrası için ayrıntılı. Daha eski yıllar için yalnızca Jolpica'daki yarış dışı kalma nedenleri gösterilir.
- **Veri hacmi:** Replay ve telemetri verisi büyüktür. Yalnızca kullanıcının açtığı yarışların verisini çek ve sakla.

---

## 4. Sayfa yapıları

### 4.1 Yarış haftası sayfası (temel sayfa)

Sezon takvimi (24 yarış) → her Grand Prix'nin tek bir sayfası vardır. Seanslar bu sayfanın bölümleridir. Her bölüm otomatik veri ile kullanıcı notunu yan yana tutar.

| Bölüm | İçerik |
|---|---|
| Kapak | Pist haritası, tarih, hava, yarış puanı |
| Yarış öncesi | Tahminler (pole, podyum) |
| Antrenmanlar | Tur süreleri + notlar |
| Sıralama | Q1/Q2/Q3 sonuçları + notlar |
| Sprint (varsa) | Sprint sonucu + notlar. Yalnızca sprint formatındaki haftalarda görünür. |
| Yarış | Sonuç, replay, telsiz + ana bağlı notlar |
| Yarış sonrası | Tahmin ve gerçek, haftanın pilotu |

### 4.2 Ana sayfa (taslak hazır, bkz. §8)

Yukarıdan aşağıya: üst menü → hero ("Her yarış haftası, tek sayfada") → son yarış haftası kartı (seans sekmeleri, otomatik özet ve not yan yana, yarış puanı, haftanın pilotu, tahmin/gerçek tablosu, lastik şeridi) → "Günlük + Veri" iki sütun → özellik kartları ızgarası → sezon şeridi (son yarış haftası kartları) → sezon sonu (F1 Wrapped) bandı → alt bilgi.

### 4.3 Pist sayfası (taslak hazır, bkz. §8)

Her pistin kalıcı sayfası. Hem yarış izlerken ikinci ekran olarak hem de sonradan okumak için kullanılır. Sıralama önem sırasına göredir: önce pist görseli, sonra geçmiş ve istatistikler, en sonda notlar.

1. **Başlık alanı:** Pist adı, bayrak, şehir. Yarış haftasındaysa "Bu hafta" etiketi ve geri sayım, değilse "Son yarış: <tarih>". Büyük 3D pist görseli. Hızlı bilgiler: uzunluk, tur, viraj, ilk yarış yılı, düzenlenen yarış sayısı.
2. **Pist görünümü:** "Kuşbakışı (2D)" ve "3D" arasında geçiş. 2D'de viraj numaraları ve start/bitiş çizgisi. 3D'de fareyle döndürülebilen, yüksekliğe göre renklenen pist şeridi. "Yükseklik abartma" kaydırıcısı (1x–10x), çünkü düz pistlerde (Monza ~13 m) fark ancak böyle görünür. En yüksek/en alçak nokta, toplam fark. Altında yükseklik profili grafiği (x: tur mesafesi, y: yükseklik).
3. **Takvimdeki geçmişi:** "2004'ten beri takvimde · X kez düzenlendi". Yıllara göre yatay şerit: düzenlenen yıllar dolu, düzenlenmeyenler boş (ör. Bahreyn 2011 iptali).
4. **Pole sahipleri:** Yıl · pilot (fotoğraf + takım rengi şeridi) · takım · sıralama süresi. En yeni yıl üstte, varsayılan son 10 yıl, "Tümünü göster". Vurgu kartı: "Bu pistte en çok pole: <pilot>, X kez".
5. **Podyumlar:** Her yıl için 1-2-3. Vurgu kartları: en çok kazanan pilot ve takım. 4. bölümde seçilen yıl burada da seçili kalır.
6. **Rekorlar:** En hızlı yarış turu, en çok galibiyet, en çok pole, en çok podyum. Her kartta tek büyük sayı ve kısa açıklama.
7. **Yaşanmış olaylar:** Yıllara göre gruplanmış zaman çizelgesi. Türler ikon ve renkle ayrılır: kırmızı bayrak, güvenlik aracı, sanal güvenlik aracı, ceza, kaza, yarış dışı kalma. Her olayda tur numarası, pilot(lar), kısa açıklama. 2023 öncesi için yalnızca yarış dışı kalma nedenlerini gösteren sade bir kart.
8. **Yarış hikayeleri:** Her geçmiş yarış için 2–3 cümlelik özet kartı (yıl, kazanan, özet, "Devamını oku"). Kaynak Wikipedia, kart altında küçük "Kaynak: Wikipedia" bağlantısı.
9. **Benim notlarım:** Kullanıcının bu pistte önceki yıllarda yazdığı notlar (yıl, yarış puanı 1–10, haftanın pilotu, not metni). "Yeni not ekle". Boş durum: "Bu pist için henüz notun yok". Bu bölüm kağıt/defter hissiyle veri bölümlerinden görsel olarak ayrışır.

Gezinme: Üstte yapışkan bölüm menüsü (Pist · Geçmiş · Pole · Podyum · Rekorlar · Olaylar · Hikayeler · Notlarım) ve üst köşede "Bu haftanın yarış sayfasına git" bağlantısı.

Tasarlanmış durumlar: yarış haftası, normal zaman, yeni pist (geçmişi 1–2 yıl, ör. "Henüz tek yarış düzenlendi"), notu olmayan pist.

Bahreyn (Sakhir) için kesin bilinenler: ilk GP 2004, 5,412 km, 57 tur, 15 viraj. Taslaktaki diğer her şey örnek veridir.

---

## 5. Günlük özellikleri

Çekirdek özellikler kesin kapsamda. Adaylar aşamalar ilerledikçe değerlendirilir.

| Özellik | Ne yapar | Durum |
|---|---|---|
| Seans notları | Her seansa (antrenman, sıralama, sprint, yarış) zengin metinle not | Çekirdek |
| Ana bağlı not | Not bir tura ve pilotlara bağlanır. Tıklanınca replay o ana gider, telemetri açılır | Çekirdek |
| Otomatik özet taslağı | Seans bitince sonuçlardan özet hazırlanır ("Pole Norris 1:41.2, 2 kırmızı bayrak"), kullanıcı yorum ekler | Çekirdek |
| Tahmin ve gerçek | Yarış öncesi tahminler sonuçla yan yana. Sezon boyu isabet oranı | Çekirdek |
| Etiket ve arama | Pilot/takım adları otomatik etiket ("Leclerc hakkında yazdığım her şey") | Çekirdek |
| Yarış puanı | Her yarışa 1–10 puan ve "haftanın pilotu" seçimi | Çekirdek |
| Heyecan eğrisi | Yarış izlenirken heyecan seviyesi işaretlenir, yarış grafiğinin üstüne bindirilir | Aday |
| "Nerede izledim" kartı | Kiminle, nerede izlendi, fotoğraf, küçük anılar | Aday |
| Sesli not | Konuşarak not. Yazıya döner ve o tura bağlanır | Aday |
| "Geçen yıl bu pistte" | Aynı pistin önceki yıl notları hafta sayfasında görünür | Aday |
| Zaman kapsülü | Sezon başı tahminleri kilitlenir, sezon sonunda açılır | Aday |

## 6. Veri ve görsel özellikleri (12 özelliğin tamamı kapsamda)

| Özellik | Ne gösterir | Veri |
|---|---|---|
| Pist haritası | Pistin kuşbakışı çizimi, viraj numaraları | OpenF1 konum |
| Pilot ve takım kimliği | Pilot fotoğrafları, takım renkleri | OpenF1 pilotlar |
| Seans sonuçları | Sıralama (Q1/Q2/Q3), sprint ve yarış sonuç tabloları | OpenF1, Jolpica |
| Telemetri karşılaştırma | İki pilotun turu üst üste: hız, gaz, fren, vites; virajlarda kazanılan/kaybedilen süre | OpenF1 car_data |
| Hayalet araç | İki pilotun en hızlı turu pistte aynı anda, fark canlı akar | OpenF1 konum |
| Yarış tekrarı (replay) | Tüm araçlar pistte nokta olarak hareket eder; sıralama paneli, hızlandırma, geri sarma | OpenF1 konum, sıralama |
| Takım telsizi | Telsiz kayıtları zaman çizelgesinde; bir nota iliştirilebilir | OpenF1 team_radio |
| Yarış hikayesi grafiği | Liderle farkın tur tur değişimi; undercut ve güvenlik aracı anları | OpenF1 intervals |
| Lastik şeridi | Her pilotun stint'leri lastik türüne göre renkli şeritler | OpenF1 stints |
| Pist ısı haritası | En çok fren yapılan noktalar, geçişlerin yaşandığı virajlar | OpenF1 car_data, overtakes |
| Yükseklik profili | Pistin iniş ve çıkışları (Eau Rouge tırmanışı gibi) | OpenF1 konum (z) |
| Pist tarihçesi | Pistin geçmiş kazananları, rekorları | Jolpica |

## 7. Yapay zekâ, oyunlaştırma ve paylaşım (hepsi aday)

Temel aşamalar bittikten sonra seçilecek.

| Özellik | Ne yapar | Grup |
|---|---|---|
| Notlarla sohbet | "Bu sezon Leclerc hakkında en çok neye sinirlenmişim?" gibi sorulara notlardan yanıt | Yapay zekâ |
| Senin gözünden sezon yazısı | Sezon sonunda notlardan, kullanıcının üslubuyla bir "2026 sezonum" yazısı | Yapay zekâ |
| Seans özet taslağı | Ham veriden okunabilir özet; kullanıcı üzerine yorum yazar | Yapay zekâ |
| Tahmin serileri ve rozetler | "5 yarış üst üste pole'ü bildin" gibi başarılar | Oyunlaştırma |
| Kendi pilot kartların | Her pilota notlara dayalı kişisel puan; sezon boyunca gelişimi | Oyunlaştırma |
| F1 Wrapped | Sezon sonu özeti: en sevilen yarış, en çok yazılan pilot, heyecan rekoru, tahmin isabeti | Oyunlaştırma |
| Hafta kartı dışa aktarma | Yarış haftası özeti story boyutunda görsel olarak | Paylaşım |
| Ortak günlük | Birlikte izlenen bir arkadaş aynı haftaya kendi notunu ekler | Paylaşım |

---

## 8. Tasarım

### 8.1 Hazır taslaklar

| Taslak | Nerede | Not |
|---|---|---|
| Kapsam belgesi | [Claude Doc](https://claude.ai/artifact/JdG4hWwVE2YqYBgf3RfLAB) | Bu brief'in kaynağı |
| Ana sayfa (1440 px) | [Figma](https://www.figma.com/design/VJS4GUYx1ek4PFfnYEpbsY) | Düzenlenebilir katmanlar, renk değişkenleri, bileşenler. "Özellik Kartı" ve "Yarış Haftası Kartı" bileşenlerinin yüksekliği elle "Hug" yapılmalı (Figma limitine takılan son düzeltme). |
| Pist sayfası (1440 + 390 mobil) | [Tasarım kanvası](https://claude.ai/artifact/B3eNVhDSBL46da86Gg9kAF) | Tıklanabilir: 2D/3D geçişi, döndürme, yükseklik kaydırıcısı, yıl seçimi, 4 durum (Tweaks → "durum"). İçinde pilot satırı, istatistik kartı, olay kartı ve not kartı bileşenleri var. |

Bu taslaklar referanstır, birebir kopyalanacak kod değildir. Uygulamayı Next.js bileşenleri olarak sıfırdan kur, görünümü ve davranışı bu taslaklara göre eşle.

### 8.2 Görsel dil

- **Tema:** Koyu tema öncelikli (yarış gecesi kullanımı). Açık tema sonra eklenecek, bu yüzden renkleri baştan CSS değişkenleri/tasarım token'ları olarak kur.
- **Karakter:** Pist ve zamanlama ekranlarından esinlenen, yoğun ama sakin bir veri arayüzü. Büyük, dar, büyük harfli başlıklar. Rakamlar ve kodlar için eşaralıklı yazı.
- **Kişisel bölümler** (notlar) veri bölümlerinden farklı bir yüzeyle ayrışır: krem/kağıt zemin, çizgili satırlar, el yazısı başlık, serif italik metin.

### 8.3 Renk token'ları

| Token | Değer | Kullanım |
|---|---|---|
| `bg/base` | `#0B0C0F` | Sayfa zemini |
| `bg/surface` | `#15171C` | Kartlar |
| `bg/raised` | `#1D2027` | Kart içi yükseltilmiş alanlar, sekmeler |
| `border/subtle` | `#2A2E37` | Çizgiler, kart kenarları |
| `text/primary` | `#F4F2EE` | Ana metin |
| `text/muted` | `#9A9FAB` | İkincil metin, etiketler |
| `accent/red` | `#FF3B30` | Ana vurgu, birincil buton, "Bu hafta" |
| `accent/amber` | `#FFB020` | Seçili durum, puanlar, vurgu kartları |
| `accent/teal` | `#2FD3C0` | Veri tarafı vurgusu, doğru tahmin |
| `tyre/soft` | `#FF3B30` | Yumuşak lastik |
| `tyre/medium` | `#FFD400` | Orta lastik |
| `tyre/hard` | `#E8E8E8` | Sert lastik |
| Not kağıdı | `#F1EBDD` / kart `#FBF7EE` / mürekkep `#2B2620` / kırmızı mürekkep `#B3261E` | Benim notlarım bölümü |

Olay türü renkleri (pist sayfası): kırmızı bayrak `#FF5A4F`, güvenlik aracı `#FFB020`, sanal güvenlik aracı `#F5E663`, ceza `#B79CFF`, kaza `#FF8A3D`, yarış dışı `#AEB3BE`. Renkler her zaman bir ikon ve bir etiketle birlikte kullanılır, yalnız başına anlam taşımaz.

3D pist yükseklik rampası: alçak `#2FD3C0` → orta `#FFB020` → yüksek `#FF3B30`.

### 8.4 Yazı tipleri (Google Fonts)

| Rol | Yazı tipi |
|---|---|
| Başlıklar, büyük sayılar | Barlow Condensed (700/800, büyük harf) |
| Gövde metni | DM Sans (400/500/700) |
| Veri, süreler, etiketler | JetBrains Mono (400/500) |
| Notlar: başlık | Caveat (600/700) |
| Notlar: metin | Newsreader (italik) |

### 8.5 Bileşenler (taslaklarda tanımlı)

- **Buton:** birincil (kırmızı dolgu) ve ikincil (çerçeveli)
- **Çip/etiket:** renkli nokta + eşaralıklı büyük harf metin
- **Özellik kartı:** ikon, kategori, başlık, açıklama
- **Yarış haftası kartı:** renk şeridi, tur ve tarih, GP adı, not alıntısı, puan, not sayısı
- **Pilot satırı:** yıl, yuvarlak fotoğraf yer tutucusu, takım rengi şeridi, ad, takım, süre, seçili durum
- **İstatistik kartı:** etiket, tek büyük sayı, kısa açıklama, vurgu rengi
- **Olay kartı:** türe göre ikon ve renk, tur numarası, pilotlar, açıklama
- **Not kartı:** yıl, puan (1–10), haftanın pilotu, not metni (kağıt yüzey)

### 8.6 Erişilebilirlik

Gerçek `<button>`, `<a>`, `<label>` öğeleri kullan. Metin kontrastı en az 4.5:1 olsun. Dokunma alanları en az 44 px olsun. Yalnız ikon içeren butonlara `aria-label` ekle.

---

## 9. Yol haritası

Geliştirme dört çekirdek aşamada ilerler. Her aşama sonunda hem günlük hem veri tarafında çalışan bir parça teslim edilir.

| Aşama | Günlük | Veri ve görsel |
|---|---|---|
| **1 · Temel** (çekirdek) | Yarış haftası sayfaları, seans notları, yarış puanı ve haftanın pilotu | Takvim ve seans sonuçları, pist haritası, pilot fotoğrafları ve takım renkleri |
| **2 · Telemetri** (çekirdek) | Nottan tur karşılaştırması açma, otomatik özet taslağı | Telemetri karşılaştırma, lastik şeridi, yarış hikayesi grafiği |
| **3 · Replay** (çekirdek) | Ana bağlı notlar, telsiz kaydını nota iliştirme | Yarış tekrarı (replay), hayalet araç, takım telsizi |
| **4 · Derinlik** (çekirdek) | Tahmin ve gerçek, etiket ve arama | Pist ısı haritası, yükseklik profili, pist sayfası ve 3D pist |
| **5 · Ekstralar** (aday) | Aday günlük özellikleri, notlarla sohbet, sezon yazısı | Rozetler, pilot kartları, Wrapped, hafta kartı, ortak günlük |

5. aşamanın içeriği 4. aşama bitince seçilir.

### Önerilen ilk adımlar (1. aşamaya giriş)

1. Next.js projesini kur (TypeScript), PostgreSQL'i Docker'da 5435 portunda ayağa kaldır, Prisma'yı bağla.
2. Renk token'larını ve yazı tiplerini global stillere ekle (§8.3, §8.4).
3. Veri modelinin ilk hâlini kur (öneri, birlikte netleştir): `Season`, `Meeting` (yarış haftası), `Session`, `Circuit`, `Driver`, `Team`, `SessionResult`, `Note` (seansa, isteğe bağlı olarak tura ve pilotlara bağlı), `RaceRating` (puan + haftanın pilotu), `Prediction`. Ham API yanıtları için ayrı bir önbellek tablosu düşün.
4. 2026 sezon takvimini ve seans sonuçlarını OpenF1/Jolpica'dan çekip veritabanına yazan bir içe aktarma betiği yaz.
5. Sezon listesi → yarış haftası sayfası akışını kur. Seans bölümlerine sonuç tablosu ve not alanı ekle.
6. OpenF1 konum verisinden pist haritasını çiz.

---

## 10. Notlar ve kısıtlar

- **Sezon zamanlaması:** 2026 sezonu bitti, 2027 Mart'ta başlıyor. Geliştirme 2026'nın biten yarışlarıyla yapılır. Canlı seans testleri yeni sezonu bekler.
- **Görseller:** Takım logoları tescilli markadır ve yalnızca kişisel, yerel kullanımda kalabilir. Uygulama yayınlanırsa logolar kaldırılır, takım renkleri kalır. Tasarımda logo hiç kullanılmadı, öyle devam et.
- **Veri hacmi:** Replay ve telemetri için konum ve araç verisi büyüktür. Yalnızca açılan yarışların verisi çekilip saklanır.

## 11. Açık sorular

- [ ] Çalışma biçimi: öğretici modda adım adım mı, yoksa aşama sonunda gösterim mi?
- [ ] Aday günlük özelliklerinden hangileri 4. aşamaya alınır?
- [ ] Yapay zekâ özellikleri için Claude API kullanımı ve maliyeti kabul edilebilir mi?
- [ ] Uygulama ileride internette yayınlanacak mı, yoksa hep kişisel mi kalacak?
- [ ] Grafik kütüphanesi ve 3D pist için kullanılacak kütüphane hangisi olacak?
