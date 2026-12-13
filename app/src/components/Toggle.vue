<template>
  <div
    class="gap-1 rounded-md px-1 py-1 shadow-in-xs dark:shadow-in-xs-dark"
    :class="{
      'inline-flex': !hasColumns,
      'w-max flex-col': props.vertical,
      grid: hasColumns,
    }"
    :style="gridStyle"
  >
    <div v-for="value in props.values" :key="value.id">
      <button
        @click="onClicked(value.id)"
        :disabled="props.disabled"
        :aria-pressed="isPressed(value.id)"
        class="inline-flex rounded-md px-1.5 py-1.5 font-mono text-2xs tracking-widest uppercase"
        :class="{
          'w-full justify-center': hasColumns,
          'cursor-pointer': !props.disabled,
          'cursor-not-allowed opacity-50': props.disabled,
          'text-primary-400 dark:text-primary-400': !isPressed(value.id),
          'text-accent-600 dark:text-accent-300': isPressed(value.id),
        }"
      >
        {{ value.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    values: { id: string; label: string }[];
    vertical?: boolean;
    disabled?: boolean;
    columns?: number;
  }>(),
  {
    vertical: false,
    disabled: false,
  },
);

const hasColumns = computed(() => props.columns !== undefined);
const gridStyle = computed(() => {
  if (props.columns === undefined) {
    return undefined;
  }
  return {
    gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))`,
  };
});

const model = defineModel<string>();

function isPressed(id: string) {
  return model.value === id;
}

function onClicked(id: string) {
  model.value = id;
}
</script>

<style lang="css" scoped>
button {
  transition:
    transform 0.06s,
    box-shadow 0.06s,
    color 0.2s,
    background-color 0.2s;
}
button:active {
  transform: translateY(2px);
}
button[aria-pressed='true'] {
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.5);
  transform: none;
}
</style>
