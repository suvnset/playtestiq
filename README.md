# PlaytestIQ

PlaytestIQ is a Next.js analytics app for game playtests. It accepts gameplay
events through an API route, stores players, sessions, and events in Postgres
with Prisma, and shows where players die, where they quit, and what each run
looked like.

- **Overview** leads with the level that stops the most players.
- **Levels** counts every event type tile by tile on a map of the level.
- **Sessions** replays a run along the positions the game sent.
- **Players** and **Events** are searchable, and events export to CSV.
- **Setup** has the API key, engine snippets, a test event, and new projects.

## Stack

- Next.js App Router
- React and Tailwind CSS
- Prisma with PostgreSQL
- Recharts for dashboard charts
- Zod for event and form validation

## Getting Started

Create a `.env` file that points at the database from `docker-compose.yml`:

```bash
DATABASE_URL="postgresql://playtestiq:playtestiq@localhost:5432/playtestiq"
```

Install dependencies, start Postgres, migrate the database, seed demo data, and
run the local app:

```bash
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000/sign-up` and create an account. The first account
gets the demo project.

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

`playerId` and `eventName` are required. `sessionId`, `properties`, and an ISO
8601 `timestamp` are optional. IDs and event names can be up to 200 characters. A successful request returns `{ "success": true,
"eventId": "..." }`. Invalid JSON or fields return `400`, an unknown API key
returns `401`, and reusing a session ID for another player returns `409`.

### Names the reports understand

Any event name is stored and shown in the log. These feed the level reports:

| Name | Where | Effect |
| --- | --- | --- |
| `level` | property | Groups events by level. A number or a name. |
| `x`, `y` | properties | Places the event on the level map and in the replay. |
| `level_completed` | event | Counts as a clear. `durationSeconds` gives clear times. |
| `player_died` | event | Counts as a death. |

## Demo Data

The seeded demo project uses `demo_api_key`. Running `npm run db:seed`
recreates the demo players, sessions, and events for that project.
The levels and the simulated players live in `src/lib/demo-course.ts`, which
also draws the sample runs on the home page.

## Tests

With the database running and migrated:

```bash
npm test
```

The tests cover event intake, passwords, sign-in limits, and the level map
bounds. They create their own project and delete it at the end, so the demo data
stays as it is.

## Accounts

People sign up with an email and a password at `/sign-up`. Passwords are stored
as scrypt hashes, and sign-ins last 30 days. Each account sees only its own
projects and API keys. Games do not sign in: they send events with the project's
API key.

- The first account takes over any projects that have no owner, such as the demo
  project and anything created before accounts existed. Run `npm run db:seed`
  after signing up and the demo goes to the oldest account.
- The app sends no email, so there is no reset link. Set a new password with
  `npm run user:password -- you@example.com`, which also signs that account out
  everywhere.

## Before You Deploy

- Create your own account before anyone else can reach the app, because the first
  account takes over projects without an owner.
- Sign-up is open to anyone who can open the site, and emails are not verified.
- Serve it over HTTPS. The proxy in front of it must send `X-Forwarded-Proto`, or
  the sign-in cookie is not marked secure.
- Ten sign-in attempts per email are allowed every 15 minutes. The count is kept
  in memory, so several server processes each count separately.
- `demo_api_key` is public. Do not seed the demo project in production.
