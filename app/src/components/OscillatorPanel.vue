<template>
  <div class="overflow-x-auto p-1">
    <div
      class="flex items-stretch gap-1 panel py-1.5! pr-3! pl-2!"
      :style="{ minWidth: `${STRIP_MIN_WIDTH_PX}px` }"
    >
      <div
        class="flex shrink-0 flex-col"
        :style="{ gap: `${HEADER_GAP_PX}px` }"
      >
        <div
          class="transition-opacity duration-300"
          :class="[GROUP_HEADER_CLASS, { 'opacity-40': !ui.on }]"
        >
          <span :class="GROUP_HEADER_LABEL_CLASS">Gain</span>
        </div>
        <div
          class="flex flex-col items-center"
          :style="{ gap: `${IDENTITY_GAP_PX}px` }"
        >
          <PowerButton v-model="ui.on">{{ powerLabel }}</PowerButton>
          <Knob
            class="gain-knob"
            :class="{ 'opacity-40': !ui.on }"
            label="Gain"
            v-model="modelValue.gain"
            size="md"
            :from="0"
            :to="2"
            :default="1"
            :format="dbDisplay"
            :show-value="false"
          />
        </div>
      </div>

      <div :class="DIVIDER_CLASS"></div>

      <div
        class="flex min-w-0 flex-1 flex-col"
        :style="{ gap: `${HEADER_GAP_PX}px` }"
      >
        <div
          class="transition-opacity duration-300"
          :class="[GROUP_HEADER_CLASS, { 'opacity-40': !ui.on }]"
        >
          <span :class="GROUP_HEADER_LABEL_CLASS">Waveform</span>
        </div>
        <WaveformDisplay
          :waveform="modelValue.waveform"
          :unison-voices="modelValue.unison.voices"
          :unison-detune="modelValue.unison.detune"
          :engine-label="ui.engine.toUpperCase()"
          :waveform-label="waveformLabel"
          :dimmed="!ui.on"
        />
      </div>

      <div :class="DIVIDER_CLASS"></div>

      <div
        class="flex shrink-0 flex-col transition-opacity duration-300"
        :class="{ 'opacity-40': !ui.on }"
        :style="{ gap: `${HEADER_GAP_PX}px` }"
      >
        <div :class="GROUP_HEADER_CLASS">
          <span :class="GROUP_HEADER_LABEL_CLASS">Wave</span>
          <span
            class="mr-auto ml-2 text-primary-600 dark:text-primary-500"
            :title="ENGINE_UI_ONLY_HINT"
          >
            · engine UI only
          </span>
          <span class="font-mono text-accent-600 dark:text-accent-400">
            {{ waveformLabel }}
          </span>
        </div>
        <div>
          <div class="relative h-4" aria-hidden="true">
            <svg
              v-for="(glyph, index) in WAVEFORM_GLYPHS"
              :key="glyph.type"
              class="absolute top-0 -translate-x-1/2 transition-colors duration-200"
              :class="
                glyph.type === modelValue.waveform
                  ? 'text-accent-600 dark:text-accent-400'
                  : 'text-primary-400 dark:text-primary-500'
              "
              :style="{ left: glyphLeft(index) }"
              :width="GLYPH_WIDTH_PX"
              :height="GLYPH_HEIGHT_PX"
              :viewBox="`0 0 ${GLYPH_WIDTH_PX} ${GLYPH_HEIGHT_PX}`"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
              stroke-linecap="round"
            >
              <path :d="glyph.path" />
            </svg>
          </div>
          <Slider
            label="Waveform"
            v-model="waveformIndex"
            :from="0"
            :to="WAVEFORM_ORDER.length - 1"
            :tick-size="1"
            :default="0"
            :format="formatWaveformIndex"
          />
        </div>
        <div
          class="flex items-center"
          :style="{ gap: `${ENGINE_ROW_GAP_PX}px` }"
        >
          <div class="shrink-0" :title="ENGINE_UI_ONLY_HINT">
            <Toggle
              :values="OSCILLATOR_ENGINES"
              v-model="engine"
              :columns="ENGINE_GRID_COLUMNS"
            />
          </div>
          <OscillatorEngineKnobs
            :engine="ui.engine"
            v-model="ui.engineParams"
          />
        </div>
      </div>

      <div :class="DIVIDER_CLASS"></div>

      <div
        class="flex shrink-0 flex-col transition-opacity duration-300"
        :class="{ 'opacity-40': !ui.on }"
        :style="{ gap: `${HEADER_GAP_PX}px` }"
      >
        <div :class="GROUP_HEADER_CLASS">
          <span :class="GROUP_HEADER_LABEL_CLASS">Pitch</span>
        </div>
        <div class="flex items-start gap-2">
          <div class="flex flex-col gap-1.5">
            <Stepper
              label="Oct"
              v-model="modelValue.octave"
              :from="-4"
              :to="4"
              :default="0"
              :format="semiDisplay"
              inline-label
              :value-width-ch="OCTAVE_VALUE_WIDTH_CH"
            />
            <Stepper
              label="Semi"
              v-model="modelValue.semi"
              :from="-11"
              :to="11"
              :default="0"
              :format="semiDisplay"
              inline-label
              :value-width-ch="OCTAVE_VALUE_WIDTH_CH"
            />
          </div>
          <Knob
            label="Detune"
            v-model="modelValue.detune"
            size="sm"
            :from="-50"
            :to="50"
            :default="0"
            :format="centsDisplay"
            :show-value="false"
          />
        </div>
      </div>

      <div :class="DIVIDER_CLASS"></div>

      <div
        class="flex shrink-0 flex-col transition-opacity duration-300"
        :class="{ 'opacity-40': !ui.on }"
        :style="{ gap: `${HEADER_GAP_PX}px` }"
      >
        <div :class="GROUP_HEADER_CLASS">
          <span :class="GROUP_HEADER_LABEL_CLASS">Unison</span>
        </div>
        <div class="flex items-start gap-2">
          <Stepper
            label="Voices"
            v-model="modelValue.unison.voices"
            :from="1"
            :to="16"
            :default="1"
            :format="voicesDisplay"
            :value-width-ch="UNISON_VALUE_WIDTH_CH"
          />
          <div
            class="flex items-start"
            :style="{ gap: `${UNISON_KNOB_GAP_PX}px` }"
          >
            <Knob
              label="Detune"
              v-model="modelValue.unison.detune"
              size="sm"
              color="accent2"
              :from="0"
              :to="UNISON_DETUNE_MAX"
              :default="0"
              :format="centsDisplay"
              :show-value="false"
              :disabled="unisonDisabled"
            />
            <Knob
              label="Depth"
              v-model="modelValue.unison.depth"
              size="sm"
              color="accent2"
              :from="0"
              :to="1"
              :default="0"
              :format="fractionPercentDisplay"
              :show-value="false"
              :disabled="unisonDisabled"
            />
            <Knob
              label="Blend"
              v-model="modelValue.unison.blend"
              size="sm"
              color="accent2"
              :from="0"
              :to="1"
              :default="1"
              :format="fractionPercentDisplay"
              :show-value="false"
              :disabled="unisonDisabled"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import type { WaveFormType } from '@axiom/audio-engine';
import { waveformSample } from '../utils';

const WAVEFORM_ORDER: WaveFormType[] = [
  'sawtooth',
  'sine',
  'square',
  'triangle',
];
const WAVEFORM_NAMES: Record<WaveFormType, string> = {
  sawtooth: 'SAW',
  sine: 'SINE',
  square: 'SQUARE',
  triangle: 'TRIANGLE',
};

const GLYPH_WIDTH_PX = 24;
const GLYPH_HEIGHT_PX = 16;
const GLYPH_PADDING_PX = 2;
const GLYPH_SAMPLE_COUNT = 48;

function glyphPath(type: WaveFormType): string {
  const amplitude = GLYPH_HEIGHT_PX / 2 - GLYPH_PADDING_PX;
  const width = GLYPH_WIDTH_PX - 2 * GLYPH_PADDING_PX;
  const commands: string[] = [];
  for (let i = 0; i < GLYPH_SAMPLE_COUNT; i++) {
    // Stop short of phase 1 so the sawtooth keeps its vertical edge.
    const phase = i / GLYPH_SAMPLE_COUNT;
    const x = GLYPH_PADDING_PX + phase * width;
    const y = GLYPH_HEIGHT_PX / 2 - waveformSample(type, phase) * amplitude;
    commands.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return commands.join(' ');
}

const WAVEFORM_GLYPHS = WAVEFORM_ORDER.map(type => ({
  type,
  path: glyphPath(type),
}));
</script>

<script setup lang="ts">
import type { OscillatorConfig } from '@axiom/audio-engine';
import { computed } from 'vue';
import { OSCILLATOR_ENGINES, UNISON_DETUNE_MAX } from '../types';
import type { OscillatorUiState } from '../types';
import { dbDisplay, fractionPercentDisplay, semiDisplay } from '../utils';
import Knob from './Knob.vue';
import OscillatorEngineKnobs from './OscillatorEngineKnobs.vue';
import PowerButton from './PowerButton.vue';
import Slider, { SLIDER_INSET_PX } from './Slider.vue';
import Stepper from './Stepper.vue';
import Toggle from './Toggle.vue';
import WaveformDisplay from './WaveformDisplay.vue';

const DIVIDER_CLASS =
  'w-px shrink-0 self-stretch bg-primary-300 dark:bg-primary-600';
const GROUP_HEADER_CLASS =
  'flex items-baseline justify-between text-2xs tracking-wide uppercase';
const GROUP_HEADER_LABEL_CLASS = 'text-primary-500 dark:text-primary-400';
const OCTAVE_VALUE_WIDTH_CH = 4;
const UNISON_VALUE_WIDTH_CH = 10;
const STRIP_MIN_WIDTH_PX = 1064;
const HEADER_GAP_PX = 2;
// Block gap; the gain knob's arc reaches 8px above its block, leaving 16px clear.
const IDENTITY_GAP_PX = 24;
const ENGINE_ROW_GAP_PX = 8;
const UNISON_KNOB_GAP_PX = 16;
const ENGINE_GRID_COLUMNS = 2;
const ENGINE_UI_ONLY_HINT = 'UI only, not wired to the audio engine yet';

const props = defineProps<{
  label?: string;
}>();

const modelValue = defineModel<OscillatorConfig>({
  required: true,
});
const ui = defineModel<OscillatorUiState>('ui', { required: true });

const powerLabel = computed(() => (props.label ?? 'osc').toUpperCase());

const unisonDisabled = computed(() => {
  return modelValue.value.unison.voices === 1;
});

const waveformIndex = computed({
  get: () => WAVEFORM_ORDER.indexOf(modelValue.value.waveform),
  set: index => {
    const next = WAVEFORM_ORDER[index];
    if (next) {
      modelValue.value.waveform = next;
    }
  },
});

const waveformLabel = computed(() => WAVEFORM_NAMES[modelValue.value.waveform]);

const engine = computed({
  get: () => ui.value.engine,
  set: id => {
    const next = OSCILLATOR_ENGINES.find(entry => entry.id === id);
    if (next) {
      ui.value.engine = next.id;
    }
  },
});

function formatWaveformIndex(index: number): string {
  const type = WAVEFORM_ORDER[index];
  return type ? WAVEFORM_NAMES[type] : '';
}

function glyphLeft(index: number): string {
  const fraction = index / (WAVEFORM_ORDER.length - 1);
  return `calc(${SLIDER_INSET_PX}px + (100% - ${2 * SLIDER_INSET_PX}px) * ${fraction})`;
}

function centsDisplay(value: number): string {
  return `${semiDisplay(Math.round(value))} ct`;
}

function voicesDisplay(value: number): string {
  return value === 1 ? '1 voice' : `${value} voices`;
}
</script>

<style scoped>
/* Knob.vue has no hide-label prop; the GAIN header replaces the idle label. The label
   stays out of flow in every state so the drag value readout cannot change strip height. */
.gain-knob {
  position: relative;
}

.gain-knob :deep(.knob-label) {
  position: absolute;
  top: calc(100% + 0.375rem); /* the 6px gap Knob.vue puts under the dial */
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
}

.gain-knob :deep(.knob:not(.active) + .knob-label) {
  display: none;
}
</style>
