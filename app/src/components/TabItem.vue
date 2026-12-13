<template>
  <button
    class="flex min-w-0 cursor-pointer flex-row items-center justify-center gap-3 rounded-lg p-3 font-mono text-sm text-primary-600 uppercase shadow-in-xs transition-colors duration-150 select-none hover:bg-primary-300 dark:text-primary-300 dark:shadow-in-xs-dark dark:hover:bg-primary-800"
    :class="{ active }"
    @click="$emit('click')"
    :aria-selected="active"
    :aria-label="ariaLabel"
    role="tab"
    :id="id"
    :aria-controls="ariaControls"
    :aria-posinset="ariaPosinset"
    :aria-setsize="ariaSetsize"
    :tabindex="tabindex"
  >
    <Icon v-if="icon" :name="icon" size="md" aria-hidden="true" />
    <div class="label min-w-0 truncate">
      {{ label }}
    </div>
  </button>
</template>
<script setup lang="ts">
import Icon, { type IconName } from './Icon.vue';
import { withDefaults } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    active?: boolean;
    icon?: IconName;
    id?: string;
    ariaLabel?: string;
    ariaControls?: string;
    ariaPosinset?: number;
    ariaSetsize?: number;
    tabindex?: number;
  }>(),
  { tabindex: -1 },
);

defineEmits<{
  (e: 'click'): void;
}>();
</script>

<style scoped>
@reference 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));

button {
  background-image: linear-gradient(
    135deg,
    color-mix(in srgb, var(--color-primary-800) 20%, transparent),
    color-mix(in srgb, var(--color-primary-700) 10%, transparent)
  );
  -webkit-touch-callout: none;
}

button.active {
  color: var(--color-accent-600);
  background-color: color-mix(
    in srgb,
    var(--color-accent-400) 15%,
    transparent
  );
  box-shadow:
    inset 2px 2px 3px
      color-mix(in srgb, var(--color-accent-300) 70%, transparent),
    inset -2px -2px 3px
      color-mix(in srgb, var(--color-accent-300) 70%, transparent);
  font-weight: 600;
}

button:focus-visible {
  box-shadow:
    var(--shadow-out-xs),
    0 0 0 3px var(--color-accent-600);
}

button:active {
  transform: translateY(1px);
  background-color: color-mix(
    in srgb,
    var(--color-primary-800) 12%,
    transparent
  );
}

@variant dark {
  button.active {
    color: var(--color-accent-400);
    background-color: color-mix(
      in srgb,
      var(--color-accent-700) 25%,
      var(--color-primary-800)
    );
    box-shadow:
      inset 2px 2px 3px
        color-mix(in srgb, var(--color-primary-300) 50%, transparent),
      inset -2px -2px 3px var(--color-primary-900);
    font-weight: 600;
  }

  button:focus-visible {
    box-shadow:
      var(--shadow-out-xs-dark),
      0 0 0 3px var(--color-accent-600);
  }

  button:active {
    transform: translateY(1px);
    background-color: color-mix(
      in srgb,
      var(--color-accent-900) 12%,
      transparent
    );
  }
}
</style>
