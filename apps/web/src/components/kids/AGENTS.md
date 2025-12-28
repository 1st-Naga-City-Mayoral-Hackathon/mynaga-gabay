# Kids Chat Components - Agent Guidelines

## Directory Structure

```
kids/
├── KidsChat.tsx              # Main chat wrapper
├── KidsChatInput.tsx         # Input controls (791 lines)
├── KidsChatMessages.tsx      # Message display
├── EscalationBanner.tsx      # Safety alerts
├── index.ts                  # Public exports
├── mascots/                  # Mascot SVG components
└── symptoms/                 # Symptom selection UI
```

## Component Responsibilities

| Component | Purpose |
|-----------|---------|
| `KidsChat` | Orchestrates chat flow, manages messages, handles API calls |
| `KidsChatInput` | Voice recognition, quick buttons, text input, image upload |
| `KidsChatMessages` | Renders age-appropriate message bubbles with mascot avatars |
| `EscalationBanner` | Displays safety alerts with emergency numbers |

## State Flow

1. `ChildModeContext` provides mascot, ageGroup, settings
2. `KidsChat` manages messages[], isLoading, escalationLevel
3. `KidsChatInput` handles voiceMode state and input capture
4. API response may include `escalation.level` triggering banner

## Styling

- Uses `kids-*` Tailwind tokens (kids-primary, kids-background, etc.)
- Button sizes adapt to ageGroup via `getButtonSize()`
- Font sizes adapt via `getFontSizeClass()`

## Testing Considerations

- Voice mode requires microphone permissions
- Test all 3 languages (en, fil, bcl)
- Test all 3 age groups for UI sizing
- Verify escalation triggers show correct banner levels
