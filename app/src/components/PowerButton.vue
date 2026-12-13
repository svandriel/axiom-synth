<template>
  <button
    type="button"
    class="flex cursor-pointer flex-row items-center gap-3 rounded-lg px-3 py-1.5 font-mono text-xs text-primary-400 uppercase shadow-in-xs transition-colors duration-150 hover:bg-primary-300 dark:shadow-in-xs-dark dark:hover:bg-primary-800"
    :class="{ active: model }"
    :aria-pressed="model"
    @click="model = !model"
  >
    <span class="led h-2 w-2 rounded-full bg-primary-400"></span>
    <span class="label transition-transform duration-150"><slot /></span>
  </button>
</template>

<script setup lang="ts">
const model = defineModel<boolean>({ required: true });
</script>

<style scoped>
@reference 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));

button {
  --led-glow-size: 6px;

  background-image: linear-gradient(
    135deg,
    color-mix(in srgb, var(--color-primary-800) 15%, transparent),
    color-mix(in srgb, var(--color-primary-700) 0%, transparent)
  );
}

button.active {
  color: var(--color-accent-600);
  background-color: color-mix(
    in srgb,
    var(--color-accent-400) 10%,
    transparent
  );
  box-shadow:
    inset 2px 2px 3px
      color-mix(in srgb, var(--color-accent-300) 70%, transparent),
    inset -2px -2px 3px
      color-mix(in srgb, var(--color-accent-300) 70%, transparent);
  outline: 1px solid var(--color-accent-600);
}

button.active .led {
  background-color: var(--color-accent-500);
  box-shadow: 0 0 var(--led-glow-size) var(--color-accent-500);
}

@variant dark {
  button.active {
    color: var(--color-accent-400);
    background-color: color-mix(
      in srgb,
      var(--color-accent-700) 10%,
      transparent
    );
    box-shadow:
      inset 2px 2px 3px
        color-mix(in srgb, var(--color-accent-700) 70%, transparent),
      inset -2px -2px 3px
        color-mix(in srgb, var(--color-accent-700) 70%, transparent);
    outline: 1px solid var(--color-accent-400);
  }

  button.active .led {
    background-color: var(--color-accent-400);
    box-shadow: 0 0 var(--led-glow-size) var(--color-accent-400);
  }
}

button:active .label {
  transform: translateY(2px);
}
</style>
