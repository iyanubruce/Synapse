# Levi Aggregator — Unified Financial Services API

A **production-grade financial services aggregation layer** that exposes a single, unified API surface over multiple third-party payment and banking providers. Built with a **Strategy/Adapter architecture**, it enables seamless switching between providers for virtual accounts, cards, KYC/KYB, payouts, currency swaps, and more — without changing client code.

---

## Highlights

- **Provider-agnostic architecture** — Swappable adapters (Brails, Graph, HiFi Bridge) behind a common `IProviderAdapter` interface
- **Unified API** — Consistent REST endpoints across all providers for users, KYC, accounts, cards, wallets, transactions, payouts, and swaps
- **Multi-currency & multi-tenant** — Workspaces with isolated financial accounts, API keys, compliance profiles, and provider routing
- **Event-driven background processing** — RabbitMQ consumers and Bull queues for async email, virtual account creation, and more
- **Production hardening** — Rate limiting, JWT auth, encryption, Sentry error tracking, structured logging (Winston + Morgan)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js, TypeScript |
| Framework | Express.js 5 |
| Database | MongoDB (Mongoose 8 ODM) |
| Cache & Queues | Redis (ioredis), Bull |
| Message Broker | RabbitMQ (amqplib) |
| Validation | Joi, Zod, Celebrate |
| File Storage | AWS S3 / DigitalOcean Spaces, Google Cloud Storage, Cloudinary |
| Email | Resend |
| Payments | Stripe |
| KYC/KYB | YouVerify |
| Monitoring | Sentry |
| Testing | Jest, Supertest, ts-jest |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Clients                              │
│   (Web, Mobile, 3rd-party via API keys)                 │
└───────────────────────┬─────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────┐
│              Express.js API Server                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  /api/v1     │  │ /api/unified │  │ /admin-routes │  │
│  │  (legacy)    │  │     /v1      │  │  (admin)     │  │
│  └──────────────┘  └──────┬───────┘  └──────────────┘  │
│                           │                              │
│  Middleware: Helmet · CORS · Rate-Limit · JWT Auth      │
│  Validation: Joi / Zod / Celebrate                      │
└───────────────────────┬─────────────────────────────────┘
                        │
          ┌─────────────┼─────────────┐
          ▼             ▼             ▼
┌──────────────┐ ┌───────────┐ ┌──────────────┐
│  Controllers │ │ Handlers  │ │   Adapters   │
│  (routing)   │ │ (business │ │  (Strategy)  │
│              │ │  logic)   │ │              │
└──────────────┘ └───────────┘ └──────┬───────┘
                                      │
            ┌─────────────────────────┼──────────────────┐
            │       ┌─────────────────▼──────────────┐   │
            │       │     IProviderAdapter            │   │
            │       │  (80+ methods — unified         │   │
            │       │   interface across providers)   │   │
            │       └──────┬──────────┬──────────┬────┘   │
            │       ┌──────▼──┐ ┌─────▼─────┐ ┌─▼──────┐ │
            │       │  HiFi   │ │   Graph   │ │ Brails │ │
            │       │  Bridge │ │  (Oval)   │ │        │ │
            │       └────┬────┘ └─────┬─────┘ └───┬────┘ │
            │            │            │            │      │
            ▼            ▼            ▼            ▼      ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────────────┐
│     MongoDB      │ │    Redis     │ │    RabbitMQ           │
│  (Mongoose ODM)  │ │  · Cache     │ │  · Email consumers    │
│  · 12+ models    │ │  · Bull jobs │ │  · Virtual account    │
│  · Repositories  │ │  · Rate lim  │ │    creation workers   │
└──────────────────┘ └──────────────┘ └──────────────────────┘
                        │
┌───────────────────────┴───────────────────────────────────┐
│              External Integrations                         │
│  Stripe · YouVerify · Resend · Google Cloud Vision         │
│  DigitalOcean S3 · Cloudinary · Sentry                     │
└───────────────────────────────────────────────────────────┘
```

### Design Patterns

- **Strategy Pattern** — The `IProviderAdapter` interface defines the contract; each provider (Brails, Graph, HiFi Bridge) implements it. A factory selects the correct adapter at runtime based on workspace configuration.
- **Repository Pattern** — Data access is abstracted through repository classes, keeping business logic decoupled from the database.
- **Layered Architecture** — Routes → Middleware → Handlers (business logic) → Provider Adapters → External APIs, with clear separation of concerns.

---

## Features

### Unified API (`/api/unified/v1`)

| Domain | Operations |
|---|---|
| **Users** | Create individual & business users, retrieve, update |
| **KYC / KYB** | Identity verification, document uploads, UBO management, compliance profiles |
| **Virtual Accounts** | Multi-currency IBAN/local accounts via partner providers |
| **Virtual Cards** | Create, freeze, unfreeze, fund, terminate |
| **Bank Accounts** | Link external accounts, resolve account details |
| **Wallets** | Fiat & crypto wallets, deposits, external wallet linking |
| **Payouts & Offramps** | Cross-border fiat payouts to bank accounts & mobile money |
| **Onramps** | Crypto-to-fiat onramping |
| **Swaps** | Currency-to-currency conversions |
| **Transactions** | Unified transaction history across providers |

### Infrastructure

- **Async processing** — RabbitMQ consumers for email delivery and virtual account creation; Bull queues for additional job scheduling
- **Scheduled tasks** — Automated hourly exchange rate updates via node-cron
- **Webhook system** — Provider webhook event processing with sandbox support
- **File management** — S3-compatible storage with signed URLs and image processing (Sharp)
- **API key auth** — Scoped live/sandbox API keys per workspace

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB
- Redis
- RabbitMQ

### Installation

```bash
git clone https://github.com/<your-org>/levi-backend
cd levi-backend
npm install
cp .env.example .env   # Configure environment variables
```

### Development

```bash
npm run dev    # ts-node-dev with hot-reload
```

### Production

```bash
npm run build
npm start      # Seeds database + starts server
```

### Testing

```bash
npm test       # Jest + Supertest
```

---

## Project Structure

```
src/
├── app.ts                          # Express app setup
├── server.ts                       # Entrypoint (DB, consumers, server)
├── config/                         # Environment, DB, GCS, Stripe config
├── api/
│   ├── v1/                         # Legacy API routes
│   ├── unified-v1/                 # Unified API (controllers, handlers, routes)
│   └── admin-routes/               # Admin panel
├── interfaces/                     # TypeScript interfaces
├── constants/                      # Enums and constants
├── database/
│   ├── models/                     # Mongoose schemas + integration models
│   └── repositories/               # Data access layer
├── integrations/                   # External API clients
│   ├── brails/                     # Brails client
│   ├── bridge/                     # Bridge client
│   ├── graph/                      # Graph/Oval client
│   ├── hifi-bridge/                # HiFi Bridge client
│   └── youverify/                  # KYC verification client
├── helpers/
│   ├── adapters/                   # Provider adapters (Strategy pattern)
│   │   ├── IProviderAdapter.ts     # Unified interface
│   │   ├── HifiBridgeAdapter.ts
│   │   ├── GraphAdapter.ts
│   │   └── BrailsAdapter.ts
│   └── webhooks/                   # Provider webhook handlers
├── consumers/                      # RabbitMQ consumers
├── queues/                         # Bull job queues
├── cron/                           # Scheduled tasks
├── errors/                         # Custom error classes
└── utils/                          # Logger, Redis client, S3 upload, etc.
```

---

## Configuration

The `.env.example` file documents all required environment variables, including:

- MongoDB connection (with TLS support)
- Redis and RabbitMQ endpoints
- Provider API credentials (Brails, Graph, HiFi Bridge, YouVerify, Stripe)
- File storage credentials (S3, GCS, Cloudinary)
- Email (Resend), Sentry DSN, and JWT secrets

---

## API Documentation

The unified API provides consistent, versioned endpoints under `/api/unified/v1`. All requests require either a JWT (for user-facing routes) or a workspace-scoped API key (for server-to-server integration). Responses follow a standardized envelope format.

---

## Testing

Tests are colocated with source files using `__tests__/` directories:

```bash
npm test                    # Run all tests
npm run test:coverage       # With coverage reporting
```

---

## Linting & Formatting

```bash
npm run lint:check          # ESLint
npm run format:check        # Prettier
```

---

## License

[MIT](LICENSE)
