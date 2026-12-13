<template>
  <div>
    <div
      class="tablist sticky top-0 z-10 grid gap-2 overflow-x-auto panel bg-default dark:bg-default-dark"
      role="tablist"
      aria-label="Synth sections"
      @keydown="onKeydown"
      :style="{ gridTemplateColumns: stripColumns }"
    >
      <TabItem
        v-for="(item, index) in items"
        :key="item.id"
        :id="`tab-${item.id}`"
        :label="item.label"
        :aria-label="item.ariaLabel"
        :icon="item.icon"
        :active="item.id === activeTab"
        :aria-controls="`tabpanel-${item.id}`"
        :aria-posinset="index + 1"
        :aria-setsize="items.length"
        :tabindex="focusedTabId === item.id ? 0 : -1"
        @click="activateTab(item.id)"
      />
    </div>
    <div
      class="mt-3"
      role="tabpanel"
      :id="`tabpanel-${activeTab}`"
      :aria-labelledby="`tab-${activeTab}`"
    >
      <slot
        v-if="activeItem"
        :name="activeItem.slot ?? activeItem.id"
        :item="activeItem"
        :index="activeIndex"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { IconName } from './Icon.vue';
import TabItem from './TabItem.vue';

const activeTab = defineModel<string>({
  required: true,
});

export type TabItem = {
  id: string;
  label: string;
  icon?: IconName;
  slot?: string;
  ariaLabel?: string;
};

const props = defineProps<{ items: TabItem[] }>();

defineSlots<
  Record<string, (props: { item: TabItem; index: number }) => unknown>
>();

const activeIndex = computed(() =>
  props.items.findIndex(item => item.id === activeTab.value),
);
const activeItem = computed(() => props.items[activeIndex.value]);
const stripColumns = computed(
  () => `repeat(${props.items.length}, minmax(0, 1fr))`,
);

// Roving tabindex: only the focused tab is reachable by Tab; arrow keys move
// focus (and activation) between tabs.
const focusedTabId = ref(activeTab.value);

function activateTab(id: string) {
  activeTab.value = id;
  focusedTabId.value = id;
  document.getElementById(`tab-${id}`)?.focus({ preventScroll: true });
}

function focusItem(index: number) {
  const item = props.items[index];
  if (item) {
    activateTab(item.id);
  }
}

function moveFocus(delta: number) {
  const index = props.items.findIndex(item => item.id === focusedTabId.value);
  if (index === -1) return;
  const next = (index + delta + props.items.length) % props.items.length;
  focusItem(next);
}

function onKeydown(e: KeyboardEvent) {
  if (!props.items.length) return;
  const target = e.target;
  if (!(target instanceof HTMLElement) || !target.closest('[role="tab"]')) {
    return;
  }

  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      moveFocus(-1);
      break;
    case 'ArrowRight':
      e.preventDefault();
      moveFocus(1);
      break;
    case 'Home':
      e.preventDefault();
      focusItem(0);
      break;
    case 'End':
      e.preventDefault();
      focusItem(props.items.length - 1);
      break;
  }
}
</script>

<style scoped>
@reference 'tailwindcss';

.tablist {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.tablist::-webkit-scrollbar {
  display: none;
}
</style>
