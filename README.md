# Signal

Signal unifies civic hazard and cybersecurity incident reporting through one smart platform, making communities safer both offline and online.

Two front doors, one shared engine: **StreetSignal** for civic hazards and **CyberSignal** for cybersecurity incidents.

## Stack

Next.js 16 (app router, TypeScript, Tailwind) · Prisma 7 on libsql/SQLite · zod · bcryptjs · jose

## Run it

```bash
npm install
cp .env.example .env        # then set SESSION_SECRET
npm run db:migrate          # creates dev.db from prisma/schema.prisma
npm run db:seed             # demo accounts and demo incidents
npm run dev                 # http://localhost:3000
```

## Demo accounts

Password for all four is `demo1234`.

| Account | Role |
|---|---|
| `reporter@example.test` | reports incidents |
| `reviewer@example.test` | triages |
| `responder@example.test` | handles assigned work |
| `admin@example.test` | full access |

Demo incidents are seeded with `isDemo=true` and are labelled as such in the UI.
