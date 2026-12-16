# Veri içe aktarma (İP-1)

```bash
npm run db:up && npm run db:migrate   # bir kez
npm run import -- 2026                # ilk çalıştırma API'ye gider, sonrakiler ApiCache'ten okur
npm run import -- 2026 --refresh      # sezon sürerken yeni sonuçları çekmek için
npm run import -- 2026 --no-openf1    # yalnızca Jolpica
```

| Dosya | Görev |
|---|---|
| `http.ts` | `fetchJson(source, path)`: önce `ApiCache`, yoksa API. Boş yanıtlar (404, `[]`, `total: 0`) önbelleğe yazılmaz. 429/5xx için geri çekilerek tekrar dener. |
| `rate-limit.ts` | Kayan pencereli sınırlayıcı. OpenF1: 2/sn, 25/dk (resmî: 3/sn, 30/dk). Jolpica: 3/sn, 450/sa (resmî: 4/sn, 500/sa). MultiViewer (resmî olmayan, pist bilgisi): 1/sn. |
| `jolpica.ts` | Takvim, pilotlar, takımlar, yarış/sıralama/sprint sonuçları. Sayfalar (100'lük) birleştirilir. |
| `openf1.ts` | `meetings`, `sessions`, `drivers` ve `session_result` (yarış haftası başına birer istek). |
| `import-season.ts` | Hepsini veritabanına upsert eder. |

Kaynak önceliği: takvim, pilot, takım, sıralama, sprint ve yarış sonuçları **Jolpica**'dan. Antrenman ve sprint sıralaması sonuçları, takım renkleri, pilot fotoğrafları ve `openf1*Key` alanları **OpenF1**'den.

Pist bilgisi: `Circuit.firstGpYear`, Jolpica'da o pistteki ilk şampiyona yarışının yılıdır (`/circuits/{id}/races/?limit=1`, pist başına bir istek, `--refresh` ile de yeniden çekilmez). `Circuit.lengthKm`, elle tutulan `data/circuit-lengths.ts` tablosundan gelir (kaynak: formula1.com'daki resmî yarış sayfaları), çünkü Jolpica ve OpenF1 pist uzunluğu yayınlamıyor. Tabloda olmayan pist için uyarı verilir ve alan boş kalır.

Eşleştirme: OpenF1 yarış haftası, Jolpica yarış tarihini kapsayan hafta olarak bulunur (test haftaları atlanır). Pilotlar o haftadaki araç numarasıyla, yoksa üç harfli kodla eşlenir. Jolpica'da olmayan pilotlar (ör. FP1'e çıkan genç pilotlar) ad-soyaddan üretilen bir kimlikle eklenir.

Bir sezon yaklaşık 20 Jolpica ve 50 OpenF1 isteği tutar; hız sınırı yüzünden ilk çalıştırma birkaç dakika sürer.
