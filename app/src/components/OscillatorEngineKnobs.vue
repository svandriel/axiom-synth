<template>
  <div
    class="grid grid-cols-3 justify-items-center"
    :style="{
      height: `${KNOB_ROW_HEIGHT_PX}px`,
      width: `${KNOB_ROW_WIDTH_PX}px`,
      columnGap: `${KNOB_GAP_PX}px`,
    }"
  >
    <Knob
      v-for="definition in activeKnobDefinitions"
      :key="`${engine}-${definition.label}`"
      :model-value="getEngineParam(definition)"
      @update:model-value="setEngineParam(definition, $event)"
      :label="definition.label"
      :from="knobFrom(definition)"
      :to="knobTo(definition)"
      :default="knobDefault(definition)"
      :format="knobFormat(definition)"
      size="sm"
      :show-value="false"
      :disabled="props.disabled"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  PD_BEND_DEFAULT,
  PD_MIX_DEFAULT,
  PD_SKEW_DEFAULT,
  SPEC_MIX_DEFAULT,
  SPEC_SHIFT_DEFAULT,
  SPEC_TILT_DEFAULT,
  SYNC_AMOUNT_DEFAULT,
  SYNC_RATIO_DEFAULT,
  SYNC_SMOOTH_DEFAULT,
} from '../types';
import type {
  OscillatorEngineId,
  OscillatorEngineParams,
  OscillatorUiState,
} from '../types';
import { fractionPercentDisplay } from '../utils';
import Knob from './Knob.vue';

type EngineParamIndex = 0 | 1 | 2;
type KnobDefinition = {
  index: EngineParamIndex;
  label: string;
  format: (value: number) => string;
  defaultValue: number;
  bipolar?: true;
};
type NonClassicEngineId = Exclude<OscillatorEngineId, 'classic'>;

// Matches the height of a small Knob, so classic reserves the same space.
const KNOB_ROW_HEIGHT_PX = 53;
// A small Knob is 48px wide (w-12); three of them plus two gaps reserve the row.
const KNOB_SIZE_PX = 48;
const KNOB_GAP_PX = 12;
const KNOB_COUNT = 3;
const KNOB_ROW_WIDTH_PX =
  KNOB_COUNT * KNOB_SIZE_PX + (KNOB_COUNT - 1) * KNOB_GAP_PX;
const MIN_ENGINE_PARAM = 0;
const MAX_ENGINE_PARAM = 1;
const ENGINE_PARAM_INDEX: {
  first: EngineParamIndex;
  second: EngineParamIndex;
  third: EngineParamIndex;
} = {
  first: 0,
  second: 1,
  third: 2,
};

const RATIO_OFFSET = 1;
const RATIO_MULTIPLIER = 7;
const BIPOLAR_OFFSET = 0.5;
const BIPOLAR_PERCENT_SCALE = 200;
const TILT_RANGE_DB = 24;
const SHIFT_OFFSET = 1;
const SHIFT_RANGE = 15;

const ENGINE_KNOB_DEFINITIONS: Record<NonClassicEngineId, KnobDefinition[]> = {
  sync: [
    {
      index: ENGINE_PARAM_INDEX.first,
      label: 'RATIO',
      format: value =>
        `${(RATIO_OFFSET + RATIO_MULTIPLIER * value).toFixed(2)}×`,
      defaultValue: SYNC_RATIO_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.second,
      label: 'AMOUNT',
      format: fractionPercentDisplay,
      defaultValue: SYNC_AMOUNT_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.third,
      label: 'SMOOTH',
      format: fractionPercentDisplay,
      defaultValue: SYNC_SMOOTH_DEFAULT,
    },
  ],
  pd: [
    {
      index: ENGINE_PARAM_INDEX.first,
      label: 'BEND',
      format: value => value.toFixed(2),
      defaultValue: PD_BEND_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.second,
      label: 'SKEW',
      bipolar: true,
      format: value =>
        `${value >= BIPOLAR_OFFSET ? '+' : ''}${Math.round((value - BIPOLAR_OFFSET) * BIPOLAR_PERCENT_SCALE)}%`,
      defaultValue: PD_SKEW_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.third,
      label: 'MIX',
      format: fractionPercentDisplay,
      defaultValue: PD_MIX_DEFAULT,
    },
  ],
  spec: [
    {
      index: ENGINE_PARAM_INDEX.first,
      label: 'TILT',
      bipolar: true,
      format: value =>
        `${Math.round((value - BIPOLAR_OFFSET) * TILT_RANGE_DB)} dB`,
      defaultValue: SPEC_TILT_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.second,
      label: 'SHIFT',
      format: value => `H${Math.round(SHIFT_OFFSET + value * SHIFT_RANGE)}`,
      defaultValue: SPEC_SHIFT_DEFAULT,
    },
    {
      index: ENGINE_PARAM_INDEX.third,
      label: 'MIX',
      format: fractionPercentDisplay,
      defaultValue: SPEC_MIX_DEFAULT,
    },
  ],
};

const props = withDefaults(
  defineProps<{
    engine: OscillatorEngineId;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);
const modelValue = defineModel<OscillatorUiState['engineParams']>({
  required: true,
});

const activeKnobDefinitions = computed(() => {
  if (props.engine === 'classic') {
    return [];
  }
  return ENGINE_KNOB_DEFINITIONS[props.engine];
});

function knobFrom(definition: KnobDefinition) {
  return definition.bipolar ? -BIPOLAR_OFFSET : MIN_ENGINE_PARAM;
}

function knobTo(definition: KnobDefinition) {
  return definition.bipolar ? BIPOLAR_OFFSET : MAX_ENGINE_PARAM;
}

function toKnobValue(value: number, definition: KnobDefinition) {
  return definition.bipolar ? value - BIPOLAR_OFFSET : value;
}

function fromKnobValue(value: number, definition: KnobDefinition) {
  return definition.bipolar ? value + BIPOLAR_OFFSET : value;
}

function knobDefault(definition: KnobDefinition) {
  return toKnobValue(definition.defaultValue, definition);
}

function knobFormat(definition: KnobDefinition) {
  if (!definition.bipolar) {
    return definition.format;
  }
  return (value: number) => definition.format(fromKnobValue(value, definition));
}

function getEngineParam(definition: KnobDefinition) {
  if (props.engine === 'classic') {
    return MIN_ENGINE_PARAM;
  }
  return toKnobValue(
    modelValue.value[props.engine][definition.index],
    definition,
  );
}

function setEngineParam(definition: KnobDefinition, knobValue: number) {
  if (props.engine === 'classic') {
    return;
  }
  const tuple: OscillatorEngineParams = [
    modelValue.value[props.engine][ENGINE_PARAM_INDEX.first],
    modelValue.value[props.engine][ENGINE_PARAM_INDEX.second],
    modelValue.value[props.engine][ENGINE_PARAM_INDEX.third],
  ];
  tuple[definition.index] = fromKnobValue(knobValue, definition);
  modelValue.value = { ...modelValue.value, [props.engine]: tuple };
}
</script>
