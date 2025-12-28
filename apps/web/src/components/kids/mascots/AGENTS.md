# Mascot Components - Agent Guidelines

## Directory Structure

```
mascots/
├── GabbyMascot.tsx      # Carabao nurse (~6.8KB)
├── TalaMascot.tsx       # Star fairy (~7.5KB)
├── BantayMascot.tsx     # Owl doctor (~9.1KB)
├── MascotBase.tsx       # Shared wrapper
├── MascotSelector.tsx   # Selection UI for setup
└── index.ts             # Public exports
```

## SVG Animation Pattern

Each mascot uses CSS transforms and transitions based on `state` prop:

```tsx
const getAnimationClass = (state: MascotState) => {
  switch (state) {
    case 'waving': return 'animate-wave';
    case 'thinking': return 'animate-pulse';
    // ...
  }
};
```

## Size Classes (via MascotBase)

| Size | Classes |
|------|---------|
| sm | `w-12 h-12` |
| md | `w-20 h-20` |
| lg | `w-32 h-32` |
| xl | `w-48 h-48` |

## Adding New Mascots

1. Create `NewMascot.tsx` with SVG paths
2. Implement all 6 MascotState animations
3. Add to `mascotComponents` map in `KidsChat.tsx`
4. Export from `index.ts`
5. Add personality in `gabay-kids.ts` prompts

## State Triggers

| State | Triggered By |
|-------|--------------|
| waving | Initial greeting, mode enable |
| thinking | User message sent, waiting for API |
| happy | Response received successfully |
| speaking | TTS audio playing |
| concerned | Error or escalation |
