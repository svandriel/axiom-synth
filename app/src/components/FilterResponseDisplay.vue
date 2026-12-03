<template>
  <div
    class="relative h-full min-h-0 min-w-40 flex-shrink-0 overflow-hidden rounded-2xl bg-black"
  >
    <canvas
      ref="responseGraph"
      class="block h-full w-full bg-primary-500 dark:bg-primary-800"
    />
  </div>
</template>
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef, watchEffect } from 'vue';
import { type FilterType } from '@axiom/audio-engine';
import { filterResponseDb } from '../utils/filter-response';

const MIN_DB = -48;
const MAX_DB = 18;
const POINT_COUNT = 200;

const props = defineProps<{
  type: FilterType;
  cutoff: number;
  resonance: number;
}>();

const responseGraph = useTemplateRef('responseGraph');

const styles = getComputedStyle(document.documentElement);
const scopeColor1 = styles.getPropertyValue('--color-accent-300');
const scopeColor2 = styles.getPropertyValue('--color-accent-500');
const scopeColor3 = styles.getPropertyValue('--color-accent-900');

let resizeObserver: ResizeObserver | null = null;

watchEffect(render);
onMounted(() => {
  render();
  const canvas = responseGraph.value;
  if (!canvas) return;
  const parent = canvas.parentNode;
  if (!(parent instanceof Element)) return;
  resizeObserver = new ResizeObserver(render);
  resizeObserver.observe(parent);
});
onUnmounted(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});

function fit(canvas: HTMLCanvasElement) {
  const parent = canvas.parentNode;
  if (!(parent instanceof HTMLElement)) {
    return { w: 0, h: 0, dpr: 1 };
  }
  const r = parent.getBoundingClientRect();
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h, dpr };
}

function render() {
  const canvas = responseGraph.value;
  if (!canvas) {
    return;
  }
  const g = canvas.getContext('2d');
  if (!g) {
    return;
  }
  const { w, h, dpr } = fit(canvas);
  g.clearRect(0, 0, w, h);
  grid(g, w, h);
  drawCurve(g, w, h, dpr);
}

function drawCurve(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
) {
  const px = (x: number) => 4 + x * (w - 8);
  const py = (db: number) =>
    h - 6 - ((db - MIN_DB) / (MAX_DB - MIN_DB)) * (h - 12);
  const baseY = py(MIN_DB);

  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < POINT_COUNT; ++i) {
    const x = i / (POINT_COUNT - 1);
    xs.push(px(x));
    ys.push(py(filterResponseDb(props.type, props.cutoff, props.resonance, x)));
  }

  g.globalAlpha = 0.2;
  g.beginPath();
  g.moveTo(xs[0]!, baseY);
  for (let k = 1; k < xs.length; ++k) {
    g.lineTo(xs[k]!, ys[k]!);
  }
  g.lineTo(xs[xs.length - 1]!, baseY);
  g.closePath();
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, scopeColor2);
  fill.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fill;
  g.fill();

  g.globalAlpha = 1;
  const lineGradient = g.createLinearGradient(0, 0, 0, h);
  lineGradient.addColorStop(0, scopeColor1);
  lineGradient.addColorStop(0.5, scopeColor2);
  lineGradient.addColorStop(1, scopeColor3);
  g.strokeStyle = lineGradient;
  g.lineWidth = 2.2 * dpr;
  g.lineJoin = 'round';
  g.shadowBlur = 18 * dpr;
  g.shadowColor = 'rgba(255,45,149,1)';
  g.beginPath();
  g.moveTo(xs[0]!, ys[0]!);
  for (let k = 1; k < xs.length; ++k) {
    g.lineTo(xs[k]!, ys[k]!);
  }
  g.stroke();
  g.shadowBlur = 0;
}

function grid(g: CanvasRenderingContext2D, w: number, h: number) {
  g.strokeStyle = 'rgba(125,255,176,.12)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 1; i < 6; i++) {
    g.moveTo((w * i) / 6, 0);
    g.lineTo((w * i) / 6, h);
  }
  for (let i = 1; i < 4; i++) {
    g.moveTo(0, (h * i) / 4);
    g.lineTo(w, (h * i) / 4);
  }
  g.stroke();
}
</script>
