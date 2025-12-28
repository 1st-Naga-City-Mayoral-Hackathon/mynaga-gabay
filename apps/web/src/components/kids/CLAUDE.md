# Kids Chat Components

Child-friendly health communication interface for Gabay Kids mode, designed for children ages 2-12.

## Key Components

- **KidsChat.tsx** - Main chat wrapper with mascot display and message handling
- **KidsChatInput.tsx** - Multi-modal input (buttons, voice, text, image)
- **KidsChatMessages.tsx** - Age-adaptive message bubbles with mascot avatars
- **EscalationBanner.tsx** - Safety alerts for guardian notification

## Critical Guidelines

1. **Safety First**: Never bypass escalation logic; guardian involvement is mandatory for health decisions
2. **Age Adaptation**: UI sizing, font, and vocabulary must adapt to `ageGroup` (toddler, young_child, preteen)
3. **Multi-language**: Support en, fil, bcl - use `tk()` for child-specific translations
4. **Voice Mode**: STT/TTS must handle Web Speech API fallback gracefully

## API Integration

- POST `/api/chat` with `childMode` context object
- POST `/api/tts` for text-to-speech
- POST `/api/stt` for Bikol speech recognition

## Context Dependencies

- `ChildModeContext` - Mode state, mascot, age-adaptive config
- `LanguageContext` - Current language selection
