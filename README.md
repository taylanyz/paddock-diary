# Padok Günlüğü · Paddock Diary

Her Formula 1 yarış haftasının verisini ve kişisel notlarını tek sayfada toplayan, kişisel kullanım için bir web uygulaması. Veriyi API getirir (OpenF1, Jolpica), yorumu kullanıcı ekler. Sezon sonunda kişisel bir F1 arşivi çıkar.

A personal web app that brings each Formula 1 race weekend's data and your own notes together on one page.

## Durum

Planlama aşaması. Kapsam, tasarım kararları ve yol haritası için [`CLAUDE.md`](CLAUDE.md) dosyasına bak.

## Teknoloji (plan)

- Next.js (TypeScript)
- PostgreSQL (Docker, port 5435) + Prisma
- Veri: [OpenF1](https://openf1.org) (2023+), [Jolpica](https://github.com/jolpica/jolpica-f1) (1950+)

## Not

Kişisel, yerel kullanım içindir. Takım logoları kullanılmaz; takımlar renk ve adla gösterilir. Formula 1 ile resmi bir bağı yoktur.
