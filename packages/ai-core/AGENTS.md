# AI Agents Architecture - @mynaga/ai-core

This document describes the AI agents, services, and data flow in the MyNaga Gabay health assistant.

## Agent Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Input                                │
│              (Bikol / Filipino / English)                        │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BikolEnhancer                                 │
│   - Language detection (keyword scoring)                         │
│   - Health term mapping (English → Bikol)                        │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Guardrails                                    │
│   - Input validation (500 char limit)                            │
│   - Blocked words check                                          │
│   - Session ID validation/generation                             │
└─────────────────────┬───────────────────────────────────────────┘
                      │
          ┌──────────┴──────────┐
          │                     │
          ▼                     ▼
┌─────────────────┐   ┌─────────────────┐
│  N8n RAG Chat   │   │  Claude Client  │
│  (Recommended)  │   │    (Legacy)     │
│                 │   │                 │
│ - Webhook proxy │   │ - Direct API    │
│ - External RAG  │   │ - pgvector RAG  │
│ - 60s timeout   │   │ - 10 msg history│
└────────┬────────┘   └────────┬────────┘
         │                     │
         └──────────┬──────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Output Processing                             │
│   - Health disclaimer injection                                  │
│   - Bikol term enhancement (if English response)                 │
└─────────────────────────────────────────────────────────────────┘
```

## Services

### 1. N8nChatService (Primary)

**Purpose**: Proxy chat requests to n8n workflow for RAG-enhanced responses.

**File**: `src/n8n/chat-service.ts`

**Interface**:
```typescript
interface N8nChatRequest {
  message: string;
  sessionId: string;
  language: 'bikol' | 'tagalog' | 'english';
}

interface N8nChatResponse {
  response: string;
  language: string;
  model?: string;
  timestamp: string;
}
```

**Behavior**:
- Sends POST to `N8N_WEBHOOK_URL`
- 60-second timeout with AbortController
- Returns structured response with metadata
- Health check via `checkHealth()`

### 2. ClaudeClient (Legacy)

**Purpose**: Direct Claude API access with optional RAG context.

**File**: `src/claude/client.ts`

**Configuration**:
- Model: `claude-sonnet-4-20250514`
- Max tokens: 1024
- System prompt: `GABAY_SYSTEM_PROMPT`

**Features**:
- Conversation history (last 10 messages)
- RAG context injection via system prompt enrichment
- Message role validation (user/assistant only)

### 3. RAGService (Incomplete)

**Purpose**: Vector similarity search for knowledge retrieval.

**File**: `src/rag/service.ts`

**Status**: Placeholder - embeddings not implemented.

**Planned**:
- PostgreSQL with pgvector extension
- Document types: medication, facility, philhealth, bikol_phrase
- Similarity threshold: 0.7

### 4. BikolEnhancer

**Purpose**: Language detection and Bikol language support.

**File**: `src/bikol/enhancer.ts`

**Language Detection** (keyword scoring):
| Language | Score | Keywords |
|----------|-------|----------|
| Bikol | 2 pts | saen, haen, tabi, maray, aldaw, dae, igwa, amo, saro |
| Tagalog | 1 pt | saan, mabuti, po, ang, ng, mga, ito, yan, dito |
| English | 1 pt | the, hospital, medicine, doctor, how, what, where |

**Health Term Mappings**:
| English | Bikol |
|---------|-------|
| headache | kulog nin payo |
| fever | kalintura |
| cough | ubo |
| medicine | bulong |
| hospital | ospital |
| pharmacy | botica |
| doctor | doktor |
| pain | kulog |
| sick | may helang |
| dizzy | lipong |
| vomit | suka |

### 5. Guardrails

**Purpose**: Input/output validation and safety.

**File**: `src/guardrails/validator.ts`

**Input Validation**:
- Max 500 characters
- Empty message rejection
- Whitespace normalization
- Blocked words filtering

**Output Safety**:
- Auto health disclaimers for medical content
- Trigger words: take, dosage, mg, treatment, diagnos, symptom
- Disclaimer: "This is for informational purposes only..."

**Session Management**:
- Format: alphanumeric + hyphens + underscores (max 64 chars)
- Generator: `session-{timestamp}-{random}`

## Data Flow Examples

### Example 1: Bikol Health Query

```
Input: "May ubo kami tabi"

1. BikolEnhancer.detectLanguage()
   → Scores: bikol=4 (ubo, tabi), tagalog=0, english=0
   → Returns: 'bikol'

2. Guardrails.validateInput()
   → Valid (under 500 chars, no blocked words)

3. N8nChatService.chat(message, sessionId, 'bikol')
   → POST to n8n webhook
   → n8n: translates → queries RAG → generates response → translates back

4. Guardrails.addHealthDisclaimer()
   → Appends warning if response mentions medication

Output: "Para sa ubo, pwede mong..." + disclaimer
```

### Example 2: English with Bikol Enhancement

```
Input: "What medicine for headache?"

1. BikolEnhancer.detectLanguage()
   → Returns: 'english'

2. N8nChatService.chat(message, sessionId, 'english')
   → Returns English response

3. BikolEnhancer.enhanceWithBikolTerms()
   → "medicine" → "medicine (bulong)"
   → "headache" → "headache (kulog nin payo)"

Output: Enhanced response with Bikol terms
```

## Integration Points

### API Routes Using This Package

| Route | Service Used | Purpose |
|-------|--------------|---------|
| `POST /api/chat` (Express) | N8nChatService + BikolEnhancer | Main chat endpoint |
| `POST /api/chat` (Next.js) | N8nChatService + Orchestrator | Advanced structured responses |
| `GET /api/chat/health` | N8nChatService.checkHealth() | Service health check |

### External Dependencies

| Service | URL | Purpose |
|---------|-----|---------|
| N8n Webhook | `N8N_WEBHOOK_URL` | RAG pipeline |
| PostgreSQL | `DATABASE_URL` | Vector storage (planned) |
| Claude API | api.anthropic.com | Direct LLM access |

## Future Enhancements

1. **Embedding Generation**: Implement `createEmbedding()` with:
   - OpenAI text-embedding-3-small
   - Supabase gte-small
   - Local transformers.js

2. **Voice Services**: Server-side implementation:
   - STT: Whisper API
   - TTS: ElevenLabs or Google Cloud TTS

3. **Conversation Memory**: Persist chat history to database for context continuity.

4. **Bikol Corpus**: Expand health term mappings from JSON knowledge base.

5. **Streaming Responses**: Add SSE support to ClaudeClient for real-time output.
