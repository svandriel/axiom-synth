<template>
  <Panel :label="label" :height-units="heightUnits">
    <template #top-right>
      <Toggle v-model="type" :values="types" />
    </template>
    <div class="flex h-full min-h-0 flex-row items-stretch gap-4">
      <div
        class="grid flex-shrink-0 grid-cols-2 grid-rows-2 content-center items-center gap-x-2 gap-y-1 sm:grid-cols-4 sm:grid-rows-1"
      >
        <Knob
          label="Cutoff"
          v-model="cutoff"
          size="sm"
          :from="20"
          :to="20000"
          :log-base="2"
          :default="20000"
          :format="hzDisplay"
          :show-value="false"
        />
        <Knob
          label="Res"
          v-model="resonance"
          size="sm"
          :from="0"
          :to="1"
          :default="0.6"
          :format="fractionDisplay"
          :show-value="false"
        />
        <Knob
          label="Env Amt"
          v-model="envAmount"
          size="sm"
          :from="-1"
          :to="1"
          :default="0"
          :format="fractionDisplay"
          :show-value="false"
        />
        <Knob
          label="Tracking"
          v-model="tracking"
          size="sm"
          :from="0"
          :to="2"
          :default="0"
          :format="fractionDisplay"
          :show-value="false"
        />
      </div>
      <FilterResponseDisplay
        class="min-w-40 flex-1"
        :type="type"
        :cutoff="cutoff"
        :resonance="resonance"
      />
    </div>
  </Panel>
</template>
<script setup lang="ts">
import { type FilterType } from '@axiom/audio-engine';
import { fractionDisplay, hzDisplay } from '../utils';
import FilterResponseDisplay from './FilterResponseDisplay.vue';
import Knob from './Knob.vue';
import Panel from './Panel.vue';
import Toggle from './Toggle.vue';

const type = defineModel<FilterType>('type', {
  required: true,
});

const cutoff = defineModel<number>('cutoff', {
  required: true,
});

const resonance = defineModel<number>('resonance', {
  required: true,
});

const envAmount = defineModel<number>('envAmount', {
  required: true,
});

const tracking = defineModel<number>('tracking', {
  required: true,
});

const types: Array<{ id: FilterType; label: string }> = [
  { id: 'lowpass12', label: 'LP12' },
  { id: 'lowpass24', label: 'LP24' },
  { id: 'highpass12', label: 'HP12' },
  { id: 'highpass24', label: 'HP24' },
  { id: 'bandpass', label: 'BP' },
  { id: 'notch', label: 'Notch' },
];

withDefaults(
  defineProps<{
    label?: string;
    heightUnits?: number;
  }>(),
  {
    label: 'VCF',
  },
);
</script>
