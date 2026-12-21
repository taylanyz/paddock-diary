# Aşama 3 devir notu (16 Aralık 2026)

Bu not, Aşama 3'ün (replay, hayalet araç, takım telsizi, ana bağlı notlar) yarım bırakıldığı yeri anlatır. Kod `claude/project-thread-s0smjc` dalında, tek bir WIP commit'inde. `main` dalına birleştirilmedi, push yapılmadı.

## Daha önce biten (main, commit 5953c86 ve öncesi)

- **Aşama 1:** Next.js + Prisma + Postgres (Docker, 5435), 2026 sezonu içe aktarma (OpenF1 + Jolpica), sezon ve yarış haftası sayfaları, seans notları (Tiptap), yarış puanı ve haftanın pilotu, pist haritası (2D + döndürülebilir 3D).
- **Aşama 2:** Telemetri karşılaştırma (uPlot), lastik şeridi, yarış hikayesi grafiği, otomatik seans özeti taslağı, nottan tur karşılaştırması açma (`Note.lap`, `src/lib/page-events.ts`).

## Bu dalda yapılanlar (ilk WIP, sonra tamamlandı)

| Dosya | Durum |
|---|---|
| `prisma/schema.prisma` + `migrations/20261216220311_session_replay` | Yeni `SessionReplay` modeli (sessionId, data Json, builtAt). Yerel veritabanına uygulandı, `prisma generate` çalıştı. |
| `src/server/ingest/http.ts` | `FetchOptions.store` eklendi: `false` ise ApiCache okunmaz ve yazılmaz (çok büyük yanıtlar için). |
| `src/server/ingest/openf1.ts` | Yeni tipler ve çağrılar: `location` (önbelleksiz, zaman aralıklı), `position` (önbellekli), `intervals` (önbelleksiz), `teamRadio` (önbellekli). |
| `src/features/replay/lib/replay.ts` | Saf fonksiyonlar: Int16 base64 kodlama/çözme, 500 ms ızgaraya yeniden örnekleme, koordinat çerçevesi, SC/VSC/kırmızı bayrak dönemleri (zamana göre), olay şeridi mesajları, ikili arama yardımcıları (`lastAt`, `lapAt`, `positionAt`), saat ve fark biçimlendirme. |
| `src/features/replay/server.ts` | `replayAvailability`, `getReplay`, `buildReplay` (aynı seans için tek seferde bir yapım). Pencere: 1. turdan 3 dk önce → son turun bitişi + 1 dk. Her araç için ayrı `location` isteği. Sonuç `SessionReplay`'e yazılır. |

## OpenF1'den ölçülenler (Abu Dabi 2026 yarışı, session_key 11436)

- `location`, tek araç, tüm seans: ~34 bin satır, 4,3 MB, ~0,26 sn aralık. x/y aralığı Int16'ya sığıyor (desimetre). Pist dışındayken (0,0,0) geliyor, filtreleniyor.
- `intervals`, tüm seans: 3,7 MB. `position`: 70 KB. `team_radio`: 5,7 KB (mp3 bağlantıları livetiming.formula1.com'da).
- `laps` 1. turun `date_start` değeri dolu geldi (13:03:31, yarış 13:00'te başlıyor).
- Tahmini replay boyutu: 22 araç × ~18 bin kare × 4 bayt ≈ 1,6 MB (base64 ile ~2,1 MB).

## 17 Aralık: replay çekirdeği bitti

- `src/app/api/replay/route.ts`: GET kayıtlı veriyi döner (yoksa 404 `not-built`), POST `buildReplay` çalıştırır.
- `ReplayPlayer` (canvas): pist + takım renginde araçlar, sıralama paneli (tıklayınca vurgulama), oynat/duraklat, 1x–32x, ±10 sn, zaman çubuğu (SC/VSC/kırmızı bayrak bantları), tura git, yarış kontrol mesajları. Klavye: boşluk, oklar, Shift+ok.
- `ReplayPanel`, Yarış ve Sprint sekmelerinde yarış hikayesinin altında. Veri yoksa "Replay verisini indir".
- Ana bağlı notlar: tur alanı olan yarış/sprint notlarında "Tur N replay'de izle" düğmesi (`REPLAY_SEEK_EVENT`).
- Yarış dışı kalma: araç 3 dakikadır tura başlamamışken lider en az iki tura başladıysa (`isOutAt`). Tur silme mesajları olay şeridinden çıkarıldı.
- `lib/replay.test.ts`: 14 test. Abu Dabi 2026 ile uçtan uca denendi (22 araç, 58 tur, ~1 dk yapım).

## 21 Aralık: Aşama 3 tamamlandı

- Hayalet araç (`src/features/ghost-car`, `/api/ghost`): her seans sekmesinde, iki pilotun turu pistte aynı anda, canlı fark. Varsayılan ilk iki pilotun en hızlı turları. Tek turluk konum verisi ApiCache'te (`openf1.lapLocation`). Abu Dabi sıralaması HAD–ANT: fark tur sonunda +0,117 sn.
- Takım telsizi (`src/features/team-radio`, `/api/radio`, `replay/TeamRadio.tsx`): zaman çubuğunda işaretler, "Telsiz" listesi (dinle → replay o ana gider), 1x'te isteğe bağlı otomatik çalma. Tek ortak oynatıcı: `src/lib/radio-player.ts`.
- Telsizi nota iliştirme: `Note.radioUrl/radioAt/radioDriverId` (migration `20261216223023_note_radio`), "Nota ekle" tur, pilot ve kaydı taslağa koyar; not kartında dinleme, düzenlerken kaldırma. Yalnız seans notlarında.
- Tarayıcıda Abu Dabi 2026 ile denendi; 61 test, lint, typecheck, build temiz.
- Bilinen: tarayıcı sekmesi arka plandayken animasyon kare hızı düşer (rAF kısılması), oynatma yavaş görünür.

## Kalanlar (16 Aralık listesi, hepsi bitti)

1. **Replay API'si:** `src/app/api/replay/route.ts`. GET → kayıtlı veri ya da 404 `not-built`; POST → `buildReplay` (yaklaşık 1 dakika sürer, hız sınırı 25 istek/dk).
2. **Replay oynatıcı (istemci):** canvas üzerinde pist (`Circuit.trackOutline`, `geometry.ts` `rotate/bounds` ile aynı dönüşüm) ve takım renginde noktalar. Sıralama paneli (pozisyon, kod, liderle fark), oynat/duraklat, 1x–32x hız, ±10 sn, zaman çubuğu (SC/VSC/kırmızı bayrak bantları ile), tura git, olay şeridi. Klavye: boşluk, oklar.
3. **Panel:** `ReplayPanel` (server component), yarış haftası sayfasında Yarış ve Sprint sekmelerine `RaceStoryPanel`'in yanına eklenecek. Veri yoksa "Replay verisini indir" butonu.
4. `lib/replay.ts` için test dosyası (`npx tsx --test`).
5. **Hayalet araç:** iki pilotun en hızlı turu pistte aynı anda (OpenF1 `location`, tur aralığıyla; telemetri modülündeki tur seçimi yeniden kullanılabilir).
6. **Takım telsizi zaman çizelgesi:** `openf1.teamRadio` hazır. Zaman çizelgesi ve oynatma UI'ı, replay saatine bağlanması.
7. **Ana bağlı notlar:** `Note.lap` zaten var. Nota tıklanınca replay o tura gitsin (yeni bir page event, ör. `REPLAY_SEEK_EVENT`). Telsiz kaydını nota iliştirmek için şema alanı (ör. `Note.radioUrl` ya da ayrı tablo) eklenmeli.
8. `typecheck`, `lint`, gerçek bir yarışla uçtan uca deneme, sonra `main`'e birleştirme.

## Notlar

- Kullanıcı kuralı: commit at, push yapma.
- `npm install` `package-lock.json`'da bir satır değiştiriyor, commit'lenmiyor.
- `prisma/migrations/migration_lock.toml` migrate sonrası yalnızca satır sonu (LF/CRLF) farkıyla değişti.
