# Zythera Core AI

An AI-powered financial assistant platform for hotel owners — revenue optimization, cost reduction, and pricing strategy powered by institutional-grade AI.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit-managed OpenAI (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Recharts, Wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI via Replit AI Integrations (gpt-5.4, streaming SSE)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all contracts)
- `lib/db/src/schema/conversations.ts` + `messages.ts` — DB schema for chat history
- `lib/integrations-openai-ai-server/` — OpenAI server client (Replit-managed)
- `artifacts/zythera/src/` — React frontend (landing, chat, dashboard pages)
- `artifacts/api-server/src/routes/openai/` — Chat API routes with SSE streaming
- `artifacts/api-server/src/routes/dashboard/` — Dashboard stats route

## Architecture decisions

- **SSE streaming for chat**: The `/api/openai/conversations/:id/messages` endpoint streams tokens via Server-Sent Events. The frontend uses raw `fetch` + `ReadableStream` (not the generated hook) since Orval can't generate typed hooks for SSE responses.
- **OpenAI via Replit AI Integrations**: No user API key required — uses Replit's managed proxy (billed to Replit credits). Env vars are auto-provisioned.
- **Contract-first OpenAPI**: All types flow from `lib/api-spec/openapi.yaml` through codegen to both the Zod validators (server) and React Query hooks (client).
- **Dark luxury theme**: The entire frontend uses a black + gold palette applied via CSS custom properties in `index.css`, with Framer Motion scroll animations.
- **Mock dashboard data**: Dashboard stats are hardcoded in the route handler with realistic hotel metrics — ready to be swapped for real data later.

## Product

- **Landing page** (`/`): Premium dark luxury marketing page with scroll animations, hero, features, and CTAs
- **AI Chat** (`/chat`): Real-time streaming chat with a hotel financial AI consultant, full conversation history persisted in PostgreSQL
- **Dashboard** (`/dashboard`): Financial command center with revenue charts, cost breakdown, occupancy metrics, and AI insights

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `lib/api-spec/openapi.yaml`
- The `sendOpenaiMessage` endpoint is SSE — consume with raw `fetch`, not the generated hook
- Do NOT restart the frontend workflow while the design subagent is running

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `ai-integrations-openai` skill for OpenAI integration details
