/**
 * Prefix tree for greedy longest-match tokenization of scheme keys. Keys are case-sensitive.
 *
 * @internal
 */
export interface TrieNode<T> {
  readonly children: Map<string, TrieNode<T>>;
  value: T | undefined;
}

function createNode<T>(): TrieNode<T> {
  return { children: new Map(), value: undefined };
}

/**
 * Builds a trie from `[key, value]` pairs. A later duplicate key replaces an earlier one.
 *
 * @throws {RangeError} For an empty key.
 */
export function buildTrie<T>(entries: Iterable<readonly [string, T]>): TrieNode<T> {
  const root = createNode<T>();
  for (const [key, value] of entries) {
    if (key === "") throw new RangeError("Scheme keys must not be empty");
    let node = root;
    for (const char of key) {
      let child = node.children.get(char);
      if (child === undefined) {
        child = createNode<T>();
        node.children.set(char, child);
      }
      node = child;
    }
    node.value = value;
  }
  return root;
}

/** Longest key in the trie that starts at `input[start]`, or `undefined` when none matches. */
export function longestMatch<T>(
  root: TrieNode<T>,
  input: string,
  start: number,
): { readonly value: T; readonly length: number } | undefined {
  let node: TrieNode<T> | undefined = root;
  let best: { value: T; length: number } | undefined;
  for (let i = start; i < input.length; i++) {
    node = node.children.get(input.charAt(i));
    if (node === undefined) break;
    if (node.value !== undefined) best = { value: node.value, length: i - start + 1 };
  }
  return best;
}
