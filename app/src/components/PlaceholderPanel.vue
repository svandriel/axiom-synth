<template>
  <Panel
    :label="label"
    :height-units="heightUnits"
    class="opacity-50 select-none"
    inert
    aria-disabled="true"
  >
    <div v-if="controls.length" class="flex flex-row flex-wrap gap-4">
      <Knob
        v-for="control in controls"
        :key="control"
        v-model="placeholderValue"
        :label="control"
        size="sm"
        :disabled="true"
        :show-value="false"
      />
    </div>
    <div class="mt-3 text-2xs uppercase">Coming soon</div>
  </Panel>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Knob from './Knob.vue';
import Panel from './Panel.vue';

withDefaults(
  defineProps<{
    label: string;
    controls?: string[];
    heightUnits?: number;
  }>(),
  {
    controls: () => [],
  },
);

const placeholderValue = ref(0);
</script>
