<template>
  <div
    ref="root"
    class="slider relative flex h-7 touch-none items-center transition-opacity duration-300 outline-none select-none"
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
    <div ref="track" class="track relative h-2 w-full">
      <div
        class="groove absolute inset-y-0 rounded-full shadow-in-xs dark:shadow-in-xs-dark"
        :style="{
          left: `-${GROOVE_OVERHANG_PX}px`,
          right: `-${GROOVE_OVERHANG_PX}px`,
        }"
      ></div>
      <div
        class="fill absolute inset-y-0 rounded-full"
        :style="{
          left: `-${GROOVE_OVERHANG_PX}px`,
          width: `calc(${percent}% + ${GROOVE_OVERHANG_PX}px)`,
        }"
      ></div>
      <div
        v-for="tick in ticks"
        :key="tick"
        class="tick absolute top-1/2 h-4 w-0.5 rounded-full bg-primary-400 dark:bg-primary-500"
        :style="{ left: `${tick}%` }"
      ></div>
      <div
        class="thumb absolute top-1/2 h-6 w-4 rounded-md border border-primary-400 shadow-out-sm dark:border-primary-500 dark:shadow-out-sm-dark"
        :style="{ left: `${percent}%` }"
      ></div>
    </div>
  </div>
</template>

<script lang="ts">
// Horizontal padding on both sides of the track. Parents aligning content to
// stops use the same padding so `left = i / (stops - 1) * 100%` matches.
export const SLIDER_INSET_PX = 12;
// How far the groove and fill extend past the first and last stop.
const GROOVE_OVERHANG_PX = 6;
</script>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';

const PERCENT = 100;
const COARSE_STEP_DIVISOR = 100;
const FINE_STEP_DIVISOR = 1000;
const DECIMAL_DIGITS_PATTERN = /\.(\d+)$/;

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
const percent = computed(() =>
  range.value > 0
    ? clamp((value.value - props.from) / range.value) * PERCENT
    : 0,
);

const ticks = computed(() => {
  if (!props.tickSize || range.value <= 0) return [];
  const count = Math.round(range.value / props.tickSize);
  if (count < 1) return [];
  return Array.from({ length: count + 1 }, (_, i) => (i / count) * PERCENT);
});

// Rounding to the finest decimal place of `from` and `tickSize` removes float
// drift such as 3 * 0.1 = 0.30000000000000004.
const snapPrecision = computed(() =>
  Math.max(decimalPlaces(props.from), decimalPlaces(props.tickSize ?? 0)),
);

const active = ref(false);

function decimalPlaces(n: number): number {
  return DECIMAL_DIGITS_PATTERN.exec(n.toString())?.[1]?.length ?? 0;
}

function clamp(normalized: number) {
  return Math.min(1, Math.max(0, normalized));
}

function set(raw: number) {
  let next = Math.min(props.to, Math.max(props.from, raw));
  if (props.tickSize) {
    next =
      props.from +
      Math.round((next - props.from) / props.tickSize) * props.tickSize;
    next = Number(next.toFixed(snapPrecision.value));
    next = Math.min(props.to, Math.max(props.from, next));
  }
  value.value = next;
}

function setFromPointer(e: PointerEvent) {
  if (!track.value) return;
  const rect = track.value.getBoundingClientRect();
  if (rect.width === 0 || range.value <= 0) return;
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
  if (props.disabled || e.altKey || e.ctrlKey || e.metaKey) return;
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

.groove {
  background: var(--color-primary-300);
}

.fill {
  background: linear-gradient(
    90deg,
    var(--color-accent-400),
    var(--color-accent-600)
  );
}

.tick {
  transform: translate(-50%, -50%);
}

.thumb {
  background: linear-gradient(
    var(--color-primary-100),
    var(--color-primary-200) 60%,
    var(--color-primary-300)
  );
  transform: translate(-50%, -50%);
  transition-property: box-shadow, transform;
  transition-duration: 0.2s;
}

.thumb::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2px;
  height: 12px;
  background: var(--color-accent-500);
  border-radius: 1px;
  box-shadow: 0 0 6px var(--color-accent-500);
  transform: translate(-50%, -50%);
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

@variant dark {
  .groove {
    background: var(--color-primary-900);
  }

  .fill {
    background: linear-gradient(
      90deg,
      var(--color-accent-600),
      var(--color-accent-400)
    );
  }

  .thumb {
    background: linear-gradient(
      var(--color-primary-500),
      var(--color-primary-700) 60%,
      var(--color-primary-800)
    );
  }

  .thumb::after {
    background: var(--color-accent-400);
    box-shadow: 0 0 6px var(--color-accent-400);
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
