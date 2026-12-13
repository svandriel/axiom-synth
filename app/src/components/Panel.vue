<template>
  <div
    class="panel"
    :class="{ 'flex flex-col': hasFixedHeight }"
    :style="heightStyle"
  >
    <div
      v-if="label || $slots['top-right']"
      class="flex shrink-0 flex-row items-center justify-between"
    >
      <div class="text-sm tracking-wide uppercase">
        {{ label }}
      </div>
      <slot name="top-right" />
    </div>
    <div
      :class="{
        'mt-3': label || $slots['top-right'],
        'min-h-0 flex-1 overflow-y-auto': hasFixedHeight,
      }"
    >
      <slot />
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { isValidHeightUnits, panelHeightRem } from '../utils/panel';

const props = defineProps({
  label: {
    type: String,
  },
  heightUnits: {
    type: Number,
    validator: isValidHeightUnits,
  },
});

const hasFixedHeight = computed(
  () =>
    props.heightUnits !== undefined && isValidHeightUnits(props.heightUnits),
);

const heightStyle = computed(() => {
  if (
    props.heightUnits === undefined ||
    !isValidHeightUnits(props.heightUnits)
  ) {
    return undefined;
  }
  return { height: `${panelHeightRem(props.heightUnits)}rem` };
});
</script>
