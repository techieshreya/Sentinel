# Sentinel 2.0: Fail-Safe Agentic Transaction Manager

Sentinel 2.0 is an autonomous, high-concurrency transaction manager that blends **strict hard-engineering guardrails** with **deterministic Agentic AI**. It strictly eliminates race conditions, double-spending, and rogue AI decisions when handling sensitive financial operations like refunds.

## Tech Stack

- **Runtime:** [Bun](https://bun.sh/) + TypeScript
- **API:** Express.js
- **Concurrency Control:** Redis (via `ioredis`) for distributed locking
- **Durable Workflows:** [Inngest](https://www.inngest.com/)
- **Data:** PostgreSQL with Prisma ORM
- **Agentic AI:** [Vercel AI SDK](https://sdk.vercel.ai/) + Google Gemini (`gemini-2.5-flash`)
- **Validation:** Zod
- **Dashboard:** Vite + React with Server-Sent Events (SSE)

## Core Features

### Anti-Double-Spending at the Edge
Our `redisLock` middleware uses atomic `NX` (Not Exists) Redis sets to instantly lock concurrent identical transactions based on `transactionId` and `amount`, preventing bad actors from spamming identical requests while the system processes the first one.

### Durable Execution with Idempotency
Instead of keeping a fragile open HTTP connection, Sentinel accepts the request (`202 Accepted`), then offloads execution to an Inngest durable workflow. If the server crashes mid-flight, Inngest resumes exactly where it left off, eliminating incomplete states. Long-term idempotency is ensured via PostgreSQL-backed idempotency keys.

### Deterministic AI Guardrails with Risk Registry
The system invokes Gemini to assess the refund risk within strict state-machine boundaries. Using Zod schemas, the LLM is forced to output `APPROVED` or `DENIED` with its reasoning. Core hard-coded rules (e.g., auto-deny amounts > $1000) are explicitly defined. Risk context is dynamically injected from the risk registry.

### Real-Time Dashboard
Live telemetry via Server-Sent Events (SSE) provides real-time visibility into transaction flow. The Chaos Button enables concurrent load testing to stress-test the system.

## Getting Started

### 1. Requirements
- [Bun](https://bun.sh/) installed
- [Docker](https://www.docker.com/) installed

### 2. Infrastructure Setup
Start PostgreSQL and Redis containers:
```bash
docker-compose up -d
```

### 3. Install Dependencies
```bash
bun install
```

### 4. Generate Prisma Client
```bash
bunx prisma generate
bunx prisma db push
```

### 5. Configure Environment
Create/update `.env` file:
```env
DATABASE_URL="postgresql://sentinel:sentinelpassword@localhost:5432/sentinelDB?schema=public"
REDIS_URL="redis://localhost:6380"
GOOGLE_GENERATIVE_AI_API_KEY="your-api-key"
INNGEST_DEV=1
INNGEST_EVENT_KEY="local"
```

### 6. Run the API
```bash
bun run src/index.ts
```
The API will start on `http://localhost:3002`.

### 7. Run the Dashboard (separate terminal)
```bash
cd dashboard
bun install
bun run dev
```
Dashboard runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/refund` | Submit refund request |
| GET | `/telemetry` | SSE stream for live events |
| GET | `/health` | Health check |
| POST | `/api/inngest` | Inngest webhook endpoint |

### Refund Request Example
```bash
curl -X POST http://localhost:3002/refund \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: unique-key-123" \
  -d '{
    "transactionId": "550e8400-e29b-41d4-a716-446655440000",
    "amount": 150.00,
    "userId": "user-normal-001"
  }'
```

## Testing

### Run Unit Tests
```bash
bun test
```

### Run Concurrency Tests
```bash
bun test-spam.ts
```

## Dashboard Features

### Traffic Firehose
Real-time visualization of all transaction events via SSE, showing:
- Connection status
- Live event stream
- Statistics: Received, Approved, Denied, Errors

### Chaos Button
Concurrent load tester that fires multiple simultaneous requests:
- Fire 50 Requests
- Fire 100 Requests
- Reset Stats

## AI Decision Rules

The AI uses the following rules (in order of priority):

1. Amount > $1000 → DENIED
2. User ID contains "suspicious" or "banned" → DENIED
3. User risk level CRITICAL or HIGH → DENIED
4. User risk level MEDIUM and amount > $500 → DENIED
5. Otherwise → APPROVED

## Project Structure

```
sentinel 2.0/
├── src/
│   ├── ai/
│   │   ├── agent.ts         # AI transaction assessor
│   │   └── schemas.ts       # Zod schemas
│   ├── api/
│   │   ├── handlers/
│   │   │   └── refund.ts    # Refund endpoint handler
│   │   └── middleware/
│   │       └── redisLock.ts # Distributed lock middleware
│   ├── inngest/
│   │   └── client.ts        # Inngest client setup
│   ├── lib/
│   │   ├── db.ts            # Prisma database client
│   │   ├── redis.ts         # Redis client
│   │   ├── riskData.ts      # Risk registry database
│   │   └── telemetry.ts    # SSE telemetry service
│   ├── workflows/
│   │   └── refund.ts        # Inngest refund workflow
│   └── index.ts             # Express app entry point
├── dashboard/                # Vite React dashboard
│   └── src/
│       ├── App.tsx
│       ├── TrafficFirehose.tsx
│       └── ChaosButton.tsx
├── prisma/
│   └── schema.prisma        # Database schema
├── tests/
│   └── ai-determinism.test.ts
├── docker-compose.yml
└── package.json
```
