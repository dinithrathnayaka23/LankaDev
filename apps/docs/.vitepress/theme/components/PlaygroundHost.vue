<script setup lang="ts">
// Mounts the React playground in the browser only: nothing of it runs during the static build.
import { onBeforeUnmount, onMounted, ref } from "vue";

const host = ref<HTMLElement | null>(null);
const failed = ref(false);
let unmount: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  try {
    const { mountPlayground } = await import("../playground/mount");
    if (!disposed && host.value) unmount = mountPlayground(host.value);
  } catch (error) {
    failed.value = true;
    console.error(error);
  }
});

onBeforeUnmount(() => {
  disposed = true;
  unmount?.();
});
</script>

<template>
  <p v-if="failed" class="warning">The playground could not load. Reload the page to try again.</p>
  <div ref="host" class="lanka-playground" data-testid="playground" />
</template>

<style scoped>
.lanka-playground :deep(section) {
  margin-block: 1.5rem;
}

.lanka-playground :deep(label) {
  display: block;
  margin-top: 0.75rem;
  font-weight: 600;
}

.lanka-playground :deep(textarea),
.lanka-playground :deep(input),
.lanka-playground :deep(select) {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 16px; /* 16px or more: iOS Safari does not zoom on focus */
}

.lanka-playground :deep(textarea:focus),
.lanka-playground :deep(input:focus),
.lanka-playground :deep(select:focus) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.lanka-playground :deep(.hint) {
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.lanka-playground :deep(dl > div) {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  padding-block: 0.25rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.lanka-playground :deep(dt) {
  min-width: 12rem;
  font-weight: 600;
}

.lanka-playground :deep(dd) {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
