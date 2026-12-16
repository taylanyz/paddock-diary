# Padok Günlüğü · Paddock Diary

Her Formula 1 yarış haftasının verisini ve kişisel notlarını tek sayfada toplayan, kişisel kullanım için bir web uygulaması. Veriyi API getirir (OpenF1, Jolpica), yorumu kullanıcı ekler. Sezon sonunda kişisel bir F1 arşivi çıkar.

A personal web app that brings each Formula 1 race weekend's data and your own notes together on one page.

## Durum

1. aşama (Temel) bitti, 2. aşama (Telemetri) geliştiriliyor. Kapsam ve tasarım için [`CLAUDE.md`](CLAUDE.md), iş planı ve roller için [`docs/PLAN.md`](docs/PLAN.md).

## Kurulum

Gerekenler: Node.js 22+, Docker Desktop.

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run db:up               # PostgreSQL, port 5435
npx prisma migrate dev      # tabloları oluşturur
npm run dev                 # http://localhost:3000
```

## Teknoloji

- Next.js 16 (App Router, TypeScript, Tailwind CSS 4)
- PostgreSQL 17 (Docker, port 5435) + Prisma 7
- Veri: [OpenF1](https://openf1.org) (2023+), [Jolpica](https://github.com/jolpica/jolpica-f1) (1950+)

## Not

Kişisel, yerel kullanım içindir. Takım logoları kullanılmaz; takımlar renk ve adla gösterilir. Formula 1 ile resmi bir bağı yoktur.
