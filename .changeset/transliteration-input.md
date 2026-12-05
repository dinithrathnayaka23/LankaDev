---
"@lankadev/react": minor
---

Add `TransliterationInput` (controlled `<input>`/`<textarea>`) and the `useTransliteration` hook: word-scoped Singlish/Tanglish conversion as you type, with the caret kept in place, Backspace and Escape inside the word, `pasteMode`, `enabled` and an optional `toggleKey`. Native keyboards and IME composition pass through. Each scheme loads with a dynamic `import()`; `preloadTransliteration` loads one ahead of time.
