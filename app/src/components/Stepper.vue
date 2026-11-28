<template>
  <div
    class="flex items-center gap-1.5 text-2xs transition-opacity duration-300"
    :class="{ 'opacity-50': props.disabled, 'flex-col': !inlineLabel }"
  >
    <div
      class="tracking-wide text-primary-500 uppercase dark:text-primary-400"
      :class="inlineLabel ? 'w-8' : 'w-20 text-center'"
    >
      {{ label }}
    </div>
    <div
      class="flex items-center gap-1 rounded-md px-1 py-1 shadow-in-xs dark:shadow-in-xs-dark"
    >
      <button
        type="button"
        :aria-label="`Decrease ${label}`"
        :disabled="props.disabled || value <= from"
        class="cursor-pointer rounded-md px-1.5 py-1 font-mono text-xs text-primary-500 transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 active:translate-y-0.5 disabled:cursor-not-allowed disabled:text-primary-300 dark:text-primary-300 dark:disabled:text-primary-600"
        @click="decrement"
      >
        −
      </button>
      <span
        class="text-center font-mono text-xs text-primary-600 select-none dark:text-primary-200"
        :style="{ minWidth: `${valueWidthCh}ch` }"
        @dblclick.stop="resetToDefault"
      >
        {{ format(value) }}
      </span>
      <button
        type="button"
        :aria-label="`Increase ${label}`"
        :disabled="props.disabled || value >= to"
        class="cursor-pointer rounded-md px-1.5 py-1 font-mono text-xs text-primary-500 transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 active:translate-y-0.5 disabled:cursor-not-allowed disabled:text-primary-300 dark:text-primary-300 dark:disabled:text-primary-600"
        @click="increment"
      >
        +
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const DEFAULT_VALUE_WIDTH_CH = 12;

const props = withDefaults(
  defineProps<{
    label: string;
    from: number;
    to: number;
    default?: number;
    format?: (value: number) => string;
    disabled?: boolean;
    inlineLabel?: boolean;
    valueWidthCh?: number;
  }>(),
  {
    format: (value: number) => `${value}`,
    disabled: false,
    inlineLabel: false,
    valueWidthCh: DEFAULT_VALUE_WIDTH_CH,
  },
);

const value = defineModel<number>({ required: true });
const stepAmount = 1;

function decrement() {
  if (props.disabled) return;
  value.value = clamp(value.value - stepAmount);
}

function increment() {
  if (props.disabled) return;
  value.value = clamp(value.value + stepAmount);
}

function clamp(nextValue: number) {
  return Math.min(props.to, Math.max(props.from, nextValue));
}

function resetToDefault() {
  if (props.disabled) return;
  value.value = clamp(props.default ?? props.from);
}
</script>
