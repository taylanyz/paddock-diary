# Yarış hikayesi ve lastik şeridi (2. aşama)

Yarış ve sprint sekmelerinde iki kart:

- **Tur tur yarış:** her pilotun liderle farkı, tur tur. Lider üstte. Güvenlik aracı (GA), sanal güvenlik aracı (SGA) ve kırmızı bayrak (KB) turları gölgeli, pit stoplar çizgi üstünde halka. Sağdaki liste imlecin olduğu turdaki sırayı gösterir; tıklayınca pilot gizlenir/gösterilir. Fark sınırı 30 sn / 60 sn / tümü.
- **Kim hangi lastikle:** bitiş sırasına göre her pilotun stint'leri, lastik türünün rengiyle. Taralı stint: kullanılmış lastikle başlandı.

```tsx
import { RaceStoryPanel } from "@/features/race-story";
<RaceStoryPanel sessionId={session.id} />
```

Veri: seans başına dört OpenF1 isteği (`laps`, `stints`, `pit`, `race_control`), hepsi `ApiCache` üzerinden; ilk ziyaretten sonra API'ye gidilmez.

Fark hesabı: bir aracın n. turu bitirdiği an = (n+1). turun başlangıcı, yoksa başlangıç + tur süresi. Lider, o turu ilk bitiren araçtır. OpenF1 tur başlangıçları yaklaşıktır; yarış ölçeğinde fark etmez.

Test: `npx tsx --test src/features/race-story/lib/race.test.ts`
