# Mascot Components

Animated SVG mascot characters for Gabay Kids mode.

## Characters

| Mascot | File | Character |
|--------|------|-----------|
| Gabby | `GabbyMascot.tsx` | Carabao (water buffalo) nurse |
| Tala | `TalaMascot.tsx` | Star fairy |
| Bantay | `BantayMascot.tsx` | Wise owl doctor |

## Animation States (MascotState)

- `idle` - Default resting position
- `waving` - Greeting animation on chat load
- `thinking` - Processing user input
- `happy` - After successful response
- `speaking` - During TTS playback
- `concerned` - On error or concerning symptoms

## Props Interface

```typescript
interface MascotProps {
  state: MascotState;
  size: 'sm' | 'md' | 'lg' | 'xl';
}
```

## Supporting Files

- **MascotBase.tsx** - Shared wrapper with size classes
- **MascotSelector.tsx** - UI for choosing mascot during setup

## Usage

```tsx
import { GabbyMascot } from './mascots';
<GabbyMascot state="waving" size="md" />
```
