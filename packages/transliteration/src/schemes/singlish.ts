import { createEngine } from "../transliterate.js";
import type { SchemeDefinition } from "../types.js";
import data from "./singlish-v1.json";

/** Singlish v1 engine (docs/transliteration/singlish-v1.md). @internal */
export const singlishEngine = /* @__PURE__ */ createEngine(data as unknown as SchemeDefinition);
