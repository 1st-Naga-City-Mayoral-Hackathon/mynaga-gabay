# Claude Instructions for apps/api

This is the Express backend API for MyNaga Gabay health assistant.

## Quick Reference

```bash
npm run dev      # Start dev server (port 4000)
npm run build    # Compile TypeScript
npm run start    # Start production server
npm run lint     # ESLint
```

## Project Structure

```
src/
├── index.ts          # Entry point
├── env.ts            # Environment config
├── routes/           # API endpoints
├── middleware/       # Express middleware
├── services/         # Business logic
├── lib/              # Utilities (Prisma)
└── config/           # Swagger config
```

## Key Conventions

### Response Format

Always return consistent JSON:

```typescript
// Success
res.json({ success: true, data: result });

// Error
res.status(400).json({
  success: false,
  error: { code: 'VALIDATION_ERROR', message: 'Invalid input' }
});
```

### Error Handling

Use the error handler middleware:

```typescript
// In route handler
try {
  // ... logic
} catch (error) {
  next(error); // Passes to errorHandler middleware
}
```

### Authentication

Use appropriate middleware based on needs:

```typescript
import { requireInternalKey, requireInternalAuth } from '../middleware/internalAuth';

// Server-to-server (just API key)
router.post('/route', requireInternalKey, async (req, res) => {
  // req.headers['x-internal-key'] is validated
});

// User operation (API key + user ID)
router.get('/appointments', requireInternalAuth, async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  // userId is validated and available
});
```

### Rate Limiting

Use pre-configured limiters:

```typescript
import { facilityLimiter, bookingLimiter } from '../middleware/rateLimit';

router.post('/search', facilityLimiter, async (req, res) => {
  // Limited to 60 req/min per IP
});
```

## Common Tasks

### Adding a New Route

1. Create route file:

```typescript
// src/routes/my-route.ts
import { Router } from 'express';
import { requireInternalAuth } from '../middleware/internalAuth';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const data = await fetchData();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireInternalAuth, async (req, res, next) => {
  try {
    const userId = req.headers['x-user-id'] as string;
    const { body } = req;

    // Validate input
    if (!body.required_field) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing required_field' }
      });
    }

    const result = await createData(userId, body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

export default router;
```

2. Register in `index.ts`:

```typescript
import myRoutes from './routes/my-route';

app.use('/api/my-route', myRoutes);
```

3. Add to Swagger (optional):

```typescript
// src/config/swagger.ts
paths: {
  '/api/my-route': {
    get: { ... },
    post: { ... }
  }
}
```

### Using Prisma

```typescript
import prisma from '../lib/prisma';

// Query
const facilities = await prisma.facility.findMany({
  where: { type: 'hospital' },
  include: { doctors: true }
});

// Create
const appointment = await prisma.appointment.create({
  data: {
    userId,
    doctorId,
    slotId,
    status: 'confirmed'
  }
});

// Update
await prisma.appointment.update({
  where: { id },
  data: { status: 'cancelled' }
});
```

### Adding Audit Logging

```typescript
import { logAppointmentCreated, logAuthFailed } from '../services/auditLog';

// After successful action
await logAppointmentCreated(userId, appointmentId, req);

// After auth failure
await logAuthFailed(req, 'Invalid API key');
```

### Calling External Services

```typescript
// n8n RAG pipeline
const response = await fetch(process.env.N8N_WEBHOOK_URL!, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message, sessionId, language }),
  signal: AbortSignal.timeout(60000) // 60s timeout
});

// OSRM routing
const osrmUrl = `${process.env.OSRM_BASE_URL}/route/v1/driving/${lng1},${lat1};${lng2},${lat2}`;
const response = await fetch(osrmUrl);

// Python TTS
const response = await fetch(`${process.env.TTS_SERVICE_URL}/synthesize`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text, language })
});
```

## Environment Variables

```env
# Required
API_PORT=4000
DATABASE_URL=postgresql://...
INTERNAL_API_KEY=...         # or AI_SERVICE_API_KEY

# External services
N8N_WEBHOOK_URL=...
OSRM_BASE_URL=https://router.project-osrm.org
TTS_SERVICE_URL=http://localhost:8001

# Optional
WEB_URL=http://localhost:3000  # CORS origin
NODE_ENV=development
```

## Database

Uses shared Prisma schema with `mynaga_api` namespace:

```bash
# Generate client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Open Prisma Studio
npx prisma studio
```

## API Documentation

Swagger UI available at `/api/docs` when server is running.

## Security Notes

1. **Always validate input** - Check required fields, types, bounds
2. **Use rate limiting** - Prevent abuse
3. **Audit sensitive actions** - Log appointments, auth failures
4. **Validate coordinates** - Check Naga City bounds for location queries
5. **Sanitize logs** - Mask IPs, truncate user agents
6. **Never expose internal errors** - Use generic messages in production

## Coordinate Validation

For location-based queries, validate within Naga City bounds:

```typescript
const NAGA_BOUNDS = {
  minLat: 13.5,
  maxLat: 13.7,
  minLng: 123.1,
  maxLng: 123.4
};

function isValidNagaCoordinate(lat: number, lng: number): boolean {
  return (
    lat >= NAGA_BOUNDS.minLat &&
    lat <= NAGA_BOUNDS.maxLat &&
    lng >= NAGA_BOUNDS.minLng &&
    lng <= NAGA_BOUNDS.maxLng
  );
}
```

## Testing Locally

1. Start the server:
```bash
npm run dev
```

2. Test health endpoint:
```bash
curl http://localhost:4000/api/health
```

3. Test authenticated endpoint:
```bash
curl -X GET http://localhost:4000/api/appointments \
  -H "X-Internal-Key: your-api-key" \
  -H "X-User-Id: user-123"
```

4. Test facility search:
```bash
curl -X POST http://localhost:4000/api/facilities/search \
  -H "Content-Type: application/json" \
  -d '{"lat": 13.6218, "lng": 123.1948, "radius": 5000}'
```

## Common Errors

### "UNAUTHORIZED - Missing or invalid internal key"
Add `X-Internal-Key` header with valid API key.

### "UNAUTHORIZED - Missing user ID"
Add `X-User-Id` header (for user-authenticated routes).

### "Rate limit exceeded"
Wait and retry. Check `X-RateLimit-*` headers for limits.

### "Database connection failed"
Check `DATABASE_URL` and ensure PostgreSQL is running.

### Prisma errors
Run `npx prisma generate` after schema changes.
