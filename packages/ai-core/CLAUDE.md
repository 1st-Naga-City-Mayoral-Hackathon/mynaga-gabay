# Claude Instructions for @mynaga/ai-core

This package contains the core AI logic for MyNaga Gabay health assistant.

## Package Structure

```
src/
├── index.ts              # Main exports
├── claude/client.ts      # Claude API wrapper
├── n8n/chat-service.ts   # N8n RAG pipeline (recommended)
├── rag/
│   ├── service.ts        # Direct PostgreSQL RAG (legacy)
│   └── embeddings.ts     # Embedding generation (placeholder)
├── bikol/enhancer.ts     # Language detection & Bikol terms
├── guardrails/validator.ts # Input/output safety
├── prompts/gabay.ts      # System prompts
└── voice/service.ts      # Voice processing (placeholder)
```

## Key Concepts

### Dual Chat Strategy
- **N8n Chat Service** (Recommended): Proxies to external n8n webhook for RAG
- **Claude Client + RAG Service** (Legacy): Direct Claude API with pgvector search

Always prefer `createN8nChatService()` over direct `ClaudeClient` in production.

### Language Support
- **Bikol** (bcl): Primary target language for Naga City residents
- **Filipino/Tagalog**: Secondary, LLM responds directly
- **English**: Fallback, may be enhanced with Bikol terms

The `BikolEnhancer` handles detection and term mapping.

## When Modifying Code

### Adding New Health Terms (Bikol)
Edit `src/bikol/enhancer.ts` and add to `HEALTH_TERM_MAPPINGS`:
```typescript
['english_term', 'bikol_translation']
```

### Modifying System Prompt
Edit `src/prompts/gabay.ts`. Keep the prompt:
- Warm and approachable
- Safety-focused (always recommend professionals)
- Context-aware (Naga City resources)

### Adding Guardrails
Edit `src/guardrails/validator.ts`:
- `BLOCKED_WORDS` - Terms to reject
- `addHealthDisclaimer()` - Trigger words for disclaimers

### Extending N8n Integration
Edit `src/n8n/chat-service.ts`:
- Respect 60-second timeout
- Handle graceful fallbacks
- Return proper `N8nChatResponse` shape

## Environment Variables

```env
CLAUDE_API_KEY        # For direct Claude client
N8N_WEBHOOK_URL       # Required for n8n chat service
N8N_TIMEOUT           # Optional, default 60000ms
DATABASE_URL          # For RAG service (pgvector)
```

## Build Commands

```bash
npm run build      # Build with tsup (cjs + esm + dts)
npm run dev        # Watch mode
npm run typecheck  # Type checking only
npm run lint       # ESLint
```

## Important Notes

1. **Embeddings Not Implemented**: `createEmbedding()` returns placeholder vectors. Implement with OpenAI/Supabase embeddings when needed.

2. **Voice Service Placeholder**: Server-side STT/TTS not implemented. Frontend uses Web Speech API.

3. **Safety First**: Never bypass guardrails. Health disclaimers are mandatory for medical content.

4. **Type Exports**: This package exports types for consumers. Ensure all public interfaces are exported from `index.ts`.

## Testing Locally

```typescript
import { createN8nChatService, createBikolEnhancer } from '@mynaga/ai-core';

const chatService = createN8nChatService();
const enhancer = createBikolEnhancer();

const lang = enhancer.detectLanguage('May ubo ako');
const response = await chatService.chat('May ubo ako', 'session-123', lang);
```
