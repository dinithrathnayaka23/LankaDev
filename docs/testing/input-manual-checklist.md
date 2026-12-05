# Transliteration input: manual test checklist

The M7 exit gate. Automated tests run in jsdom, which has no real caret, keyboard or IME. Run this
list by hand in each browser before a release.

## Setup

- Use a page with `<TransliterationInput scheme="singlish-v1">`, one with `scheme="tanglish-v1"`
  and one with `as="textarea"`. The M9 example app will have these. Until then, any React page
  works.
- Record the browser, OS, keyboard and app version for each run.

## Browsers

| Browser        | Platform        | Keyboard                  | Result | Tester / date |
| -------------- | --------------- | ------------------------- | ------ | ------------- |
| Chrome         | Windows / macOS | Physical, US layout       |        |               |
| Firefox        | Windows / macOS | Physical, US layout       |        |               |
| Safari         | macOS           | Physical, US layout       |        |               |
| Android Chrome | Android         | Gboard (English)          |        |               |
| Android Chrome | Android         | Gboard (Sinhala or Tamil) |        |               |
| iOS Safari     | iOS             | Apple keyboard (English)  |        |               |

## Steps

Mark each step pass or fail. "No caret jump" means the caret never moves on its own: it stays
right after the word you are typing.

### Typing (singlish-v1)

1. Type `amma`. The field shows `අම්ම`, with the caret at the end after every key.
2. Type a space and `thaththa`. The field shows `අම්ම තත්ත`.
3. Click between `අම්ම` and the space, then type `la`. The text shows `අම්මල තත්ත`, with the caret
   after `ල`. No caret jump.
4. Select `තත්ත` and type `ape`. The selection becomes `අපෙ`.
5. Type `kaa`, then press Backspace. The field shows `ක`. Press Backspace again: `ක` is removed.
6. Type `amma`, then press Escape. The word turns back into `amma`.
7. Type `ka`, press Left then Right, then type `a`. The field shows `කඅ`: the arrow keys ended the
   word.
8. Type `ka`, Tab away and back, then type `a`. The field shows `කඅ`.

### Typing (tanglish-v1)

9. Type `vaNakkam`. The field shows `வணக்கம்`.
10. Type `naan`. The field shows `நான்` (ந at word start).

### Textarea

11. In the textarea, type `ka`, press Enter, then type `ma`. The text shows `ක`, then `ම` on a new
    line.

### Paste

12. Paste `amma`. The default `pasteMode="raw"` inserts `amma`.
13. With `pasteMode="transliterate"`, paste ``mama `OK` hari``. The field shows `මම OK හරි`.

### Native keyboards and IMEs

14. Switch to a Sinhala or Tamil system keyboard and type a few words. The text is exactly what the
    keyboard produces, with no conversion and no caret jump.
15. On Android with Gboard in English, type `amma`. Note what happens: Gboard sends Latin words as
    composition, which the component passes through (a known limit).
16. On iOS, type `amma` with the English keyboard. The field shows `අම්ම`. Autocorrect does not
    change the word.

### Toggle and disabled

17. With `toggleKey="Ctrl+Space"`, press Ctrl+Space, then type `ka`. The field shows `ka`. Press
    Ctrl+Space again and type `ka`. The field now ends with `ක`.
18. With `enabled={false}`, type `amma`. The field shows `amma`.

### Accessibility

19. A screen reader reads the field's label. The field has `lang="si"` or `lang="ta"`.

## Reporting

File a bug for any failed step. Include the browser row, the step number, what you typed and what
the field showed.
