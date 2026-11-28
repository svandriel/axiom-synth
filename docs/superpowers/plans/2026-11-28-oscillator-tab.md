# Oscillator Tab Rework Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the three oscillator cards with three full-width prototype-style VCO strips, adding generic `Slider`, `Stepper`, `WaveformDisplay` and `PowerButton` components.

**Architecture:** Generic controls are built first as isolated components, then `OscillatorPanel.vue` is rewritten in place to compose them. UI-only state (power, engine, engine knob values) lives in `Synth.vue` and is passed via `v-model:ui`; it is never sent to the engine.

**Tech Stack:** Vue 3 (`<script setup lang="ts">`), Tailwind CSS v4 (config in `app/src/style.css`), canvas 2D, pnpm workspaces.

**Spec:** `docs/superpowers/specs/2026-11-28-oscillator-tab-design.md` (read it; it is the authority).

## Global Constraints

- Branch `feature/tabs`. Never commit to `main`. Never commit anything under `.superpowers/`.
- No tests are added (explicit user decision). Do not add test tooling.
- No audio/engine changes. Do not touch `packages/`. Do not change `OscillatorConfig`, the `watch` bridges, or any engine call in `Synth.vue`.
- Keep the current neumorphic visual language (`shadow-in-xs`, `shadow-out-sm`, theme color tokens, dark variants). Do not copy prototype CSS.
- No magic numbers: every literal with meaning gets a named constant.
- No `as` type assertions in production code (`as const` is fine). `import type` for type imports.
- Prettier style: singleQuote, trailingComma all, arrowParens avoid, printWidth 80, Tailwind class sorting. Run `pnpm format` before each commit.
- Comments only where behavior is not obvious.
- Existing precedent to follow: `Knob.vue` (pointer capture, `touch-none`, dblclick reset, `defineModel`, props naming `from/to/default/tickSize/format/disabled/label`), `Toggle.vue`, `Panel.vue`.
- Colors that are read in JS (canvas) must be read at draw time from CSS variables (theme can change), not once at setup.
- Verification for every task: `pnpm build` and `pnpm lint` both pass.

## Review Focus

- Layout never shifts when engine, unison voices, or power change: unison group, engine slots, and tab content keep their size.
- Slider works with touch (`touch-action: none`) inside a horizontally scrolling container, and with keyboard arrows.
- Slider with `tickSize` always emits snapped values; without `tickSize` emits continuous values; values are clamped to `from..to`.
- Engine knob values are stored per engine (switching SYNC to PD and back keeps SYNC's values); CLASSIC shows no knobs but keeps its reserved space.
- UI state survives a tab round trip (it lives in `Synth.vue`, not in the panel).
- Waveform display redraws on waveform, unison voices, engine, and theme change; correct size on remount.

---

### Task 1: Slider

**Model:** openrouter/anthropic/claude-sonnet-5.5

**Files:**

- Create: `app/src/components/Slider.vue`

**Interfaces:**

- Produces: `Slider` with props `{ label: string; from?: number (default 0); to?: number (default 1); default?: number (default 0); tickSize?: number; format?: (value: number) => string; disabled?: boolean }` and `defineModel<number>({ required: true })`. Default slot is not needed. It must render tick marks when `tickSize` is set, and expose enough positioning that a parent can align content (e.g. glyph icons) above each stop: the component's root must use a documented inner horizontal padding constant so stop `i` of `n` sits at the same percentage position as the parent's own aligned elements (parent will use the same percentage layout: `left = i / (stops - 1) * 100%` within the same padded width). Also export a named constant `SLIDER_INSET_PX` from a plain `<script lang="ts">` block (non-setup) in the same file for parents to use for matching padding.

- [ ] **Step 1:** Create `Slider.vue`: a horizontal track (inset neumorphic groove), accent-colored fill from the left to the thumb, a thumb, optional tick marks, `role="slider"` with `aria-valuemin/max/now`, `aria-label`, `tabindex="0"`.
- [ ] **Step 2:** Pointer handling: `pointerdown` on the track sets the value from the pointer x and captures the pointer; `pointermove` while captured updates; `pointerup/cancel/lostpointercapture` releases. Root has `touch-none`. When `tickSize` is set, snap to `from + round((v - from) / tickSize) * tickSize` and clamp; otherwise continuous and clamped. Ignore all input when `disabled`.
- [ ] **Step 3:** Keyboard: ArrowLeft/ArrowRight (and Down/Up) step by `tickSize` or by 1/100 of the range (1/1000 with Shift when continuous); Home/End go to the ends. `dblclick` resets to `default`.
- [ ] **Step 4:** `disabled` renders at `opacity-50` and a `cursor-not-allowed`-style cue, matching `Knob.vue`.
- [ ] **Step 5:** `pnpm build` and `pnpm lint`; `pnpm format`; commit `git add app/src/components/Slider.vue && git commit -m "feat(osc): add horizontal Slider with discrete ticks"`.

---

### Task 2: Stepper

**Model:** openrouter/openai/gpt-6-luna

**Files:**

- Create: `app/src/components/Stepper.vue`

**Interfaces:**

- Produces: `Stepper` with props `{ label: string; from: number; to: number; default?: number (default from); format?: (value: number) => string (default `${value}`); disabled?: boolean }` and `defineModel<number>({ required: true })`.

- [ ] **Step 1:** Create `Stepper.vue`: a small uppercase label (`text-2xs`, same style as `Knob` labels), below it an inset field `shadow-in-xs dark:shadow-in-xs-dark rounded-md` containing a `−` button, the formatted value (centered, `font-mono text-xs`, `min-w` wide enough for `16 voices`), and a `+` button. Buttons are real `<button type="button">` with `aria-label` `Decrease <label>` / `Increase <label>`; they clamp to `from..to` and are disabled at the ends (muted, not removed).
- [ ] **Step 2:** `dblclick` on the value resets to `default`. No mouse-wheel handling. `disabled` prop dims to `opacity-50` and disables the buttons.
- [ ] **Step 3:** `pnpm build`, `pnpm lint`, `pnpm format`; commit `git add app/src/components/Stepper.vue && git commit -m "feat(osc): add Stepper"`.

---

### Task 3: PowerButton and vertical Toggle

**Model:** openrouter/openai/gpt-6-luna

**Files:**

- Create: `app/src/components/PowerButton.vue`
- Modify: `app/src/components/Toggle.vue`

**Interfaces:**

- Produces: `PowerButton` with `defineModel<boolean>({ required: true })`, default slot for the label text, `aria-pressed`. `Toggle` gains optional prop `vertical?: boolean` (default `false`) and optional `disabled?: boolean`; existing usages must render exactly as before.

- [ ] **Step 1:** `PowerButton.vue`: a `<button type="button">` with an LED dot and the slot label (`font-mono uppercase`), inset neumorphic look like `TabItem.vue` buttons; when on, the LED uses accent colors with a glow (use `--color-accent-*` tokens, include dark variant). Clicking toggles the model.
- [ ] **Step 2:** `Toggle.vue`: when `vertical` is true, stack the segment buttons in a column (`flex-col`) instead of a row; width fits the widest label. When `disabled`, buttons ignore clicks and dim. Do not change any default styling.
- [ ] **Step 3:** `pnpm build`, `pnpm lint`, `pnpm format`; commit `git add app/src/components/PowerButton.vue app/src/components/Toggle.vue && git commit -m "feat(osc): add PowerButton and vertical Toggle"`.

---

### Task 4: Waveform sampling util and WaveformDisplay

**Model:** openrouter/anthropic/claude-sonnet-5.5

**Files:**

- Create: `app/src/utils/waveform.ts` (export from `app/src/utils/index.ts` barrel)
- Create: `app/src/components/WaveformDisplay.vue`

**Interfaces:**

- Produces: `waveformSample(type: WaveFormType, phase: number): number` returning -1..1 for `phase` in 0..1 (saw rising, sine, square 50%, triangle). `WaveFormType` comes from `@axiom/audio-engine`.
- Produces: `WaveformDisplay` props `{ waveform: WaveFormType; unisonVoices: number; unisonDetune: number; engineLabel: string; waveformLabel: string; dimmed?: boolean }`.

- [ ] **Step 1:** `waveform.ts`: implement `waveformSample` plus named constants; no DOM, no engine imports besides the type.
- [ ] **Step 2:** `WaveformDisplay.vue`: inset panel (`shadow-in-sm`, rounded, `bg-primary-600 dark:bg-primary-800` like `ScopePanel`) containing a canvas filling it and absolutely positioned text overlays: `engineLabel` top-left, `waveformLabel` top-right (accent), and `┈ UNISON` bottom-right (accent2) only when `unisonVoices > 1`. Fixed height constant (about 120px); width fills the parent with a minimum width constant.
- [ ] **Step 3:** Draw two periods of the waveform: faint vertical grid (8 divisions) and center line, a soft glow plus bright line in accent for the main trace, and when `unisonVoices > 1` two thinner ghost traces in the `accent2` color with a small phase/frequency offset derived from `unisonDetune` (offset magnitude is a named constant; purely cosmetic). Read colors from CSS variables at draw time via `getComputedStyle(document.documentElement)`.
- [ ] **Step 4:** Redraw (no rAF loop) on prop change, canvas resize (use `ResizeObserver`, honor `devicePixelRatio`), and theme change (observe the `dark` class on `document.documentElement` with a `MutationObserver`, disconnect on unmount). First draw after mount must use the laid-out size.
- [ ] **Step 5:** `pnpm build`, `pnpm lint`, `pnpm format`; commit `git add app/src/utils app/src/components/WaveformDisplay.vue && git commit -m "feat(osc): add WaveformDisplay and waveform sampling util"`.

---

### Task 5: Oscillator UI types and engine knobs

**Model:** openrouter/openai/gpt-6-luna

**Files:**

- Create: `app/src/types/oscillator-ui.ts` (export from `app/src/types/index.ts`)
- Create: `app/src/components/OscillatorEngineKnobs.vue`

**Interfaces:**

- Produces (`oscillator-ui.ts`):

```ts
export type OscillatorEngineId = 'classic' | 'sync' | 'pd' | 'spec';
export type OscillatorEngineParams = [number, number, number];
export type OscillatorUiState = {
  on: boolean;
  engine: OscillatorEngineId;
  engineParams: Record<'sync' | 'pd' | 'spec', OscillatorEngineParams>;
};
export function createOscillatorUiState(): OscillatorUiState; // defaults below
export const OSCILLATOR_ENGINES: Array<{
  id: OscillatorEngineId;
  label: string;
}>; // CLASSIC SYNC PD SPEC
```

Defaults: `on: true`, `engine: 'classic'`, `sync [0.55, 0.72, 0.3]`, `pd [0.22, 0.5, 0.8]`, `spec [0.5, 0.4, 0.7]`.

- Produces (`OscillatorEngineKnobs.vue`): props `{ engine: OscillatorEngineId }`, `defineModel<OscillatorUiState['engineParams']>({ required: true })`. Always renders a fixed-width, fixed-height container sized for three knobs. `classic` renders nothing inside the container (space kept). For `sync`/`pd`/`spec` renders three `Knob`s (stored value 0..1, `from 0`, `to 1`, `showValue` true) with these labels and formats:
  - sync: `RATIO` `(1 + 7 * v).toFixed(2) + '×'` default 0.55; `AMOUNT` percent default 0.72; `SMOOTH` percent default 0.3
  - pd: `BEND` `v.toFixed(2)` default 0.22; `SKEW` bipolar percent `(v >= 0.5 ? '+' : '') + round((v - 0.5) * 200) + '%'` default 0.5, `bipolar`-style arc as `Knob` supports; `MIX` percent default 0.8
  - spec: `TILT` `round((v - 0.5) * 24) + ' dB'` default 0.5; `SHIFT` `'H' + round(1 + v * 15)` default 0.4; `MIX` percent default 0.7
  - percent means `round(v * 100) + '%'`; reuse `fractionDisplay` from `../utils` if it renders 0.72 as `72%`, otherwise add a util.

- [ ] **Step 1:** Create the types file and barrel export. Include the exact defaults; `createOscillatorUiState` returns fresh arrays each call.
- [ ] **Step 2:** Create `OscillatorEngineKnobs.vue` as specified, with one data table of knob definitions per engine (label, format, default) as module constants, and a `v-for` over the active engine's definitions. Keys must include the engine id so switching engines does not reuse knob instances.
- [ ] **Step 3:** `pnpm build`, `pnpm lint`, `pnpm format`; commit `git add app/src/types app/src/components/OscillatorEngineKnobs.vue && git commit -m "feat(osc): add UI-only oscillator state and engine knobs"`.

---

### Task 6: Rewrite OscillatorPanel and wire Synth.vue

**Model:** openrouter/anthropic/claude-sonnet-5.5

**Files:**

- Modify: `app/src/components/OscillatorPanel.vue` (rewrite)
- Modify: `app/src/components/Synth.vue` (template for `#oscillators` slot, add three UI-state reactives and their `v-model:ui` bindings; nothing else)

**Interfaces:**

- Consumes: `Slider` (Task 1), `Stepper` (Task 2), `PowerButton`, vertical `Toggle` (Task 3), `waveformSample` and `WaveformDisplay` (Task 4), `OscillatorUiState`, `createOscillatorUiState`, `OSCILLATOR_ENGINES`, `OscillatorEngineKnobs` (Task 5), existing `Knob`, `dbDisplay`, `semiDisplay`.
- Produces: `OscillatorPanel` props `{ label?: string }`, models `OscillatorConfig` (default model) and `ui: OscillatorUiState` (`defineModel<OscillatorUiState>('ui', { required: true })`).

- [ ] **Step 1:** Rewrite `OscillatorPanel.vue` per the spec's five groups (identity, display, WAVE, pitch, unison), separated by vertical dividers. Root is a card using the existing `panel` utility, a flex row with a named minimum width constant (aim: fits the ~1100px content width without scrolling; tune sizes accordingly) inside a wrapper with `overflow-x-auto`.
- [ ] **Step 2:** Identity: `PowerButton` with `ui.on`, label text from the `label` prop uppercased; gain `Knob` (`from 0`, `to 2`, `default 1`, `dbDisplay`, value visible).
- [ ] **Step 3:** WAVE: header (`WAVE`, current waveform name in accent), glyph row aligned to the slider stops (small inline SVG paths generated from `waveformSample`; highlight the current one), `Slider` with `from 0 to 3 tickSize 1 default 0`. Map slider index to `WaveFormType` via a module-level ordered array `['sawtooth', 'sine', 'square', 'triangle']`, reading/writing `modelValue.waveform` through a computed. Engine selector: vertical `Toggle` bound to `ui.engine` (values from `OSCILLATOR_ENGINES`) with a short "UI only" cue (`title` plus a tiny caption). Beside it `OscillatorEngineKnobs` bound to `ui.engineParams` and `ui.engine`.
- [ ] **Step 4:** Pitch: `Stepper` OCT (`-4..4`, default 0, `semiDisplay`), `Stepper` SEMI (`-11..11`, default 0, `semiDisplay`), detune `Knob` (`-50..50`, default 0, bipolar as today). Detune unit: check how the engine uses `detune` in `packages/audio-engine` / `packages/axiom-synth/src/axiom-synth.ts`; if it is cents show `N ct`, otherwise keep `percentageDisplay`. Record the finding in the commit body.
- [ ] **Step 5:** Unison: `Stepper` (`1..16`, default 1, format `1 voice` / `N voices`) writing `modelValue.unison.voices`; three `accent2` `Knob`s (detune `0..50`, depth `0..1`, blend `0..1` with the same defaults as today), `disabled` when voices is 1, using the existing `unisonDisabled` computed. They stay in place; no `v-if`.
- [ ] **Step 6:** Display: `WaveformDisplay` with `waveform`, `unisonVoices`, `unisonDetune`, `engineLabel` (`ui.engine` uppercased) and `waveformLabel`. When `!ui.on`, add dimming (`opacity-40` with a transition) to every group except identity; do not alter the model.
- [ ] **Step 7:** `Synth.vue`: in the `#oscillators` slot render the three panels in a single column (`grid grid-cols-1 gap-3`, remove `lg:grid-cols-3`). Add `const oscUi = [reactive(createOscillatorUiState()), reactive(createOscillatorUiState()), reactive(createOscillatorUiState())]` (or three named consts) and bind `v-model:ui`. Do not add watchers for them.
- [ ] **Step 8:** `pnpm build`, `pnpm lint`, `pnpm format`; commit `git add app/src/components/OscillatorPanel.vue app/src/components/Synth.vue && git commit -m "feat(osc): rework oscillator tab into prototype-style VCO strips"`.

---

### Task 7: Visual comparison gate (orchestrator)

Not delegated to an implementer.

- [ ] **Step 1:** Run `pnpm dev` (port 4000). Open `docs/design/axiom-ui-v3.html` and the app OSC tab in the browser tool at the same viewport width; screenshot both.
- [ ] **Step 2:** Compare group by group: order, proportions, labels, dimmed states; confirm no layout jump when changing engine (all four), unison voices (1 to 2), and power; confirm horizontal scroll behavior at a narrow viewport and no console errors.
- [ ] **Step 3:** Write findings to the ledger. Anything that is a defect (not an accepted neumorphic difference) goes to one fix wave, then a scoped re-review.

---

## Execution order

1 through 6 sequentially (1 to 5 are independent of each other; they may run with a concurrent review of the previous task as before, never two implementers at once). Per-task review by claude-sonnet-5.5 against each brief. Then Task 7, then a whole-branch review on claude-opus-5.5 over the range from the current HEAD (`7f12591`), then the user tests manually.

## Self-review notes

- Spec coverage: Slider (T1), Stepper (T2), PowerButton and vertical Toggle (T3), WaveformDisplay (T4), UI state and engine knobs (T5), strip layout, WAVE section, pitch, unison, power dimming, responsive scroll, `Synth.vue` state (T6), visual gate (T7).
- Tab-unmount lesson applied: all UI state in `Synth.vue`.
