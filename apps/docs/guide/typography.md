# Typography

Sinhala and Tamil need fonts that have their glyphs, and Sinhala needs more line height than Latin
text: its vowel signs reach far above and below the line. `@lankadev/react/styles.css` sets both
for any element whose language is Sinhala or Tamil.

## Use the presets

```ts
import "@lankadev/react/styles.css";
```

The file contains only CSS variables and two `:lang()` rules:

```css
:root {
  --lanka-font-sinhala:
    "Noto Sans Sinhala", "Iskoola Pota", "Nirmala UI", "Sinhala Sangam MN", sans-serif;
  --lanka-font-tamil: "Noto Sans Tamil", "Latha", "Nirmala UI", "Tamil Sangam MN", sans-serif;
  --lanka-line-height-sinhala: 1.7;
  --lanka-line-height-tamil: 1.6;
}

:lang(si) {
  font-family: var(--lanka-font-sinhala);
  line-height: var(--lanka-line-height-sinhala);
}

:lang(ta) {
  font-family: var(--lanka-font-tamil);
  line-height: var(--lanka-line-height-tamil);
}
```

`:lang(si)` matches `lang="si"` and `lang="si-LK"`, and every element inside one. `LankaProvider`
sets `<html lang>` to the active locale, so switching to Sinhala or Tamil switches the whole page.
`LanguageSwitcher` marks each option with its own `lang`, so the option names use the right font
too.

## Change a value

Override a variable on `:root` or on any container:

```css
:root {
  --lanka-line-height-sinhala: 1.8;
  --lanka-font-tamil: "Mukta Malar", "Noto Sans Tamil", sans-serif;
}
```

## Fonts

LankaDev ships no fonts. The stacks try, in order:

| Font                               | Where it comes from                      | Licence                    |
| ---------------------------------- | ---------------------------------------- | -------------------------- |
| Noto Sans Sinhala, Noto Sans Tamil | You load them (see below)                | SIL Open Font License 1.1  |
| Iskoola Pota, Latha                | Windows                                  | Bundled with Windows       |
| Nirmala UI                         | Windows 10 and later (Sinhala and Tamil) | Bundled with Windows       |
| Sinhala Sangam MN, Tamil Sangam MN | macOS and iOS                            | Bundled with Apple systems |

Android and most Linux systems already use Noto for these scripts. For the same look everywhere,
load Noto yourself:

- **Next.js:** `next/font/google` downloads the fonts at build time and serves them from your app.
  See the [Next.js guide](./nextjs.md#_4-the-locale-layout).

  ```ts
  import { Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";

  const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-sinhala" });
  const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil" });
  ```

  Then point the variables at them:
  `:root { --lanka-font-sinhala: var(--font-sinhala), sans-serif; }`.

- **Vite and other bundlers:** install Fontsource and import the CSS. The packages self-host the
  files, so no request goes to a font CDN.

  ```sh
  npm install @fontsource-variable/noto-sans-sinhala @fontsource-variable/noto-sans-tamil
  ```

  ```ts
  import "@fontsource-variable/noto-sans-sinhala/wght.css";
  import "@fontsource-variable/noto-sans-tamil/wght.css";
  ```

  Fontsource names the variable fonts `"Noto Sans Sinhala Variable"` and
  `"Noto Sans Tamil Variable"`: put those names first in the variables. This site does exactly that.

The SIL Open Font License lets you use, bundle and redistribute the Noto fonts, including in
commercial products. Keep the licence file with the fonts if you redistribute them; you cannot sell
the fonts on their own.

## Line heights

The defaults were checked by rendering the sample text below with the Noto variable fonts at
16 px in Chromium, at line heights from 1.4 to 1.8:

- **Sinhala 1.7:** `ශ්‍රී`, `කෘ` and `ක්‍ෂ` carry signs above and below the base line. At 1.4 and 1.5
  the signs below one line almost touch the signs above the next; at 1.7 they keep a clear gap.
- **Tamil 1.6:** Tamil signs mostly sit beside the letter. `கீ`, `கூ` and `ஸ்ரீ` reach a little above
  and below: 1.5 is slightly tight, 1.6 is comfortable.

These are starting points, not rules. Check them with your own font and size: a font with larger
glyphs needs more room.

<div class="typography-sample">
  <p lang="si">ශ්‍රී ලංකාව ප්‍රජාතාන්ත්‍රික සමාජවාදී ජනරජය. ක්‍ෂේත්‍රය, කෘෂිකර්මය, ද්‍රව්‍ය, විද්‍යාලය.</p>
  <p lang="ta">இலங்கை சனநாயக சோசலிசக் குடியரசு. கீழ்ப்படிதல், கூட்டுறவு, தமிழ்நாடு, ஸ்ரீ.</p>
</div>

The two paragraphs above use the presets on this page. Narrow the window so they wrap and compare
the space between lines.

<style>
.typography-sample p {
  max-width: 20rem;
  padding: 0.5rem 0.75rem;
  border-left: 3px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}
</style>
