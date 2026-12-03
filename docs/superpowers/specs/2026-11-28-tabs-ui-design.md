# Tabs UI

Branch: `feature/tabs`. Reference prototype: `docs/design/axiom-ui-v3.html`.

## Intent

The tab bar in `Synth.vue` is decorative today: `selectedTab` is never read and all panels are visible at once. Make the tabs real. Group the existing panels into five tab sections that follow the prototype's information architecture. Keep the current neumorphic visual language. No new functionality, only moving things around, plus inert placeholders for sections the prototype has and the app does not.

## Goals

- `TabPanel` works like Nuxt UI `UTabs`: items declare an id, content comes from named slots, one slot per item.
- Five tabs: OSC, FILTER, MOD, FX, VOICE. Each shows one section.
- Scope and keyboard stay visible on every tab.
- Missing prototype sections appear as grayed-out, non-interactive placeholders.

## Non-goals

- No new audio features: no mod matrix, chorus, delay, reverb, voice/arp, master/output, presets behavior.
- No prototype visual language (flat bordered slate, fixed 1330px width, prototype fonts).
- No tests (user tests manually, by explicit decision).
- No tab badges, no tab sublabels, no scope source selector, no keyboard show/hide toggle, no CPU/voice stats.
- No refactor of `Synth.vue` watch bridges into a composable.

## Anti-goals

- Changing any audio behavior or engine call.
- Panel state resetting on tab switch (all state stays in `Synth.vue`).
- Placeholders that look interactive or take focus.

## Approaches considered

Mount strategy for inactive tabs:

- **A. `v-if`, lazy and unmount.** Chosen by user. Only the active section exists. Hidden canvas panels do no draw work. All panel state lives in `Synth.vue`, so nothing resets.
- B. `v-show`, mount all. Hidden canvases keep rendering unless paused per panel.
- C. `v-if` + `KeepAlive`. Needs activation hooks, hidden rAF loops return. Most moving parts.

## Design

### TabPanel (Nuxt UI style API)

```ts
export type TabItem = {
  id: string;
  label: string;
  icon?: IconName;
  slot?: string; // slot name, defaults to id
};
```

- `v-model: string` is the active item id (unchanged).
- Root renders the tab strip then the content area. Content area is the active item's named slot: `<slot :name="item.slot ?? item.id" :item="item" :index="index" />`. Only the active item's slot renders (`v-if` semantics via a single dynamic slot, not one per item).
- Unknown or unfilled slot renders nothing.
- Strip column count must not use a runtime-built Tailwind class (`'grid-cols-' + n` is a JIT hazard). Use an inline `grid-template-columns: repeat(n, minmax(0, 1fr))` style.
- Accessibility: strip has `role="tablist"`, `TabItem` uses `role="tab"` with `aria-selected` instead of `aria-pressed`, content wrapper has `role="tabpanel"`.
- `TabItem` keeps its look.

### Tab sections (in `Synth.vue`, as `#id` slot templates)

State and `watch` bridges stay in `Synth.vue`. Panels are placed directly inside the slot templates in simple responsive grids.

| Tab id        | Label  | Icon        | Content                                                                 |
| ------------- | ------ | ----------- | ----------------------------------------------------------------------- |
| `oscillators` | OSC    | oscillator  | `OscillatorPanel` x3                                                    |
| `filter`      | FILTER | filter      | `FilterPanel`, `WaveshaperPanel`                                        |
| `modulation`  | MOD    | modulation  | `EnvelopePanel`, `LfoPanel`, placeholder: Mod Matrix (full width)       |
| `effects`     | FX     | effects     | placeholders: Chorus, Delay, Reverb; placeholder: Signal Chain          |
| `voice`       | VOICE  | none (call) | placeholders: Play (mode, voices, glide, bend range, tune), Arpeggiator |

The current ids `filter-shape` and labels (Oscillators, Filter/Shape) change to match the prototype's five tabs. The VOICE tab has no icon because none exists; adding one is out of scope.

### Persistent area (outside the tab slots)

Below the tab content, in order: a row with `ScopePanel` and a placeholder Output panel (master, stereo meters), then `Keyboard`. `ScopePanel` is not tied to tab state.

Header: add a placeholder preset selector (`◂ name ▸`) next to the theme toggle, grayed out.

### Placeholder component

New `PlaceholderPanel.vue`, built on `Panel.vue`:

- `label` prop, plus a `controls` prop listing the planned control labels (e.g. `['RATE', 'DEPTH', 'MIX']`), rendered as disabled `Knob`s using the existing `disabled` prop with local dummy refs.
- Whole panel at 50% opacity, `inert` (no focus, no pointer events), `aria-disabled`.
- A small "coming soon" caption.

Unison controls in `OscillatorPanel` keep their current disabled behavior (prototype hides them; we keep disabling, per user).

## Calls made by the orchestrator (change if wrong)

- Tab bar stays under the header, not moved into it (prototype puts it in the top bar).
- Tab ids/labels renamed to the prototype's five.
- VOICE tab has no icon.
- Preset selector placeholder added to the header; tab sublabels and badges omitted.
- Panels placed in the slot templates in `Synth.vue`; no per-tab section components.

## Left to the builder

Exact grid classes and breakpoints per tab, placeholder caption copy, dummy Knob formatting.

## Verification

Manual by user. Orchestrator runs `pnpm build` and `pnpm lint` before declaring done.
