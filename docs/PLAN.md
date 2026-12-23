# Padok Günlüğü — Çalışma planı

> Sahibi: teknik lider. Kapsam ve tasarım kararları için `CLAUDE.md`. Bu dosya **nasıl** ve **kim** sorularını yanıtlar.
> Son güncelleme: 16 Aralık 2026

## Organizasyon

| Rol | Sorumluluk | Sahip olduğu klasörler |
|---|---|---|
| **Teknik lider** | İskelet, Prisma şeması (ortak sözleşme), entegrasyon, inceleme, `main` dalı | `prisma/`, `src/lib/`, `docs/`, kök yapılandırma dosyaları |
| **Veri mühendisi** (İP-1) | OpenF1/Jolpica içe aktarma, önbellek | `src/server/ingest/`, `scripts/` |
| **Arayüz geliştirici** (İP-2) | Tasarım sistemi bileşenleri, sezon ve yarış haftası sayfaları, sorgular | `src/components/ui/`, `src/app/(site)/`, `src/server/queries/`, `prisma/seed-sample.ts` |
| **Günlük geliştirici** (İP-3) | Seans notları, yarış puanı, haftanın pilotu | `src/features/diary/` |
| **Pist haritası geliştirici** (İP-4) | Konum verisinden pist çizimi | `src/features/track-map/` |

Kurallar:
- Her rol yalnızca kendi klasörlerine yazar. Başka bir klasörde değişiklik gerekirse teknik lidere sorar.
- **Şema tek elden değişir.** Yeni alan gerekiyorsa teknik lider migration'ı ekler, diğerleri `main`'den çeker.
- **Push yok (kullanıcı kuralı, 16 Aralık 2026):** Kullanıcı söyleyene kadar GitHub'a hiçbir şey push edilmez, yeni PR açılmaz. Herkes yalnızca yerel commit atar.
- **Commit boyutu (kullanıcı kuralı):** Her küçük adım için ayrı commit atma. Commit'ler anlamlı ilerlemeleri gruplasın; bir iş paketi teslimi genelde 1–3 commit olur. Teslimden önce ara commit'leri birleştir (`git reset --soft <başlangıç>` ve ardından yeniden commit).
- Her iş paketi kendi yerel dalında çalışır. Teslim için `git bundle create /mnt/project-files/repo/<wp>.bundle main..HEAD` ile paket oluşturur ve teknik lidere haber verir. Teknik lider paketi kendi yerel `main`'ine birleştirir ve güncel `main`'i `/mnt/project-files/repo/paddock-diary.bundle` olarak paylaşır. Yeni işe başlarken bu paketten klonla ya da `git fetch` ile al.
- Commit mesajları İngilizce, arayüz metinleri Türkçe.
- Her PR öncesi: `npm run lint`, `npm run typecheck`, `npm run build` temiz geçmeli.

## Aşama 1 · Temel

Hedef: 2026 sezonunun takvimi → bir yarış haftası sayfası → seans sonuçları + notlar + puan + pist haritası, uçtan uca çalışsın.

### Durum (16 Aralık 2026)
İP-1…İP-4 ilk sürümleri yerel `main`'e birleştirildi; yarış haftası sayfası gerçek günlük ve pist haritası bileşenlerini kullanıyor. Açık: İP-1'in gerçek API ile ilk çalıştırması, ardından İP-4 pist haritalarının üretilmesi.

### İP-0 · İskelet (teknik lider) — ✅ bitti
- Next.js 16 (App Router, TypeScript, Tailwind 4), renk token'ları ve yazı tipleri
- PostgreSQL 17 (Docker, 5435) + Prisma 7 (`@prisma/adapter-pg`), ilk şema ve migration
- `src/lib/db.ts` ortak Prisma istemcisi

### İP-1 · Veri içe aktarma (veri mühendisi)
- Önce iki API'nin güncel dokümanını oku (uç noktalar, limitler).
- `src/server/ingest/http.ts`: istek yap → `ApiCache`'e yaz → aynı URL için önbellekten oku. Limitlere uyan basit bir hız sınırlayıcı.
- Jolpica: 2026 takvimi (Season, Circuit, Meeting), pilotlar, takımlar, sıralama/sprint/yarış sonuçları → `SessionResult`.
- OpenF1: `meetings`/`sessions` anahtarlarını eşle (`openf1MeetingKey`, `openf1SessionKey`), seans başlangıç saatleri, antrenman en iyi turları (`laps`), takım rengi ve pilot fotoğrafı (`drivers`).
- `scripts/import-season.ts` (`npm run import -- 2026`): tekrar çalıştırılabilir (upsert).
- Kabul: boş veritabanında tek komutla 2026 sezonu dolar; ikinci çalıştırma API'ye gitmez.

### İP-2 · Arayüz (arayüz geliştirici)
- `src/components/ui/`: Button, Chip, RaceWeekCard, DriverRow, SessionTabs (§8.5).
- `src/server/queries/`: sezon listesi, yarış haftası (seanslar + sonuçlar).
- Sayfalar: `/` (sezon takvimi kartları), `/sezon/[yil]/[tur]` (yarış haftası, §4.1 bölümleri).
- İP-1 bitene kadar `prisma/seed-sample.ts` ile **"örnek"** etiketli küçük bir veri setiyle çalış.
- Günlük ve pist haritası bileşenleri için yer tut: `<SessionNotes sessionId>`, `<RaceRatingPanel meetingId>`, `<TrackMap circuitId>` (aşağıdaki sözleşme).
- Kabul: takvimden bir haftaya tıklanır, seans sekmelerinde sonuç tabloları görünür; erişilebilirlik kuralları (§8.6).

### İP-3 · Günlük (günlük geliştirici)
- Zengin metin düzenleyici (öneri: Tiptap), not gövdesi JSON olarak `Note.body`'de.
- Server action'lar: not oluştur/düzenle/sil, pilot etiketleme (`NoteDriver`).
- `<SessionNotes sessionId>`: seans notları listesi + düzenleyici, kağıt yüzey (§8.2).
- `<RaceRatingPanel meetingId>`: 1–10 puan + haftanın pilotu.
- Kabul: not yazılır, sayfa yenilenince durur; puan ve haftanın pilotu kaydedilir.

### İP-4 · Pist haritası (pist haritası geliştirici)
- OpenF1 `location` verisinden tek bir temiz turu seç, noktaları normalize et, sadeleştir (ör. Douglas–Peucker), `Circuit.trackOutline`'a yaz (x, y, z).
- `<TrackMap circuitId>`: SVG çizim, start/bitiş çizgisi. Viraj numaraları için kaynak araştır, yoksa sonraya bırak.
- Veri çekimi İP-1'in `http.ts` önbelleğini kullanır (o hazır olana kadar kendi küçük sarmalayıcını `src/features/track-map/` içinde tut).
- Kabul: 2026'nın en az 3 pisti için harita doğru biçimde çizilir.

### Bileşen sözleşmesi (İP-2 ↔ İP-3/İP-4)

```tsx
// src/features/diary/index.ts
export function SessionNotes(props: { sessionId: string }): JSX.Element;
export function RaceRatingPanel(props: { meetingId: string }): JSX.Element;

// src/features/track-map/index.ts
export function TrackMap(props: { circuitId: string; className?: string }): JSX.Element;
```
Hepsi server component olarak dışa açılır, veriyi kendileri okur. İP-2 bunları yalnızca yerleştirir.

### Bağımlılıklar
- İP-1, İP-3, İP-4 birbirinden bağımsız başlar. İP-2 de örnek veriyle hemen başlar.
- Entegrasyon (teknik lider): İP-1 birleşince örnek veri kalkar; İP-3/İP-4 bileşenleri yarış haftası sayfasına takılır.
- Aşama 1 sonunda kullanıcıya gösterim.

## Aşama 2 · Telemetri

### Grafik kütüphanesi: uPlot (16 Aralık 2026)
- **uPlot 1.6** seçildi. Canvas tabanlı, ~50 KB, bağımlılığı yok; on binlerce noktayı tek karede çizer.
- Telemetri için gereken her şey hazır: birden çok grafikte ortak imleç (`cursor.sync`), sürükleyerek yakınlaştırma, basamaklı çizgi (vites, fren).
- ECharts'a göre çok daha küçük ve hızlı; hazır grafik türleri azdır ama lastik şeridi ve yarış hikayesi grafiği de çizgi/alan/çubuk olduğu için yeter.
- Replay ve 3D (3. ve 4. aşama) bu kütüphanenin işi değildir; onlar için ayrıca karar verilecek.

### Durum
- ✅ **Telemetri karşılaştırma** (`src/features/telemetry/`): her seans sekmesinde iki pilotun turu üst üste: hız, gaz, fren, vites ve tur boyunca süre farkı. Varsayılan iki pilotun en hızlı turu; pilot ve tur seçilebilir.
- ✅ **Yarış hikayesi grafiği ve lastik şeridi** (`src/features/race-story/`): yarış ve sprint sekmelerinde. Liderle fark tur tur (OpenF1 `laps`), güvenlik aracı / sanal güvenlik aracı / kırmızı bayrak turları (`race_control`), pit stoplar (`pit`) ve pilot başına stint'ler (`stints`).
- Görsel dil: pist sayfası taslağındaki kart, başlık ve geçiş düğmesi kalıpları (`DataPanel`, `Segmented`).
- ○ Otomatik özet taslağı, nottan tur karşılaştırması açma.

## Aşama 3 ve 4 · bitti (21 Aralık 2026)
- **Aşama 3 · Replay:** replay, hayalet araç, takım telsizi (pilot seçici + yarışın tamamı görünümü), ana bağlı notlar, telsizi nota iliştirme. Ayrıntı: `docs/PHASE3-HANDOFF.md`.
- **Aşama 4 · Derinlik:** tahmin/gerçek, etiket/arama (`/arama`, `/pilot/[id]`, `/takim/[id]`), ısı haritası, pist sayfaları (`/pist`), `/pilotlar` + pilot/takım sezon istatistikleri.

## Yapılacaklar (kullanıcı kararları, 21 Aralık 2026)

Kullanıcının onayladığı, sırası gelince yapılacak işler. Bitenleri ✅ ile işaretle.

### Pilot ve takım sayfaları · veri
- ✅ (23 Aralık 2026) **Telsiz arşivi:** pilotun sezondaki bütün telsiz kayıtları yarış yarış, sayfadan dinlenebilir; nota iliştirme aynı kalır.
- ✅ (23 Aralık 2026) **Tempo:** takım arkadaşıyla sıralama (Q3/en iyi tur farkı) ve yarış temposu (ortalama tur, temiz turlar) karşılaştırması.
- ✅ (23 Aralık 2026) **Pit ve lastik özeti:** ortalama ve en hızlı pit süresi, kullandığı lastik stratejileri.
- [ ] **En iyi / en kötü pistler:** pilotun en çok ve en az puan topladığı pistler.
- [ ] **Kariyer:** Jolpica'dan bütün yılları, takımları, şampiyona sıraları, galibiyet/pole/podyum toplamları (2023 öncesi dahil).
- [ ] **İki pilotu karşılaştırma:** herhangi iki pilotu yan yana koyan sayfa (sezon, kariyer, kafa kafaya).

### Pilot ve takım sayfaları · günlük
- [ ] **Kişisel puan kartı:** her yarış haftası pilota 1–10 not; sezon boyunca gelişimi grafik olarak.
- [ ] **"Haftanın pilotu" zaman çizelgesi:** onu seçtiğin haftalar, o haftanın notu ve puanıyla. Genel hedef: yarış haftasonu deneyimini zenginleştirmek.
- ✗ Duygu izi ve pilot bazında tahmin isabeti **istenmedi**.

### Ana sayfa ve gezinme
- ✅ (23 Aralık 2026; seans sırasında "Canlı" yazısı canlı ekranla birlikte gelecek) **Menü:** "Ana sayfa" çıkar (logo yeter); "Takvim" → "Sezon"; "Günlüğüm" ekle (notlar, puanlar, tahminler); "Ara" yerine arama simgesi + kutu; yarış haftasında kırmızı "Bu hafta: <GP>" düğmesi (seans sırasında "Canlı"); bulunulan sayfa vurgulu. Hedef: Sezon · Günlüğüm · Pilotlar · Pistler · [Ara] · [Bu hafta].
- ✅ **Hızlı arama kutusu:** Ctrl+K ile açılan, notlar + pilotlar + takımlar + pistlerde birlikte arayan kutu (menüde ve ana sayfada).
- ✅ (takvim OpenF1'den; Jolpica 2027'yi yayınlayınca `npm run import -- 2027`) **Kış arası sayacı:** ana sayfada sıradaki sezonun ilk yarışına geri sayım; sezon başlayınca "Bu hafta" kartına dönüşür.
- Ana sayfa için diğer adaylar (henüz karar yok): şampiyona yarışı grafiği, günlük özetim, eksik kalan haftalar, rastgele anı, sezonun öne çıkanları.

### Sezon takvimi afişleri
- ✅ (23 Aralık 2026) **Temayı sezon belirler:** 2026 sade kartlarla, 2027 ve sonrası varsayılan (uçuk) kartlarla. 2027 takvimi veritabanına yazılmaz, OpenF1'den okunur; içe aktarılınca kartlar yarış haftasına bağlanır. Ayrıntı: `src/features/circuit-posters/README.md`.
- ✅ Bahreyn (Dilmun mührü) ve Cidde (Asir duvarı) özel temaları.
- ✅ Portimão (deniz mağarası) özel teması; 2027 takviminin bütün afişleri tamam.

### Site teması ve ana sayfa (23 Aralık 2026, taslak aşaması)
Amaç: ana sayfa ve sitenin geri kalanı, afişler kadar kendine özgü dursun. Sıra önemli, çünkü seçilen tema yarış sayfalarının iskeletini de belirler.
1. ✅ **Beş ana sayfa taslağı** (`taslaklar/anasayfa-*.html`, kaynak `taslaklar/kaynak/anasayfa/`): pit duvarı, yarış defteri, afiş duvarı, gece garajı, sezon yolu. Gerçek veri, gerçek afişler; siteye dokunulmaz.
2. [ ] **Seçim:** konsept pit duvarı (23 Aralık 2026). Dört yorum daha çizildi: ufuk, afişli, 1976, kuşbakışı masa (`taslaklar/anasayfa-pit-*.html`); kullanıcı **ufuk** taslağını seçti; ayrıntı turu sürüyor (arka plan düğmeyle Pist ya da Figürler, 24 figür sahnesi çizildi; altta pit monitörleri). Interlagos afişi Senna'nın 1991 zafer turuyla yenilendi (sitede).
3. [ ] **Ortak parçalar:** menü, başlık, kart, sekme, tablo ve düğmeler seçilen temayla; renk ve yazı `globals.css` değişkenlerinden.
4. [ ] **Ana sayfa** siteye taşınır: yarış haftası, sezon içi ve kış arası halleriyle.
5. [ ] **Yarış sayfaları afişin paletini alır:** pist başına 4-5 renk (zemin tonu, vurgu, çizgi, yazı), üst bölümde afişin çizimi. Takım, lastik ve bayrak/olay renkleri değişmez; zemin koyu kalır; bütün paletlerin kontrastı testle denetlenir.
6. [ ] **Diğer sayfalar:** sezon, günlük, pilotlar, pistler, arama.

### Canlı veri (beklemede, 23 Aralık 2026)
- **Beklemede:** kullanıcı uygulamayı ileride internete açabilir. F1 canlı akışı (FastF1) resmi değil ve herkese açık sitede kullanımı riskli; o karar verilene kadar başlanmayacak. Fikir iptal değil.
- [ ] **Canlı zamanlama ekranı:** sıralama (zamanlama kulesi, sektörler, eleme çizgisi, telsiz kartları) ve yarış (kule, canlı pist haritası, yarış kontrolü, hava, telsiz kartları, "bu anı nota ekle"). Önce kayıtlı bir yarışı canlıymış gibi akıtan simülasyon modu.
- [ ] **Kaynak kararı:** OpenF1 canlı (ücretli abonelik, fiyat kontrol edilecek) mı, F1 canlı zamanlama akışı (FastF1'in kullandığı, resmi değil) mı.
- ✗ Telsiz metni için Whisper **istenmedi**.

### Ertelenenler
- 2023 öncesi olaylar (pist sayfası), Wikipedia yarış hikayeleri, 2023–2025 için ayrıntılı olaylar.
- Aşama 5 adayları: notlarla sohbet, F1 Wrapped, rozetler, hafta kartı, ortak günlük.
