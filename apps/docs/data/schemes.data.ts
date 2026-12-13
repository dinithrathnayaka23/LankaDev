import { getSchemeTable } from "@lankadev/transliteration";
import { defineLoader } from "vitepress";

export interface SchemeRow {
  input: string;
  output: string;
  kind: string;
}

export interface SchemeData {
  singlish: SchemeRow[];
  tanglish: SchemeRow[];
}

declare const data: SchemeData;
export { data };

/** Reads both scheme tables from the built package at build time. */
export default defineLoader({
  load(): SchemeData {
    const rows = (scheme: "singlish-v1" | "tanglish-v1") =>
      getSchemeTable(scheme).map(({ input, output, kind }) => ({ input, output, kind }));
    return { singlish: rows("singlish-v1"), tanglish: rows("tanglish-v1") };
  },
});
