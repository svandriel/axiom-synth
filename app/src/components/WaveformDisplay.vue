<template>
  <div
    ref="root"
    class="relative w-full overflow-hidden rounded-2xl bg-primary-600 shadow-in-sm transition-opacity dark:bg-primary-800 dark:shadow-in-sm-dark"
    :class="{ 'opacity-40': dimmed }"
    :style="{
      height: `${DISPLAY_HEIGHT_PX}px`,
      minWidth: `${DISPLAY_MIN_WIDTH_PX}px`,
    }"
  >
    <canvas ref="canvas" class="absolute inset-0 block h-full w-full" />
    <span
      class="pointer-events-none absolute top-2 left-3 font-mono text-xs tracking-wide text-primary-300 uppercase"
    >
      {{ engineLabel }}
    </span>
    <span
      class="pointer-events-none absolute top-2 right-3 font-mono text-xs tracking-wide text-accent-400 uppercase"
    >
      {{ waveformLabel }}
    </span>
    <span
      v-if="unisonVoices > 1"
      class="pointer-events-none absolute right-3 bottom-2 font-mono text-xs tracking-wide text-accent2-400 uppercase"
    >
      ┈ UNISON
    </span>
  </div>
</template>

<script setup lang="ts">
import type { WaveFormType } from '@axiom/audio-engine';
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue';
import { RENDER_DPR_CAP } from '../composables/use-canvas-render';
import { UNISON_DETUNE_MAX } from '../types';
import { waveformSample } from '../utils';

const DISPLAY_HEIGHT_PX = 120;
const DISPLAY_MIN_WIDTH_PX = 160;
const PERIOD_COUNT = 2;
const GRID_DIVISIONS = 8;
const GRID_ALPHA = 0.2;
const GRID_LINE_WIDTH_PX = 1;
const VERTICAL_MARGIN_RATIO = 0.26;
const MAIN_LINE_WIDTH_PX = 2.2;
const MAIN_GLOW_BLUR_PX = 14;
const GHOST_LINE_WIDTH_PX = 1.2;
const GHOST_ALPHA = 0.6;
const GHOST_COUNT = 2;
const GHOST_MIN_PHASE_OFFSET = 0.015;
const GHOST_MAX_PHASE_OFFSET = 0.08;
const GRID_COLOR_VAR = '--color-accent-100';
const MAIN_COLOR_VAR = '--color-accent-400';
const GHOST_COLOR_VAR = '--color-accent2-400';

const props = defineProps<{
  waveform: WaveFormType;
  unisonVoices: number;
  unisonDetune: number;
  engineLabel: string;
  waveformLabel: string;
  dimmed?: boolean;
}>();

const root = useTemplateRef<HTMLDivElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');

let resizeObserver: ResizeObserver | undefined;
let themeObserver: MutationObserver | undefined;

function ghostPhaseOffset(): number {
  const ratio = Math.min(
    1,
    Math.max(0, props.unisonDetune / UNISON_DETUNE_MAX),
  );
  return (
    GHOST_MIN_PHASE_OFFSET +
    ratio * (GHOST_MAX_PHASE_OFFSET - GHOST_MIN_PHASE_OFFSET)
  );
}

function fit(element: HTMLCanvasElement, host: HTMLElement) {
  const rect = host.getBoundingClientRect();
  const dpr = Math.min(RENDER_DPR_CAP, window.devicePixelRatio || 1);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (element.width !== width || element.height !== height) {
    element.width = width;
    element.height = height;
  }
  return { width, height, dpr };
}

function tracePath(
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
  phaseOffset: number,
): void {
  const margin = height * VERTICAL_MARGIN_RATIO;
  const amplitude = height / 2 - margin;
  g.beginPath();
  for (let x = 0; x <= width; x++) {
    const phase = (x / width) * PERIOD_COUNT + phaseOffset;
    const y = height / 2 - waveformSample(props.waveform, phase) * amplitude;
    if (x === 0) {
      g.moveTo(x, y);
    } else {
      g.lineTo(x, y);
    }
  }
  g.stroke();
}

function draw(): void {
  const element = canvas.value;
  const host = root.value;
  const g = element?.getContext('2d');
  if (!element || !host || !g) {
    return;
  }
  const { width, height, dpr } = fit(element, host);
  const styles = getComputedStyle(document.documentElement);
  const gridColor = styles.getPropertyValue(GRID_COLOR_VAR);
  const mainColor = styles.getPropertyValue(MAIN_COLOR_VAR);
  const ghostColor = styles.getPropertyValue(GHOST_COLOR_VAR);

  g.clearRect(0, 0, width, height);

  g.strokeStyle = gridColor;
  g.globalAlpha = GRID_ALPHA;
  g.lineWidth = GRID_LINE_WIDTH_PX * dpr;
  g.beginPath();
  for (let i = 1; i < GRID_DIVISIONS; i++) {
    g.moveTo((width * i) / GRID_DIVISIONS, 0);
    g.lineTo((width * i) / GRID_DIVISIONS, height);
  }
  g.moveTo(0, height / 2);
  g.lineTo(width, height / 2);
  g.stroke();
  g.globalAlpha = 1;

  g.lineJoin = 'round';

  if (props.unisonVoices > 1) {
    g.strokeStyle = ghostColor;
    g.globalAlpha = GHOST_ALPHA;
    g.lineWidth = GHOST_LINE_WIDTH_PX * dpr;
    const offset = ghostPhaseOffset();
    for (let i = 0; i < GHOST_COUNT; i++) {
      const sign = i % 2 === 0 ? 1 : -1;
      tracePath(g, width, height, sign * offset);
    }
    g.globalAlpha = 1;
  }

  g.strokeStyle = mainColor;
  g.lineWidth = MAIN_LINE_WIDTH_PX * dpr;
  g.shadowColor = mainColor;
  g.shadowBlur = MAIN_GLOW_BLUR_PX * dpr;
  tracePath(g, width, height, 0);
  g.shadowBlur = 0;
}

watch(() => [props.waveform, props.unisonVoices, props.unisonDetune], draw, {
  flush: 'post',
});

onMounted(() => {
  draw();
  if (root.value) {
    resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(root.value);
  }
  themeObserver = new MutationObserver(draw);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  themeObserver?.disconnect();
});
</script>
