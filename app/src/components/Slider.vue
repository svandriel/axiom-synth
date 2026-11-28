<template>
  <div
    ref="root"
    class="slider relative flex h-8 touch-none items-center transition-opacity duration-300 outline-none select-none"
    :class="{
      'opacity-50': props.disabled,
      'cursor-ew-resize': !props.disabled,
      'cursor-not-allowed': props.disabled,
      active,
    }"
    :style="{ paddingInline: `${SLIDER_INSET_PX}px` }"
    role="slider"
    tabindex="0"
    :aria-label="label"
    :aria-valuemin="from"
    :aria-valuemax="to"
    :aria-valuenow="value"
    :aria-valuetext="format(value)"
    :aria-disabled="props.disabled"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="release"
    @pointercancel="release"
    @lostpointercapture="release"
    @dblclick="resetToDefault"
    @keydown="onKeyDown"
  >
    <div
      ref="track"
      class="track relative h-2 w-full rounded-full shadow-in-xs dark:shadow-in-xs-dark"
    >
      <div
        class="fill absolute inset-y-0 left-0 rounded-full"
        :style="{ width: `${percent}%` }"
      ></div>
      <div
        v-for="tick in ticks"
        :key="tick"
        class="tick absolute top-full mt-1 h-1 w-px bg-primary-400 dark:bg-primary-500"
        :style="{ left: `${tick}%` }"
      ></div>
      <div
        class="thumb absolute top-1/2 h-4 w-4 rounded-full shadow-out-sm dark:shadow-out-sm-dark"
        :style="{ left: `${percent}%` }"
      ></div>
    </div>
  </div>
</template>

<script lang="ts">
// Horizontal padding on both sides of the track. Parents aligning content to
// stops use the same padding so `left = i / (stops - 1) * 100%` matches.
export const SLIDER_INSET_PX = 12;
</script>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';

const PERCENT = 100;
const COARSE_STEP_DIVISOR = 100;
const FINE_STEP_DIVISOR = 1000;

const root = useTemplateRef<HTMLDivElement>('root');
const track = useTemplateRef<HTMLDivElement>('track');
const props = withDefaults(
  defineProps<{
    label: string;
    from?: number;
    to?: number;
    default?: number;
    tickSize?: number;
    format?: (value: number) => string;
    disabled?: boolean;
  }>(),
  {
    from: 0,
    to: 1,
    default: 0,
    format: (value: number) => `${value}`,
    disabled: false,
  },
);
const value = defineModel<number>({ required: true });

const range = computed(() => props.to - props.from);

// Range: 0..100
const percent = computed(
  () => clamp((value.value - props.from) / range.value) * PERCENT,
);

const ticks = computed(() => {
  if (!props.tickSize) return [];
  const count = Math.round(range.value / props.tickSize);
  return Array.from({ length: count + 1 }, (_, i) => (i / count) * PERCENT);
});

const active = ref(false);

function clamp(normalized: number) {
  return Math.min(1, Math.max(0, normalized));
}

function set(raw: number) {
  let next = Math.min(props.to, Math.max(props.from, raw));
  if (props.tickSize) {
    next =
      props.from +
      Math.round((next - props.from) / props.tickSize) * props.tickSize;
    next = Math.min(props.to, Math.max(props.from, next));
  }
  value.value = next;
}

function setFromPointer(e: PointerEvent) {
  if (!track.value) return;
  const rect = track.value.getBoundingClientRect();
  if (rect.width === 0) return;
  set(props.from + clamp((e.clientX - rect.left) / rect.width) * range.value);
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled || !root.value) return;
  active.value = true;
  root.value.setPointerCapture(e.pointerId);
  setFromPointer(e);
}

function onPointerMove(e: PointerEvent) {
  if (props.disabled || !active.value) return;
  setFromPointer(e);
}

function release() {
  active.value = false;
}

function resetToDefault() {
  if (props.disabled) return;
  set(props.default);
}

function onKeyDown(e: KeyboardEvent) {
  if (props.disabled) return;
  const step =
    props.tickSize ??
    range.value / (e.shiftKey ? FINE_STEP_DIVISOR : COARSE_STEP_DIVISOR);
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      set(value.value + step);
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      set(value.value - step);
      break;
    case 'Home':
      set(props.from);
      break;
    case 'End':
      set(props.to);
      break;
    default:
      return;
  }
  e.preventDefault();
}
</script>

<style scoped>
@reference 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));

.fill {
  background: linear-gradient(
    90deg,
    var(--color-accent-300),
    var(--color-accent-500)
  );
  opacity: 0.9;
}

.thumb {
  background: linear-gradient(
    145deg,
    var(--color-primary-200),
    var(--color-primary-300)
  );
  transform: translate(-50%, -50%);
  transition-property: box-shadow, transform;
  transition-duration: 0.2s;
}

.slider:focus-visible .thumb {
  box-shadow:
    var(--shadow-out-sm),
    0 0 0 3px var(--color-accent-500);
}

.slider.active .thumb {
  box-shadow: var(--shadow-in-sm);
  transform: translate(-50%, -50%) scale(0.97);
}

.tick {
  transform: translateX(-50%);
}

@variant dark {
  .thumb {
    background: linear-gradient(
      145deg,
      var(--color-primary-300),
      var(--color-primary-700),
      var(--color-primary-800)
    );
  }

  .slider:focus-visible .thumb {
    box-shadow:
      var(--shadow-out-sm-dark),
      0 0 0 3px var(--color-accent-500);
  }

  .slider.active .thumb {
    box-shadow: var(--shadow-in-sm-dark);
  }
}
</style>
