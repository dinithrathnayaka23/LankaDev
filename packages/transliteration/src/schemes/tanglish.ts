import { createEngine } from "../transliterate.js";
import type { SchemeDefinition } from "../types.js";
import data from "./tanglish-v1.json";

/** Tanglish v1 engine (docs/transliteration/tanglish-v1.md). @internal */
export const tanglishEngine = /* @__PURE__ */ createEngine(data as unknown as SchemeDefinition);
