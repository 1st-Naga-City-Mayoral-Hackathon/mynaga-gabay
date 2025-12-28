# Symptoms Components - Agent Guidelines

## Directory Structure

```
symptoms/
├── EmojiPainScale.tsx   # Visual pain scale selector
└── (future components)
```

## EmojiPainScale Props

```typescript
interface EmojiPainScaleProps {
  value?: number;           // 0-4 scale
  onChange: (level: number) => void;
  disabled?: boolean;
}
```

## Styling Pattern

- Uses `kids-*` Tailwind tokens
- Button sizing adapts to ageGroup from context
- Selected state uses `ring-4 ring-kids-primary`
- Hover uses `scale-110` transform

## Extension Points

Future symptom components may include:
- Body part selector (tap-to-select anatomy)
- Duration picker (visual timeline)
- Symptom emoji grid

## Context Usage

```tsx
import { useChildMode } from '@/contexts/ChildModeContext';
const { ageGroup, tk } = useChildMode();
```

## Testing

- Verify touch targets meet minimum 44x44px
- Test all 5 pain levels trigger onChange
- Confirm translations display correctly for all 3 languages
