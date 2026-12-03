<template>
  <Panel :label="label" :height-units="heightUnits">
    <div class="flex h-full min-h-0 flex-row items-stretch gap-4">
      <div
        class="grid flex-shrink-0 grid-cols-2 grid-rows-2 content-center items-center gap-x-2 gap-y-1 sm:grid-cols-4 sm:grid-rows-1"
      >
        <Knob
          size="sm"
          :from="1"
          :to="5000"
          :default="20"
          :log-base="2"
          v-model="attack"
          label="Attack"
          :format="timeDisplayMs"
          :show-value="false"
        />
        <Knob
          size="sm"
          :from="1"
          :to="5000"
          :default="10"
          :log-base="2"
          v-model="decay"
          label="Decay"
          :format="timeDisplayMs"
          :show-value="false"
        />
        <Knob
          size="sm"
          :from="0"
          :to="1"
          :default="0.6"
          v-model="sustain"
          label="Sustain"
          :format="dbDisplay"
          :show-value="false"
        />
        <Knob
          size="sm"
          :from="1"
          :to="10000"
          :log-base="2"
          :default="400"
          v-model="release"
          label="Release"
          :format="timeDisplayMs"
          :show-value="false"
        />
      </div>
      <div
        class="relative min-h-0 min-w-40 flex-1 overflow-hidden rounded-2xl bg-black"
      >
        <canvas
          ref="envGraph"
          class="block h-full w-full bg-primary-600 dark:bg-primary-800"
        />
      </div>
    </div>
  </Panel>
</template>

<script setup lang="ts">
import { computed, useTemplateRef, watchEffect } from 'vue';
import type { EnvelopeConfig } from '@axiom/audio-engine';
import type { NumericKeys } from '../types';
import { dbDisplay, timeDisplayMs } from '../utils';
import Knob from './Knob.vue';
import Panel from './Panel.vue';

defineProps<{
  label: string;
  heightUnits?: number;
}>();

const config = defineModel<EnvelopeConfig>({ required: true });

const envGraph = useTemplateRef('envGraph');

const styles = getComputedStyle(document.documentElement);
const scopeColor1 = styles.getPropertyValue('--color-accent-300');
const scopeColor2 = styles.getPropertyValue('--color-accent-500');
const scopeColor3 = styles.getPropertyValue('--color-accent-900');

function makeComputed<K extends NumericKeys<EnvelopeConfig>>(
  key: K,
  scale: number = 1,
) {
  return computed({
    get: () => scale * config.value[key],
    set(value) {
      config.value[key] = value / scale;
    },
  });
}

const attack = makeComputed('attackSeconds', 1000);
const decay = makeComputed('decaySeconds', 1000);
const sustain = makeComputed('sustainLevel');
const release = makeComputed('releaseSeconds', 1000);

watchEffect(render);

function fit(canvas: HTMLCanvasElement) {
  if (!canvas.parentNode) return { w: 0, h: 0, dpr: 1 };
  const r = (canvas.parentNode as HTMLElement).getBoundingClientRect();
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w: w, h: h, dpr: dpr };
}

function render() {
  const canvas = envGraph.value;
  if (!canvas) {
    return;
  }

  const g = canvas.getContext('2d');
  if (!g) {
    return;
  }

  renderEnv(canvas, g);
}

function renderEnv(canvas: HTMLCanvasElement, g: CanvasRenderingContext2D) {
  const sustainTimeMillis = 700;
  const { w, h, dpr } = fit(canvas);
  g.clearRect(0, 0, w, h);
  grid(g, w, h);
  const total = attack.value + decay.value + sustainTimeMillis + release.value;
  const px = (t: number) => (t / total) * (w - 8) + 4;
  const py = (v: number) => h - 6 - v * (h - 14);

  g.globalAlpha = 0.6;
  g.beginPath();
  g.moveTo(px(0), py(0));
  g.lineTo(px(attack.value), py(1));
  g.lineTo(px(attack.value + decay.value), py(sustain.value));
  g.lineTo(
    px(attack.value + decay.value + sustainTimeMillis),
    py(sustain.value),
  );
  g.lineTo(px(total), py(0));
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, scopeColor2);
  fill.addColorStop(1, `rgba(0,0,0, 0.1`);
  g.fillStyle = fill;
  g.lineTo(px(total), py(0));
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
  g.moveTo(px(0), py(0));
  g.lineTo(px(attack.value), py(1));
  g.lineTo(px(attack.value + decay.value), py(sustain.value));
  g.lineTo(
    px(attack.value + decay.value + sustainTimeMillis),
    py(sustain.value),
  );
  g.lineTo(px(total), py(0));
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
