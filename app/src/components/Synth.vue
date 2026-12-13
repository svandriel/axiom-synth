<template>
  <div
    class="synth b-3 min-h-100 rounded-2xl bg-default p-3 shadow-out dark:bg-default-dark dark:shadow-out-dark"
  >
    <TabPanel :items="tabItems" v-model="selectedTab">
      <template #oscillators>
        <div class="grid grid-cols-12 gap-3" :style="TAB_GRID_STYLE">
          <OscillatorPanel
            class="col-span-12"
            label="vco1"
            v-model="osc1"
            v-model:ui="oscUi1"
          />
          <OscillatorPanel
            class="col-span-12"
            label="vco2"
            v-model="osc2"
            v-model:ui="oscUi2"
          />
          <OscillatorPanel
            class="col-span-12"
            label="vco3"
            v-model="osc3"
            v-model:ui="oscUi3"
          />
        </div>
      </template>
      <template #filter>
        <div class="grid grid-cols-12 gap-3" :style="TAB_GRID_STYLE">
          <FilterPanel
            class="col-span-6"
            :height-units="1"
            v-model:cutoff="cutoff"
            v-model:resonance="resonance"
            v-model:envAmount="envAmount"
            v-model:tracking="tracking"
            v-model:type="filterType"
          />
          <WaveshaperPanel
            class="col-span-6"
            :height-units="1"
            v-model:distortionAmount="waveshaperDistortion"
            v-model:drive="waveshaperDrive"
            v-model:type="waveshaperType"
            :curve="synth.shaperCurve"
          />
        </div>
      </template>
      <template #modulation>
        <div class="grid grid-cols-12 gap-3" :style="TAB_GRID_STYLE">
          <EnvelopePanel
            class="col-span-6"
            label="Amp Env"
            :height-units="1"
            v-model="ampEnvelope"
          />
          <EnvelopePanel
            class="col-span-6"
            label="Filter Env"
            :height-units="1"
            v-model="filterEnvelope"
          />
          <LfoPanel
            class="col-span-6"
            :height-units="2"
            v-model="activeLfo"
            v-model:selected-lfo="selectedLfo"
          />
          <PlaceholderPanel
            class="col-span-6"
            label="Mod Matrix"
            :height-units="2"
            :controls="['SOURCE', 'DEST', 'AMOUNT']"
          />
        </div>
      </template>
      <template #effects>
        <div class="grid grid-cols-12 gap-3" :style="TAB_GRID_STYLE">
          <PlaceholderPanel
            class="col-span-4"
            label="Chorus"
            :height-units="1"
            :controls="['RATE', 'DEPTH', 'MIX']"
          />
          <PlaceholderPanel
            class="col-span-4"
            label="Delay"
            :height-units="1"
            :controls="['TIME', 'FEEDBACK', 'MIX']"
          />
          <PlaceholderPanel
            class="col-span-4"
            label="Reverb"
            :height-units="1"
            :controls="['SIZE', 'DECAY', 'MIX']"
          />
          <PlaceholderPanel
            class="col-span-12"
            label="Signal Chain"
            :height-units="1"
          />
          <PlaceholderPanel
            class="col-span-12"
            label="FX Routing"
            :height-units="1"
          />
        </div>
      </template>
      <template #voice>
        <div class="grid grid-cols-12 gap-3" :style="TAB_GRID_STYLE">
          <PlaceholderPanel
            class="col-span-6"
            label="Play"
            :height-units="1"
            :controls="['MODE', 'VOICES', 'GLIDE', 'BEND', 'TUNE']"
          />
          <PlaceholderPanel
            class="col-span-6"
            label="Arpeggiator"
            :height-units="1"
            :controls="['GATE', 'OCTAVES', 'RATE']"
          />
          <PlaceholderPanel
            class="col-span-12"
            label="Voice Routing"
            :height-units="2"
          />
        </div>
      </template>
    </TabPanel>

    <div class="mt-3 flex flex-col gap-3 sm:flex-row">
      <ScopePanel class="min-w-0 sm:flex-1" :audio-engine="env.engine" />
      <PlaceholderPanel label="Output" :controls="['MASTER']" />
    </div>

    <Keyboard class="mt-3" :synth="synth" />
  </div>
</template>
<script setup lang="ts">
import type { LfoConfig, LfoIndex } from '@axiom/audio-engine';
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import type { AudioEnvironment } from '../composables/use-audio-environment.ts';
import { createOscillatorUiState } from '../types';
import { PANEL_GAP_REM, PANEL_UNIT_REM } from '../utils';
import EnvelopePanel from './EnvelopePanel.vue';
import FilterPanel from './FilterPanel.vue';
import Keyboard from './Keyboard.vue';
import LfoPanel from './LfoPanel.vue';
import OscillatorPanel from './OscillatorPanel.vue';
import PlaceholderPanel from './PlaceholderPanel.vue';
import ScopePanel from './ScopePanel.vue';
import TabPanel, { type TabItem } from './TabPanel.vue';
import WaveshaperPanel from './WaveshaperPanel.vue';

const { env } = defineProps<{
  env: AudioEnvironment;
}>();

const synth = env.synth;
const filterQ = Math.log2(2 * synth.filterConfig.q) / Math.log2(40);
const cutoff = ref(synth.filterConfig.frequency);
const resonance = ref(filterQ);
const envAmount = ref(synth.filterConfig.envAmount / 9600);
const tracking = ref(synth.filterConfig.tracking);
const filterType = ref(synth.filterType);
const waveshaperType = ref(synth.waveshaperType);
const waveshaperDistortion = ref(synth.distortionAmount);
const waveshaperDrive = ref(synth.waveshaperDrive);

function cloneLfoConfig(c: LfoConfig): LfoConfig {
  return {
    rateHz: c.rateHz,
    waveform: c.waveform,
    depths: c.depths.slice() as LfoConfig['depths'],
  };
}

const lfoConfigs = [
  reactive(cloneLfoConfig(synth.lfoConfigs[0])),
  reactive(cloneLfoConfig(synth.lfoConfigs[1])),
  reactive(cloneLfoConfig(synth.lfoConfigs[2])),
  reactive(cloneLfoConfig(synth.lfoConfigs[3])),
];

let ampEnvelope = reactive({ ...synth.ampEnvelope });
let filterEnvelope = reactive({ ...synth.filterEnvelope });

const tabItems: TabItem[] = [
  {
    id: 'oscillators',
    label: 'OSC',
    icon: 'oscillator',
    ariaLabel: 'Oscillators',
  },
  { id: 'filter', label: 'FILTER', icon: 'filter', ariaLabel: 'Filter' },
  {
    id: 'modulation',
    label: 'MOD',
    icon: 'modulation',
    ariaLabel: 'Modulation',
  },
  { id: 'effects', label: 'FX', icon: 'effects', ariaLabel: 'Effects' },
  { id: 'voice', label: 'VOICE', icon: 'voice', ariaLabel: 'Voice' },
];

const selectedTab = ref('oscillators');

// Cmd/Ctrl+1–5 switch tabs directly (1→oscillators … 5→voice). The modifier
// key is required so ordinary digit keys are left to Keyboard.vue for note
// input; e.repeat is ignored so held keys don't spam-switch tabs.
const TAB_SHORTCUT_KEYS: Record<string, string> = {
  Digit1: 'oscillators',
  Digit2: 'filter',
  Digit3: 'modulation',
  Digit4: 'effects',
  Digit5: 'voice',
};

function onTabKeyDown(e: KeyboardEvent) {
  if (e.repeat || !(e.metaKey || e.ctrlKey)) {
    return;
  }
  const tabId = TAB_SHORTCUT_KEYS[e.code];
  if (!tabId) {
    return;
  }
  e.preventDefault();
  selectedTab.value = tabId;
}

onMounted(() => {
  window.addEventListener('keydown', onTabKeyDown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onTabKeyDown);
});

const TAB_HEIGHT_UNITS = 3;
const TAB_HEIGHT_REM = `${
  TAB_HEIGHT_UNITS * PANEL_UNIT_REM + (TAB_HEIGHT_UNITS - 1) * PANEL_GAP_REM
}rem`;
const TAB_GRID_STYLE = { minHeight: TAB_HEIGHT_REM };

watch(
  ampEnvelope,
  cfg => {
    synth.ampEnvelope = cfg;
  },
  { deep: true },
);

watch(
  filterEnvelope,
  cfg => {
    synth.filterEnvelope = cfg;
  },
  { deep: true },
);

const selectedLfo = ref('0');
const activeLfo = computed(() => lfoConfigs[Number(selectedLfo.value)]!);

watch(
  activeLfo,
  cfg => {
    synth.setLfoConfiguration(Number(selectedLfo.value) as LfoIndex, cfg);
  },
  { deep: true },
);

let osc1 = reactive({ ...synth.oscillatorConfigs[0] });
let osc2 = reactive({ ...synth.oscillatorConfigs[1] });
let osc3 = reactive({ ...synth.oscillatorConfigs[2] });

// UI-only state; lives here so it survives tab switches. Never sent to the engine.
let oscUi1 = reactive(createOscillatorUiState());
let oscUi2 = reactive(createOscillatorUiState());
let oscUi3 = reactive(createOscillatorUiState());

watch(cutoff, newCutoff => {
  synth.filterCutOff = newCutoff;
});

watch(resonance, newResonance => {
  const q = 0.5 * Math.pow(40, newResonance);
  synth.filterQ = q;
});

watch(envAmount, newEnvAmount => {
  synth.filterEnvAmount = newEnvAmount * 9600;
});

watch(tracking, newTracking => {
  synth.filterKeyTrack = newTracking;
});

watch(filterType, newType => {
  synth.filterType = newType;
});

watch(osc1, newOsc1 => {
  synth.setOscillatorConfiguration(0, newOsc1);
});
watch(osc2, newOsc2 => {
  synth.setOscillatorConfiguration(1, newOsc2);
});
watch(osc3, newOsc3 => {
  synth.setOscillatorConfiguration(2, newOsc3);
});

watch(waveshaperDistortion, value => {
  synth.distortionAmount = value;
});
watch(waveshaperDrive, value => {
  synth.waveshaperDrive = value;
});
watch(waveshaperType, value => {
  synth.waveshaperType = value;
});
</script>
