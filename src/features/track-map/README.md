# track-map (İP-4)

Pist haritasını OpenF1 `location` verisinden çizer.

## Nasıl çalışır
1. Pistin 2026 yarış haftasındaki OpenF1 seansını bulur (önce Sıralama, yoksa Yarış).
2. O seansın en hızlı temiz turunu seçer (1. tur, pit çıkışı ve süresiz turlar hariç).
3. Yalnızca o turun zaman aralığındaki konum verisini çeker (küçük veri).
4. Noktaları temizler, Douglas–Peucker ile sadeleştirir (~0,5 m tolerans).
5. Viraj numaralarını ve harita dönüşünü MultiViewer circuit API'sinden alır (FastF1'in de kullandığı kaynak; resmi değil, başarısız olursa harita yine çizilir).
6. Sonucu `Circuit.trackOutline`'a yazar (`types.ts` → `TrackOutline`).

Bütün OpenF1 yanıtları `ApiCache`'e yazılır; ikinci çalıştırma API'ye gitmez.

## Kullanım
```bash
npx tsx src/features/track-map/cli.ts bahrain monza suzuka   # belirli pistler
npx tsx src/features/track-map/cli.ts --all                  # 2026 takvimindeki tüm pistler
npx tsx src/features/track-map/cli.ts bahrain --session-key 1234
npx tsx --test src/features/track-map/*.test.ts              # birim testleri
```
Önkoşul: sezon içe aktarımı (İP-1) `Meeting.openf1MeetingKey` veya `Circuit.openf1CircuitKey` alanını doldurmuş olmalı. Doldurulmamışsa `--session-key` ile seans elle verilebilir.

## Bileşenler
- `<TrackMap circuitId />`: server component, veriyi DB'den okur; harita yoksa "henüz hazır değil" boş durumu.
- `<TrackMapSvg outline title />`: saf SVG, veri erişimi yok. Replay ve hayalet araç için taban katman olarak kullanılabilir.

## Geçici
`http.ts`, İP-1'in `src/server/ingest/http.ts` dosyası birleşince onunla değiştirilip silinecek.
