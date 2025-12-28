# Claude Instructions for apps/web

This is the Next.js 14 frontend for MyNaga Gabay health assistant.

## Quick Reference

```bash
npm run dev      # Start dev server (port 3000)
npm run build    # Production build
npm run lint     # ESLint
npm run typecheck # TypeScript check
```

## Project Structure

```
src/
├── app/              # Pages (App Router)
├── components/       # React components
├── contexts/         # Global state (Language, ChildMode)
├── lib/              # Utilities
└── types/            # TypeScript types
```

## Key Conventions

### Client vs Server Components

```typescript
// Server component (default) - no directive needed
export default function Page() { ... }

// Client component - must have directive
'use client';
export function InteractiveComponent() { ... }
```

**Use client components for:**
- useState, useEffect, useContext
- Event handlers (onClick, onChange)
- Browser APIs (localStorage, navigator)

### Language Support

Always use the `t()` function for user-facing text:

```typescript
import { useLanguage } from '@/contexts/LanguageContext';

function MyComponent() {
  const { t, language } = useLanguage();

  return <p>{t('some.translation.key')}</p>;
}
```

**Adding new translations:**
Edit `src/contexts/LanguageContext.tsx` and add to `translations` object:

```typescript
'my.new.key': {
  en: 'English text',
  fil: 'Filipino text',
  bcl: 'Bikol text',
},
```

### Child Mode

For child-friendly components, use `tk()`:

```typescript
import { useChildMode } from '@/contexts/ChildModeContext';

function KidsComponent() {
  const { tk, ageGroup, mascot } = useChildMode();

  return <p>{tk('kids.greeting')}</p>;
}
```

### Styling

Use Tailwind CSS with project colors:

```typescript
// Brand colors
className="text-gabay-orange bg-gabay-teal"

// Kids mode colors
className="bg-kids-primary text-kids-text"

// Mascot colors
className="bg-kids-gabby-primary" // Gabby (orange)
className="bg-kids-tala-primary"  // Tala (pink)
className="bg-kids-bantay-primary" // Bantay (teal)
```

## Common Tasks

### Adding a New Page

1. Create file in `src/app/`:
```typescript
// src/app/my-page/page.tsx
export default function MyPage() {
  return <div>My Page</div>;
}
```

2. For protected routes, use `(app)` group:
```typescript
// src/app/(app)/my-page/page.tsx
```

### Adding a New Component

```typescript
// src/components/MyComponent.tsx
'use client';

import { useLanguage } from '@/contexts/LanguageContext';

interface MyComponentProps {
  title: string;
}

export function MyComponent({ title }: MyComponentProps) {
  const { t } = useLanguage();

  return (
    <div className="p-4 rounded-lg bg-white dark:bg-gray-800">
      <h2>{title}</h2>
    </div>
  );
}
```

### Adding an API Route

```typescript
// src/app/api/my-endpoint/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Process request...

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
```

### Working with Chat

The chat uses Server-Sent Events (SSE):

```typescript
// Sending a message
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages,
    language,
    location,
  }),
});

// Reading SSE stream
const reader = response.body?.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const chunk = decoder.decode(value);
  // Process chunk...
}
```

### Adding Mascot States

1. Add state to type in `packages/shared/src/types/child-mode.ts`:
```typescript
export type MascotState = '...' | 'newState';
```

2. Add animation in `tailwind.config.js`:
```javascript
animation: {
  'new-state': 'newState 1s ease-in-out infinite',
},
keyframes: {
  newState: {
    '0%, 100%': { transform: 'scale(1)' },
    '50%': { transform: 'scale(1.1)' },
  },
},
```

3. Update `MascotBase.tsx`:
```typescript
const stateAnimations: Record<MascotState, string> = {
  // ...
  newState: 'animate-new-state',
};
```

4. Update mascot components with visual changes for the state.

## Environment Variables

```env
# Required
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://...

# Optional
N8N_WEBHOOK_URL=...          # For RAG pipeline
CLAUDE_API_KEY=...           # For direct Claude calls
GOOGLE_CLIENT_ID=...         # Google OAuth
GOOGLE_CLIENT_SECRET=...
AI_SERVICE_URL=http://localhost:8000  # Python AI service
```

## API Integration

### Express Backend (apps/api)

```typescript
// Facility search
const response = await fetch('http://localhost:4000/api/facilities/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Internal-Key': process.env.INTERNAL_API_KEY!,
  },
  body: JSON.stringify({ lat, lng, radius }),
});
```

### Python AI Service

```typescript
// Translation
const response = await fetch('http://localhost:8000/translate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text, source: 'bcl', target: 'en' }),
});
```

## Testing Locally

1. Start all services:
```bash
# Terminal 1: Web
cd apps/web && npm run dev

# Terminal 2: API
cd apps/api && npm run dev

# Terminal 3: Python AI (optional)
cd services/ai && python main.py
```

2. Visit http://localhost:3000

3. Test chat: Type a message or use voice mode

4. Test kids mode: Click "Kids Mode" banner → Setup → Chat

## Important Notes

1. **Never bypass safety checks** - Health disclaimers are mandatory
2. **Always support 3 languages** - en, fil, bcl
3. **Voice mode requires HTTPS** in production (except localhost)
4. **Child mode requires consent** - Guardian must accept terms
5. **Use SSE for chat** - Don't use regular fetch for streaming responses
6. **Prefer server components** - Only use 'use client' when necessary

## Common Errors

### "useLanguage must be used within LanguageProvider"
Component is outside provider tree. Check `layout.tsx` has `<LanguageProvider>`.

### "Speech recognition not supported"
Browser doesn't support Web Speech API. Falls back gracefully.

### "Failed to fetch" in chat
Check if Express API is running on port 4000.

### Dark mode flicker
Add `suppressHydrationWarning` to html tag in layout.
