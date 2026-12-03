<template>
  <Panel label="LFO" :height-units="heightUnits">
    <template #top-right>
      <Toggle v-model="selectedLfo" :values="lfoSlots" />
    </template>
    <div class="flex h-full flex-col justify-center px-1">
      <div class="flex flex-row gap-4">
        <Knob
          v-model="rateHz"
          label="Rate"
          size="md"
          :from="0.01"
          :to="2200"
          :log-base="2"
          :default="2"
          :format="hzDisplay"
        />
        <Toggle
          v-model="waveform"
          :values="waveforms"
          class="mt-3 self-start"
        />
      </div>
      <div class="mt-3 grid grid-cols-3 gap-4 sm:grid-cols-6">
        <Knob
          v-for="i in depthIndices"
          :key="depthLabels[i]!"
          :model-value="config.depths[i]!"
          @update:model-value="(v: number) => setDepth(i, v)"
          :label="depthLabels[i]!"
          size="md"
          :from="driveOnly(i) ? 0 : -1"
          :to="1"
          :default="0"
          :format="fractionDisplay"
        />
      </div>
    </div>
  </Panel>
</template>

<script setup lang="ts">
import type { LfoConfig, LfoWaveformType } from '@axiom/audio-engine';
import { computed } from 'vue';
import { fractionDisplay, hzDisplay } from '../utils';
import Knob from './Knob.vue';
import Panel from './Panel.vue';
import Toggle from './Toggle.vue';

const config = defineModel<LfoConfig>({ required: true });
const selectedLfo = defineModel<string>('selectedLfo', { required: true });

defineProps<{
  heightUnits?: number;
}>();

const lfoSlots = [
  { id: '0', label: 'LFO1' },
  { id: '1', label: 'LFO2' },
  { id: '2', label: 'LFO3' },
  { id: '3', label: 'LFO4' },
];

const waveforms: Array<{ id: LfoWaveformType; label: string }> = [
  { id: 'sine', label: 'SIN' },
  { id: 'triangle', label: 'TRI' },
  { id: 'square', label: 'SQR' },
  { id: 'sawtooth', label: 'SAW' },
];

const depthLabels = ['VCO1', 'VCO2', 'VCO3', 'CUT', 'AMP', 'DRV'] as const;
const depthIndices = depthLabels.map((_, i) => i);

const rateHz = computed({
  get: () => config.value.rateHz,
  set: (v: number) => {
    config.value.rateHz = v;
  },
});

const waveform = computed({
  get: () => config.value.waveform,
  set: (v: LfoWaveformType) => {
    config.value.waveform = v;
  },
});

function setDepth(index: number, value: number): void {
  config.value.depths[index] = value;
}

function driveOnly(index: number): boolean {
  return depthLabels[index] === 'DRV';
}
</script>
