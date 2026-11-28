<template>
  <div class="grid h-36 w-72 grid-cols-3 items-center gap-2">
    <Knob
      v-for="definition in activeKnobDefinitions"
      :key="`${engine}-${definition.label}`"
      :model-value="getEngineParam(definition.index)"
      @update:model-value="setEngineParam(definition.index, $event)"
      :label="definition.label"
      :from="MIN_ENGINE_PARAM"
      :to="MAX_ENGINE_PARAM"
      :default="definition.defaultValue"
      :format="definition.format"
      :show-value="true"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { OscillatorEngineId, OscillatorUiState } from '../types';
import { fractionPercentDisplay } from '../utils';
import Knob from './Knob.vue';

type EngineParamIndex = 0 | 1 | 2;
type KnobDefinition = {
  index: EngineParamIndex;
  label: string;
  format: (value: number) => string;
  defaultValue: number;
};
type NonClassicEngineId = Exclude<OscillatorEngineId, 'classic'>;

const MIN_ENGINE_PARAM = 0;
const MAX_ENGINE_PARAM = 1;

const RATIO_OFFSET = 1;
const RATIO_MULTIPLIER = 7;
const BIPOLAR_CENTER = 0.5;
const BIPOLAR_PERCENT_SCALE = 200;
const TILT_CENTER = 0.5;
const TILT_RANGE_DB = 24;
const SHIFT_OFFSET = 1;
const SHIFT_RANGE = 15;

const ENGINE_KNOB_DEFINITIONS: Record<NonClassicEngineId, KnobDefinition[]> = {
  sync: [
    {
      index: 0,
      label: 'RATIO',
      format: value =>
        `${(RATIO_OFFSET + RATIO_MULTIPLIER * value).toFixed(2)}×`,
      defaultValue: 0.55,
    },
    {
      index: 1,
      label: 'AMOUNT',
      format: fractionPercentDisplay,
      defaultValue: 0.72,
    },
    {
      index: 2,
      label: 'SMOOTH',
      format: fractionPercentDisplay,
      defaultValue: 0.3,
    },
  ],
  pd: [
    {
      index: 0,
      label: 'BEND',
      format: value => value.toFixed(2),
      defaultValue: 0.22,
    },
    {
      index: 1,
      label: 'SKEW',
      format: value =>
        `${value >= BIPOLAR_CENTER ? '+' : ''}${Math.round((value - BIPOLAR_CENTER) * BIPOLAR_PERCENT_SCALE)}%`,
      defaultValue: 0.5,
    },
    {
      index: 2,
      label: 'MIX',
      format: fractionPercentDisplay,
      defaultValue: 0.8,
    },
  ],
  spec: [
    {
      index: 0,
      label: 'TILT',
      format: value =>
        `${Math.round((value - TILT_CENTER) * TILT_RANGE_DB)} dB`,
      defaultValue: 0.5,
    },
    {
      index: 1,
      label: 'SHIFT',
      format: value => `H${Math.round(SHIFT_OFFSET + value * SHIFT_RANGE)}`,
      defaultValue: 0.4,
    },
    {
      index: 2,
      label: 'MIX',
      format: fractionPercentDisplay,
      defaultValue: 0.7,
    },
  ],
};

const props = defineProps<{ engine: OscillatorEngineId }>();
const modelValue = defineModel<OscillatorUiState['engineParams']>({
  required: true,
});

const activeKnobDefinitions = computed(() => {
  if (props.engine === 'classic') {
    return [];
  }
  return ENGINE_KNOB_DEFINITIONS[props.engine];
});

function getEngineParam(index: EngineParamIndex) {
  if (props.engine === 'classic') {
    return MIN_ENGINE_PARAM;
  }
  return modelValue.value[props.engine][index];
}

function setEngineParam(index: EngineParamIndex, value: number) {
  if (props.engine === 'classic') {
    return;
  }
  modelValue.value[props.engine][index] = value;
}
</script>
