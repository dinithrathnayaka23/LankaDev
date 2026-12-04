import { describe, expect, it } from "vitest";
import { buildTrie, longestMatch } from "./trie.js";

describe("trie", () => {
  const trie = buildTrie([
    ["t", 1],
    ["th", 2],
    ["thh", 3],
    ["a", 4],
    ["T", 5],
  ]);

  it("finds the longest key at a position", () => {
    expect(longestMatch(trie, "thha", 0)).toEqual({ value: 3, length: 3 });
    expect(longestMatch(trie, "tha", 0)).toEqual({ value: 2, length: 2 });
    expect(longestMatch(trie, "ta", 0)).toEqual({ value: 1, length: 1 });
    expect(longestMatch(trie, "xa", 1)).toEqual({ value: 4, length: 1 });
  });

  it("is case-sensitive", () => {
    expect(longestMatch(trie, "Ta", 0)).toEqual({ value: 5, length: 1 });
  });

  it("returns undefined when no key starts at the position", () => {
    expect(longestMatch(trie, "x", 0)).toBeUndefined();
    expect(longestMatch(trie, "", 0)).toBeUndefined();
  });

  it("falls back to a shorter key when a longer path has no value", () => {
    const partial = buildTrie([
      ["n", "n"],
      ["ndr", "ndr"],
    ]);
    expect(longestMatch(partial, "nda", 0)).toEqual({ value: "n", length: 1 });
  });

  it("lets a later duplicate key win and rejects empty keys", () => {
    expect(
      longestMatch(
        buildTrie([
          ["a", 1],
          ["a", 2],
        ]),
        "a",
        0,
      )?.value,
    ).toBe(2);
    expect(() => buildTrie([["", 1]])).toThrow(RangeError);
  });
});
