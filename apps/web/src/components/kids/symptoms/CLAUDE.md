# Symptoms Components

Child-friendly symptom selection UI for Gabay Kids mode.

## Components

- **EmojiPainScale.tsx** - Visual pain scale using emojis (😊 to 😢)

## Pain Scale Levels

| Level | Emoji | Translation Key |
|-------|-------|-----------------|
| 0 | 😊 | kids.pain.none |
| 1 | 🙂 | kids.pain.little |
| 2 | 😐 | kids.pain.some |
| 3 | 😣 | kids.pain.lot |
| 4 | 😢 | kids.pain.worst |

## Design Principles

- Large touch targets for young children
- Visual feedback (animations) on selection
- No scary imagery or alarming colors
- Age-adaptive sizing based on ageGroup

## Multi-language Labels

Uses `tk()` function from ChildModeContext for translations:
- English: "No hurt at all", "Hurts a little bit", etc.
- Filipino: "Walang sakit", "Konting sakit", etc.
- Bikol: "Mayong kulog", "Dikit na kulog", etc.
