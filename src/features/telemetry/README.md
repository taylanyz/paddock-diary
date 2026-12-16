# Telemetri (2. aşama)

İki pilotun turunu üst üste koyar: hız, gaz, fren, vites ve tur boyunca süre farkı. Yarış haftası sayfasında her seans sekmesinin altında durur.

```tsx
import { TelemetryPanel } from "@/features/telemetry";
<TelemetryPanel sessionId={session.id} />
```

| Dosya | Görev |
|---|---|
| `TelemetryPanel.tsx` | Server component. Seansın pilotlarını okur, OpenF1 eşleşmesi yoksa açıklama gösterir. |
| `TelemetryCompare.tsx` | Pilot ve tur seçimi. Veriyi panel ekrana gelince ister (gizli sekmeler istek atmaz). |
| `TelemetryCharts.tsx` | uPlot ile beş grafik, ortak imleç ve yakınlaştırma, imleç altındaki değerler tablosu. |
| `server.ts` | `getLapTelemetry(sessionId, driverId, lap?)`: OpenF1 `laps` ve `car_data`. |
| `lib/trace.ts` | Saf fonksiyonlar: hızdan mesafe hesabı, iki turu ortak mesafe ızgarasına oturtma, süre farkı. |
| `/api/telemetry` | `?session=&driver=&lap=`. `lap` yoksa en hızlı tur. |

Veri:
- Tüm istekler `src/server/ingest/http.ts` üzerinden gider, yani her URL bir kez çekilip `ApiCache`'te saklanır.
- `laps` seans başına bir istektir. `car_data` yalnızca açılan tur için, o turun zaman aralığıyla istenir (tur başına bir istek, ~350 nokta).
- car_data'da mesafe yoktur: hızdan entegre edilir ve pist uzunluğu (`Circuit.lengthKm`) biliniyorsa ona ölçeklenir. İki tur 2 m aralıklarla yeniden örneklenir.
- Araç numarası, yarış haftasının OpenF1 `drivers` yanıtından üç harfli kodla bulunur, yoksa `Driver.permanentNo` kullanılır.

Test: `npx tsx --test src/features/telemetry/lib/trace.test.ts`
