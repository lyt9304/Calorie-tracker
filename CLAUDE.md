# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## TypeScript

Always use strict mode. Both `backend/tsconfig.json` and `frontend/tsconfig.json` have `"strict": true` — never disable it or add `@ts-ignore` / `as any` to work around type errors.

## Commands

### Backend (`backend/`)

```bash
npm run dev       # tsx watch — hot reload on file changes
npm run build     # tsc → dist/
npm start         # node dist/server.js (requires build first)
```

### Frontend (`frontend/`)

```bash
npm run dev       # Next.js dev server on :3000
npm run build     # production build
npm run lint      # ESLint
```

### Database

```bash
mongosh "mongodb://127.0.0.1:27017" database/init.js   # create DB + indexes
mongosh "mongodb://127.0.0.1:27017" database/reset.js  # drop and recreate
```

## Environment Variables

Backend reads from `backend/.env`:
- `ZHIPU_API_KEY` — Zhipu AI API key (required)
- `MONGODB_URI` — defaults to `mongodb://localhost:27017/calorie_tracker`
- `PORT` — defaults to `3001`

Frontend reads from `frontend/.env.local`:
- `NEXT_PUBLIC_API_BASE_URL` — backend origin, defaults to `http://localhost:3001`

## Architecture

### Request flow for image analysis

```
frontend: ImageUploader → useAnalyze hook → POST /api/analyze (multipart)
backend:  multer (memoryStorage, 10 MB limit)
          → analyzeController
          → zhipuService.analyzeImage()
          → Zhipu GLM-4V-Flash via OpenAI-compatible SDK
          → parseResponse() (bracket-depth JSON extractor)
          → { foods: FoodItem[] }
```

### Backend structure

- **`app.ts`** — Koa app wiring: errorHandler → CORS → koaBody → routes → 404 fallback. Middleware order matters; `errorHandler` must be outermost.
- **`services/zhipuService.ts`** — sole AI integration point. Uses the `openai` npm package pointed at `https://open.bigmodel.cn/api/paas/v4/`. The `parseResponse` function walks brackets to extract the first top-level JSON object rather than using regex.
- **`services/recordsService.ts`** — thin Mongoose wrapper; `getDailyRecords` fetches all records for a date and groups them by `mealType` in a single pass.
- **`middleware/validate.ts`** — validates POST `/api/records` body before it reaches the controller. Request body validation lives here, not in controllers.
- **`server.ts`** — connects MongoDB then starts HTTP; registers `SIGTERM`/`SIGINT` handlers to disconnect Mongoose before exit.

### Frontend structure

- **App Router** (`src/app/`): `/` redirects to today's diary; `/diary` and `/diary/[date]` are the main pages.
- **`hooks/useRecords.ts`** — fetches daily data; uses `AbortController` to cancel in-flight requests when `date` changes.
- **`hooks/useAnalyze.ts`** — manages AI analysis state machine (`idle → analyzing → done | error`).
- **`lib/date.ts`** — all date helpers use local timezone (avoids UTC offset issues). Use `toDateString()` / `fromDateString()` throughout instead of `Date.toISOString()`.
- **`lib/api.ts`** — single place for all HTTP calls; all functions pass through the typed `request<T>()` helper.

### Known compatibility fix

Node.js v23 breaks `is-generator-function` when loaded through `tsx`. The `backend/package.json` has:
```json
"overrides": { "generator-function": "1.0.0" }
```
Do not remove this override.
