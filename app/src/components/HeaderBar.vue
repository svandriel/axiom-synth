<template>
  <div class="flex items-center justify-between">
    <h1 class="text-3xl tracking-tighter">
      <span class="">axiom&nbsp;</span>
      <span class="text-accent-600">xs</span>
      <span>&nbsp;</span>
      <span class="text-primary-400 dark:text-primary-500">&raquo;</span>
      <span>&nbsp;</span>
      <span class="">poly</span>
    </h1>
    <div class="flex items-center gap-3">
      <div
        inert
        aria-disabled="true"
        class="rounded-lg px-3 py-2 font-mono text-xs uppercase opacity-50 shadow-in-xs select-none dark:shadow-in-xs-dark"
      >
        &#9666; Init Patch &#9656;
      </div>
      <Toggle
        :values="[
          { id: 'dark', label: 'Dark' },
          { id: 'light', label: 'Light' },
        ]"
        v-model="themeMode"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useThemeMode } from '../composables/use-theme-mode.ts';
import Toggle from './Toggle.vue';

const themeMode = useThemeMode();
</script>
