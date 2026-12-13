<script setup lang="ts">
// Renders one scheme's mapping table, grouped by kind. Rows come from getSchemeTable at build time.
import { computed } from "vue";

interface Row {
  input: string;
  output: string;
  kind: string;
}

const props = defineProps<{ rows: Row[]; lang: string }>();

const KIND_LABELS: Record<string, string> = {
  vowel: "Vowels (start of a word)",
  "vowel-sign": "Vowel signs (after a consonant)",
  consonant: "Consonants",
  "consonant-initial": "Consonants (start of a word)",
  cluster: "Clusters",
  special: "Special",
};

const groups = computed(() => {
  const byKind = new Map<string, Row[]>();
  for (const row of props.rows) byKind.set(row.kind, [...(byKind.get(row.kind) ?? []), row]);
  return [...byKind].map(([kind, rows]) => ({ kind, label: KIND_LABELS[kind] ?? kind, rows }));
});

/** Shows invisible joiners and signs that need a carrier. */
function visible(output: string): string {
  return output.replaceAll("‍", "‹ZWJ›");
}
</script>

<template>
  <div v-for="group in groups" :key="group.kind">
    <h4>{{ group.label }} ({{ group.rows.length }})</h4>
    <table>
      <thead>
        <tr>
          <th>Type</th>
          <th>Output</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in group.rows" :key="row.input">
          <td>
            <code>{{ row.input }}</code>
          </td>
          <td :lang="lang" class="scheme-output">{{ visible(row.output) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.scheme-output {
  font-size: 1.25em;
}
</style>
