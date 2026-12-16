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
- Her iş paketi kendi dalında çalışır (`wp1-ingest`, `wp2-ui`, `wp3-diary`, `wp4-track-map`), küçük commit'ler atar, bitince `main`'e PR açar. Teknik lider inceler ve birleştirir.
- Commit mesajları İngilizce, arayüz metinleri Türkçe.
- Her PR öncesi: `npm run lint`, `npm run typecheck`, `npm run build` temiz geçmeli.

## Aşama 1 · Temel

Hedef: 2026 sezonunun takvimi → bir yarış haftası sayfası → seans sonuçları + notlar + puan + pist haritası, uçtan uca çalışsın.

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

## Sonraki aşamalar (özet)
- **Aşama 2 · Telemetri:** grafik kütüphanesi seçimi (başlamadan önce kullanıcıyla), telemetri karşılaştırma, lastik şeridi, yarış hikayesi grafiği, otomatik özet taslağı.
- **Aşama 3 · Replay:** replay, hayalet araç, takım telsizi, ana bağlı notlar.
- **Aşama 4 · Derinlik:** tahmin/gerçek, etiket/arama, ısı haritası, yükseklik profili, pist sayfası + 3D.
