<template>
  <div>
    <div
      class="grid gap-2 panel"
      role="tablist"
      :style="{ gridTemplateColumns: stripColumns }"
    >
      <TabItem
        v-for="item in items"
        :key="item.id"
        :label="item.label"
        :icon="item.icon"
        :active="item.id === activeTab"
        @click="activeTab = item.id"
      />
    </div>
    <div class="mt-3" role="tabpanel">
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
import { computed } from 'vue';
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
</script>
