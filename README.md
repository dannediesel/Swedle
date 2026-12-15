# Swedle

**[Play Swedle](https://swedle.vercel.app/)** · [Game rules](#how-to-play) · [Local setup](#run-locally)

A daily guessing game about Sweden’s men’s national football team. You have eight guesses to identify the hidden player. Every guess compares the two players by position, preferred foot, shirt number, clubs, birth year, international appearances and goals.

## How to play

1. Create an account and sign in. The interface is in Swedish.
2. Choose **Dagens utmaning** for today’s player or **Slumpmässigt spel** for practice.
3. Search for a player and select a name. Green means a match. An arrow tells you whether the target number is higher or lower.
4. After three guesses, you can ask for a hint. Each further guess unlocks another.

Challenge a friend to guess the same player, track your streak or compare results on the leaderboard. Returning to a daily game restores your earlier guesses.

## Inside the project

| Part | What it does |
| --- | --- |
| [React, TypeScript and Vite](client/src/pages/GamePage.tsx) | Player search, animated feedback, game modes and hints |
| [Express and TypeScript](server/src/services/gameServices.ts) | Selects the daily player, checks guesses and manages sessions on the server |
| [PostgreSQL and Prisma](server/prisma/schema.prisma) | Stores accounts, challenges, guesses, friendships and results |
| [Player data](server/src/data/players.csv) | A local roster loaded and cached by the API |

The API chooses a player from the roster using the server’s calendar date. Each player’s guesses are stored against their own session, so everyone gets the same daily challenge while progress stays individual.

## Run locally

Use Node.js 22.12+ or 24, npm and Docker Compose. Run the following from the repository root in Bash or WSL.

**Start PostgreSQL and the API**

```bash
docker compose up -d --wait
cd server
npm ci
# Create a local configuration on first setup. Keep existing settings intact.
if [ ! -f .env ]; then
  echo 'DATABASE_URL=postgresql://swedle:swedle_password@localhost:5432/swedle_dev' > .env
  echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
fi
npx prisma generate
npx prisma migrate deploy
npm run dev
```

**Start the web client in a second terminal**

```bash
cd client
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The [API health check](http://localhost:3000/) should return a JSON message. The roster comes from the CSV file, so no database seed is required.

For a separate deployment, set `VITE_API_BASE_URL` on the client to the API origin and `FRONTEND_URL` on the server to the client origin. Keep `DATABASE_URL` and `JWT_SECRET` on the server only.

## Development checks

```bash
(cd client && npm run lint && npm run build)
(cd server && npm run build)
```

Built for TDDD27, Advanced Web Programming at Linköping University.
