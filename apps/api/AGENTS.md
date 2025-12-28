# API Service Architecture - apps/api

This document describes the Express backend architecture for MyNaga Gabay health assistant.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js Frontend                              │
│                    (apps/web)                                    │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      │  HTTP Requests
                      │  X-Internal-Key + X-User-Id headers
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Express Server                                │
│                    (Port 4000)                                   │
└─────────────────────┬───────────────────────────────────────────┘
                      │
          ┌──────────┴──────────────────────┐
          │                                  │
          ▼                                  ▼
┌─────────────────────┐          ┌─────────────────────┐
│    Middleware       │          │      Routes         │
│                     │          │                     │
│ - Request Logger    │          │ - /api/health       │
│ - Rate Limiter      │          │ - /api/chat         │
│ - Internal Auth     │          │ - /api/facilities   │
│ - Error Handler     │          │ - /api/doctors      │
└─────────────────────┘          │ - /api/appointments │
                                 │ - /api/medications  │
                                 │ - /api/route        │
                                 │ - /api/tts          │
                                 └──────────┬──────────┘
                                            │
                      ┌─────────────────────┴─────────────────────┐
                      │                                           │
                      ▼                                           ▼
          ┌─────────────────────┐                    ┌─────────────────────┐
          │      Prisma         │                    │  External Services   │
          │    (PostgreSQL)     │                    │                      │
          │                     │                    │ - n8n (RAG)          │
          │ - Facilities        │                    │ - OSRM (Routing)     │
          │ - Doctors           │                    │ - Python TTS         │
          │ - Appointments      │                    └─────────────────────┘
          │ - Medications       │
          │ - Audit Logs        │
          └─────────────────────┘
```

## Directory Structure

```
src/
├── index.ts              # Entry point, Express app setup
├── env.ts                # Environment validation
├── routes/               # API endpoint handlers
│   ├── health.ts         # Health checks
│   ├── chat.ts           # AI chat endpoint
│   ├── facilities.ts     # Facility search
│   ├── doctors.ts        # Doctor directory
│   ├── appointments.ts   # Booking system
│   ├── medications.ts    # Medication tracking
│   ├── routing.ts        # Navigation directions
│   └── tts.ts            # Text-to-speech proxy
├── middleware/           # Express middleware
│   ├── requestLogger.ts  # Request logging
│   ├── rateLimit.ts      # Rate limiting
│   ├── internalAuth.ts   # Authentication
│   └── errorHandler.ts   # Error handling
├── services/             # Business logic
│   └── auditLog.ts       # Audit logging
├── lib/                  # Utilities
│   └── prisma.ts         # Database client
└── config/               # Configuration
    └── swagger.ts        # OpenAPI docs
```

## Request Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Request   │────▶│  Middleware │────▶│   Route     │
│             │     │   Chain     │     │   Handler   │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                    ┌──────┴──────┐      ┌──────┴──────┐
                    │ 1. Logger   │      │  Business   │
                    │ 2. RateLimit│      │   Logic     │
                    │ 3. Auth     │      └──────┬──────┘
                    └─────────────┘             │
                                         ┌──────┴──────┐
                                         │  Database   │
                                         │  / Service  │
                                         └──────┬──────┘
                                                │
                                         ┌──────┴──────┐
                                         │  Response   │
                                         │   JSON      │
                                         └─────────────┘
```

## Routes

### Public Routes

| Route | Method | Purpose | Rate Limit |
|-------|--------|---------|------------|
| `/api/health` | GET | Basic health check | - |
| `/api/health/ready` | GET | Readiness check | - |
| `/api/facilities/search` | POST | Find nearby facilities | 60/min |
| `/api/doctors` | GET | List doctors | - |
| `/api/doctors/:id` | GET | Doctor details | - |
| `/api/chat` | POST | AI chat endpoint | 30/min |
| `/api/tts` | POST | Text-to-speech | - |

### Authenticated Routes

| Route | Method | Purpose | Auth |
|-------|--------|---------|------|
| `/api/appointments` | GET | List user appointments | User |
| `/api/appointments` | POST | Book appointment | User |
| `/api/appointments/:id` | DELETE | Cancel appointment | User |
| `/api/medications/courses` | GET/POST | Medication courses | User |
| `/api/medications/reminders` | GET/POST | Reminders | User |
| `/api/medications/intake` | POST | Log intake | User |
| `/api/route` | POST | Get directions | Key |

## Authentication Model

```
┌─────────────────────────────────────────────────────────────────┐
│                     Authentication Flow                          │
└─────────────────────────────────────────────────────────────────┘

1. User authenticates with Next.js (NextAuth)
2. Next.js verifies session
3. Next.js adds headers to API requests:
   - X-Internal-Key: Server-to-server auth
   - X-User-Id: Authenticated user ID

┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│   Next.js   │────▶│   Express   │
│             │     │  (Session)  │     │  (Headers)  │
└─────────────┘     └─────────────┘     └─────────────┘
```

### Middleware Variants

```typescript
// Key only - server-to-server
requireInternalKey

// Key + User ID - user operations
requireInternalAuth

// Optional - graceful degradation
optionalInternalAuth
```

## Services

### Audit Logging

```
┌─────────────────────────────────────────────────────────────────┐
│                     Audit Log Flow                               │
└─────────────────────────────────────────────────────────────────┘

Action (e.g., Appointment Created)
         │
         ▼
┌─────────────────┐
│  Sanitize Data  │
│                 │
│ - Mask IP       │
│ - Truncate UA   │
│ - Round coords  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Write to DB    │
│  (Non-blocking) │
└─────────────────┘
```

### Rate Limiting

```typescript
// Pre-configured limiters
bookingLimiter    // 10 req/min per user
routingLimiter    // 30 req/min per IP
facilityLimiter   // 60 req/min per IP
userBasedLimiter  // Custom per user
```

## Database Schema

```
┌─────────────────┐     ┌─────────────────┐
│    Facility     │     │     Doctor      │
│                 │     │                 │
│ - name          │     │ - name          │
│ - type          │     │ - specialty     │
│ - lat/lng       │     │ - facilityId    │
│ - services      │     │ - slots         │
└─────────────────┘     └─────────────────┘

┌─────────────────┐     ┌─────────────────┐
│   Appointment   │     │ MedicationCourse│
│                 │     │                 │
│ - userId        │     │ - userId        │
│ - doctorId      │     │ - name          │
│ - slotId        │     │ - dosage        │
│ - status        │     │ - frequency     │
└─────────────────┘     │ - reminders[]   │
                        └─────────────────┘

┌─────────────────┐     ┌─────────────────┐
│    AuditLog     │     │  IntakeEvent    │
│                 │     │                 │
│ - action        │     │ - reminderId    │
│ - userId        │     │ - takenAt       │
│ - metadata      │     │ - status        │
│ - timestamp     │     │ - notes         │
└─────────────────┘     └─────────────────┘
```

## External Integrations

### n8n RAG Pipeline

```
POST /api/chat
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│  Express Chat   │────▶│  n8n Webhook    │
│    Handler      │     │                 │
└─────────────────┘     │ - RAG retrieval │
                        │ - Claude LLM    │
                        │ - Response      │
                        └─────────────────┘
```

### OSRM Routing

```
POST /api/route
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│  Validate       │────▶│  OSRM Server    │
│  Coordinates    │     │                 │
│  (Naga bounds)  │     │ - Route calc    │
└─────────────────┘     │ - Geometry      │
                        │ - Duration      │
                        └─────────────────┘
```

### Python TTS Service

```
POST /api/tts
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│  TTS Proxy      │────▶│  Python Service │
│                 │     │                 │
│ - language      │     │ - Synthesis     │
│ - text          │     │ - Audio stream  │
└─────────────────┘     └─────────────────┘
```

## Response Format

```typescript
// Success
{
  success: true,
  data: { ... }
}

// Error
{
  success: false,
  error: {
    code: 'VALIDATION_ERROR',
    message: 'Invalid request parameters'
  }
}

// Card-based (facilities, schedules)
{
  success: true,
  data: {
    facilities: [...],
    cards: [
      { type: 'facility', data: {...} },
      { type: 'schedule', data: {...} }
    ]
  }
}
```

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request |
| `UNAUTHORIZED` | 401 | Missing/invalid auth |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | External service down |
