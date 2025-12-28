# Web App Architecture - apps/web

This document describes the Next.js 14 frontend architecture for MyNaga Gabay health assistant.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Interface                            │
│              (Browser - Desktop/Mobile)                          │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js App Router                            │
│   - Server Components (default)                                  │
│   - Client Components ('use client')                             │
│   - API Routes (/api/*)                                          │
└─────────────────────┬───────────────────────────────────────────┘
                      │
          ┌──────────┴──────────────────────┐
          │                                  │
          ▼                                  ▼
┌─────────────────────┐          ┌─────────────────────┐
│   React Contexts     │          │    API Routes       │
│                      │          │                     │
│ - LanguageContext    │          │ - /api/chat        │
│ - ChildModeContext   │          │ - /api/stt         │
│ - AuthProvider       │          │ - /api/tts         │
│ - ThemeProvider      │          │ - /api/auth/*      │
└─────────────────────┘          │ - /api/medications │
                                  │ - /api/appointments│
                                  └──────────┬─────────┘
                                             │
                      ┌──────────────────────┴──────────┐
                      │                                  │
                      ▼                                  ▼
          ┌─────────────────────┐          ┌─────────────────────┐
          │   Express Backend   │          │   Python AI Service  │
          │   (apps/api)        │          │                      │
          │                     │          │ - Translation        │
          │ - Facilities        │          │ - STT (Bikol)        │
          │ - Appointments      │          │ - TTS                │
          │ - Medications       │          └─────────────────────┘
          │ - Routing           │
          └─────────────────────┘
```

## Directory Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── (app)/                    # Protected routes (authenticated)
│   │   ├── chat/                 # Main chat interface
│   │   ├── kids/                 # Child-friendly mode
│   │   │   ├── setup/            # Mascot selection, consent
│   │   │   └── chat/             # Kids chat with mascots
│   │   └── appointments/         # Appointment management
│   ├── facilities/               # Health facility finder
│   ├── medications/              # Medication database
│   ├── my-meds/                  # User's medication tracking
│   ├── philhealth/               # PhilHealth guide
│   ├── prescription/             # Prescription scanner
│   ├── login/                    # Authentication
│   └── api/                      # API routes
│       ├── chat/                 # Chat endpoint
│       ├── stt/                  # Speech-to-text proxy
│       ├── tts/                  # Text-to-speech proxy
│       ├── auth/                 # NextAuth endpoints
│       ├── medications/          # Medication management
│       └── appointments/         # Appointment management
├── components/                   # React components
│   ├── chat/                     # Chat UI components
│   │   ├── Chat.tsx              # Main chat orchestrator
│   │   ├── ChatInput.tsx         # Input with voice mode
│   │   ├── ChatMessages.tsx      # Message display
│   │   └── cards/                # Structured response cards
│   ├── kids/                     # Child mode components
│   │   ├── KidsChat.tsx          # Kids chat wrapper
│   │   ├── mascots/              # Gabby, Tala, Bantay
│   │   └── symptoms/             # Symptom picker
│   ├── ui/                       # Radix UI components
│   └── ...                       # Other shared components
├── contexts/                     # React context providers
│   ├── LanguageContext.tsx       # i18n (en/fil/bcl)
│   └── ChildModeContext.tsx      # Kids mode state
├── lib/                          # Utilities
├── data/                         # Static data (facilities, meds)
└── types/                        # TypeScript definitions
```

## Data Flow

### Chat Message Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  ChatInput  │────▶│  /api/chat  │────▶│  n8n RAG    │
│             │     │             │     │  Pipeline   │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                    ┌──────┴──────┐      ┌──────┴──────┐
                    │  Translate  │      │   Claude    │
                    │  (if Bikol) │      │    LLM      │
                    └─────────────┘      └─────────────┘
                           │
                    ┌──────┴──────┐
                    │ Orchestrate │
                    │   Cards     │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │    SSE      │
                    │  Response   │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │ChatMessages │
                    │  Display    │
                    └─────────────┘
```

### Voice Mode Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      Voice Mode Cycle                        │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│   User Speaks   │────▶│  STT Process    │
│                 │     │                 │
│                 │     │ EN/FIL: Browser │
│                 │     │ BCL: /api/stt   │
└─────────────────┘     └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   Chat API      │
                        │   (Process)     │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   TTS Playback  │
                        │                 │
                        │ EN/FIL: Browser │
                        │ BCL: /api/tts   │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ Resume Listening│
                        │   (Loop)        │
                        └─────────────────┘
```

### Child Mode Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  /kids      │────▶│ /kids/setup │────▶│ /kids/chat  │
│  Landing    │     │             │     │             │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                    ┌──────┴──────┐      ┌──────┴──────┐
                    │ Select      │      │  KidsChat   │
                    │ - Age group │      │             │
                    │ - Mascot    │      │ - Mascot UI │
                    │ - Name      │      │ - tk() i18n │
                    │ - Consent   │      │ - Voice TTS │
                    └─────────────┘      └─────────────┘
```

## Key Components

### Chat Components

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `Chat.tsx` | Main orchestrator | - |
| `ChatInput.tsx` | Text/voice/image input | `onSubmit`, `onImageAttach` |
| `ChatMessages.tsx` | Message display | `messages`, `isLoading` |
| `LocationCapture.tsx` | GPS/manual location | `onLocationChange` |

### Kids Components

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `KidsChat.tsx` | Child chat wrapper | `onExitKidsMode` |
| `KidsChatInput.tsx` | Age-adaptive input | `ageGroup`, `onSpeakingChange` |
| `GabbyMascot.tsx` | Carabao mascot | `state`, `size` |
| `TalaMascot.tsx` | Star fairy mascot | `state`, `size` |
| `BantayMascot.tsx` | Owl doctor mascot | `state`, `size` |

### Card Components

| Card | Purpose |
|------|---------|
| `FacilityCard` | Health facility info |
| `MedicationCard` | Medication details |
| `ScheduleCard` | Appointment slots |
| `RouteCard` | Navigation directions |
| `PhilHealthCard` | Coverage information |

## Context Providers

### LanguageContext

```typescript
const { language, setLanguage, t } = useLanguage();

// 3 supported languages
type Language = 'en' | 'fil' | 'bcl';

// 3,600+ translation keys
t('chat.greeting') // "Hello! How can I help?"
```

### ChildModeContext

```typescript
const {
  isChildMode,
  ageGroup,        // 'toddler' | 'young_child' | 'preteen'
  mascot,          // 'gabby' | 'tala' | 'bantay'
  mascotState,     // 'idle' | 'happy' | 'speaking' | ...
  setMascotState,
  tk,              // Child-friendly translations
  enterChildMode,
  exitChildMode,
} = useChildMode();
```

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/chat` | POST | Main chat with LLM |
| `/api/stt` | POST | Speech-to-text (Bikol) |
| `/api/tts` | POST | Text-to-speech |
| `/api/auth/*` | - | NextAuth endpoints |
| `/api/medications/*` | - | Medication CRUD |
| `/api/appointments/*` | - | Appointment CRUD |

## External Integrations

| Service | Purpose | Endpoint |
|---------|---------|----------|
| n8n | RAG pipeline | `N8N_WEBHOOK_URL` |
| Express API | Backend services | `http://localhost:4000` |
| Python AI | Translation/STT/TTS | `http://localhost:8000` |
| NextAuth | Authentication | `/api/auth/*` |

## State Management

- **Server State**: React Query / fetch with SSE
- **UI State**: React useState/useReducer
- **Global State**: React Context (Language, ChildMode)
- **Persistence**: localStorage (language, location, child profile)
- **Auth State**: NextAuth session

## Styling

- **Framework**: Tailwind CSS
- **Theme Colors**: `gabay-*` (brand), `kids-*` (child mode)
- **Components**: Radix UI primitives
- **Dark Mode**: next-themes
- **Animations**: Custom keyframes (breathe, wave, speak, etc.)
