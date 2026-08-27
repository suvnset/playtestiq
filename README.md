# PlaytestIQ

PlaytestIQ is a small Next.js analytics app for game playtests. It accepts
gameplay events through an API route, stores players/sessions/events in
Postgres with Prisma, and visualizes demo project metrics on a dashboard.

## Stack

- Next.js App Router
- React and Tailwind CSS
- Prisma with PostgreSQL
- Recharts for dashboard charts
- Zod for event validation

## Getting Started

Install dependencies, start Postgres, migrate the database, seed demo data, and
run the local app:

```bash
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000` for the app entry point or
`http://localhost:3000/dashboard` for the demo analytics dashboard.

## Event Intake

Send events to `POST /api/events`:

```json
{
  "apiKey": "demo_api_key",
  "playerId": "player_42",
  "sessionId": "session_42",
  "eventName": "level_completed",
  "properties": {
    "level": 3,
    "durationSeconds": 128,
    "deaths": 2
  }
}
```

The seeded demo project uses `demo_api_key`. Running `npm run db:seed`
recreates the demo players, sessions, and events for that project.
