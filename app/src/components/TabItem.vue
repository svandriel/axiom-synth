<template>
  <button
    class="relative flex min-w-0 cursor-pointer flex-row items-center justify-center gap-1 px-2 pt-2 pb-3 font-sans text-xs font-medium tracking-widest uppercase select-none"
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
  /* Tab chrome metrics: every literal is named so intent is documented. */
  --tab-radius: 8px; /* top corners only, == rounded-t-lg */
  --tab-led-height: 3px; /* indicator line thickness */
  --tab-led-inset: 14px; /* LED stops short of the tab sides */
  --tab-led-blur: 10px; /* near halo */
  --tab-led-spill: 18px; /* far spill over the rail */
  --tab-press: 1px; /* travel of the pressed state */
  --tab-lift: 12px; /* accent pool under an active tab */

  border-radius: var(--tab-radius) var(--tab-radius) 0 0;
  background-color: var(--color-primary-100);
  color: var(--color-primary-600);
  box-shadow:
    1px 1px 1px var(--color-farside),
    -1px -1px 1px var(--color-nearside),
    inset 0 1px 0 color-mix(in srgb, var(--color-white) 65%, transparent);
  transition:
    color 150ms,
    background-color 150ms;
  -webkit-touch-callout: none;
}

/* Always mounted, only lit on the active tab: fades instead of popping. */
button::after {
  content: '';
  position: absolute;
  left: var(--tab-led-inset);
  right: var(--tab-led-inset);
  bottom: 0;
  height: var(--tab-led-height);
  border-radius: var(--tab-led-height) var(--tab-led-height) 0 0;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(
    90deg,
    var(--color-accent-400),
    var(--color-accent-300) 50%,
    var(--color-accent-400)
  );
  box-shadow:
    0 0 3px var(--color-accent-300),
    0 0 var(--tab-led-blur) var(--color-accent-400),
    0 0 var(--tab-led-spill)
      color-mix(in srgb, var(--color-accent-500) 55%, transparent);
  transition: opacity 150ms;
}

button:not(.active):hover {
  color: var(--color-primary-700);
  background-color: var(--color-primary-50);
}

button.active {
  color: var(--color-accent-700);
  background-color: color-mix(
    in srgb,
    var(--color-accent-300) 16%,
    var(--color-primary-50)
  );
  box-shadow:
    1px 1px 1px var(--color-farside),
    -1px -1px 1px var(--color-nearside),
    inset 0 1px 0 color-mix(in srgb, var(--color-white) 80%, transparent),
    0 2px var(--tab-lift)
      color-mix(in srgb, var(--color-accent-400) 32%, transparent);
}

button.active::after {
  opacity: 1;
}

button:focus-visible {
  /* outline replaces the UA ring; box-shadow on .active is preserved.
     outline also works in forced-colors / Windows High Contrast mode. */
  outline: 2px solid var(--color-accent-600);
  outline-offset: 2px;
}

button:not(.active):active {
  transform: translateY(var(--tab-press));
  background-color: var(--color-primary-200);
  box-shadow: var(--shadow-in-xs);
}

@variant dark {
  button {
    color: var(--color-primary-300);
    background-color: color-mix(
      in srgb,
      var(--color-primary-600) 30%,
      var(--color-primary-700)
    );
    box-shadow:
      1px 1px 1px var(--color-farside-dark),
      -1px -1px 1px var(--color-nearside-dark),
      inset 0 1px 0
        color-mix(in srgb, var(--color-primary-400) 32%, transparent);
  }

  button:not(.active):hover {
    color: var(--color-primary-100);
    background-color: color-mix(
      in srgb,
      var(--color-primary-500) 35%,
      var(--color-primary-700)
    );
  }

  button:not(.active):active {
    background-color: var(--color-primary-700);
    box-shadow: var(--shadow-in-xs-dark);
  }

  button.active {
    color: var(--color-accent-200);
    background-color: color-mix(
      in srgb,
      var(--color-accent-500) 12%,
      var(--color-primary-600)
    );
    box-shadow:
      1px 1px 1px var(--color-farside-dark),
      -1px -1px 1px var(--color-nearside-dark),
      inset 0 1px 0
        color-mix(in srgb, var(--color-primary-400) 40%, transparent),
      0 2px var(--tab-lift)
        color-mix(in srgb, var(--color-accent-500) 30%, transparent);
  }

  button.active::after {
    background: linear-gradient(
      90deg,
      var(--color-accent-500),
      var(--color-accent-300) 50%,
      var(--color-accent-500)
    );
    box-shadow:
      0 0 3px var(--color-accent-300),
      0 0 var(--tab-led-blur) var(--color-accent-400),
      0 0 var(--tab-led-spill)
        color-mix(in srgb, var(--color-accent-500) 70%, transparent);
  }

  button:focus-visible {
    outline: 2px solid var(--color-accent-400);
    outline-offset: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  button,
  button::after {
    transition: none;
  }

  button:not(.active):active {
    transform: none;
  }
}
</style>
