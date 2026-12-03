# Fixed-height Tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all five tab sections exactly 12 columns × 3 panel-units high, add a filter response graph, split the envelope panel, and keep scope/keyboard stationary.

**Architecture:** `Panel` owns a fixed height derived from an integer unit prop and a named `10rem` base; `Synth.vue` composes tabs in a 12-column grid whose panel unit spans total three. Real panels get a `heightUnits` pass-through; missing sections use `PlaceholderPanel` or empty grid space.

**Tech Stack:** Vue 3 SFCs, TypeScript strict, Tailwind CSS 4, canvas rendering helpers, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-03-fixed-height-tabs-design.md`

## Global Constraints

- Work on `feature/tabs`; keep existing uncommitted edits. No commits unless asked.
- `Panel` top row appears only when `label` or `top-right` slot exists; no top gap otherwise.
- `heightUnits` is a positive integer only. Height must be `heightUnits * 10rem + (heightUnits - 1) * 0.75rem` so multi-unit panels align with stacked 1-unit rows plus `gap-3` gutters.
- Grid width is 12 columns. Every tab's panel heights sum to exactly 3 units.
- No magic numbers: named constants for meaningful literals.
- No `as` assertions in production code; `import type` for type-only imports.
- Prettier formatting (`pnpm lint`), Vue type-check (`pnpm build`).
- New behavior needs automated tests; the earlier tabs spec's manual-only exception applies to component visuals, not pure helpers.

## Review Focus

- Non-integer, zero, and negative `heightUnits` must be rejected; test the validator helper.
- OSC must render one `Panel` per strip with no top row and no leading margin.
- Filter graph must distinguish LP12 from LP24 above cutoff; test the response helper.
- Envelope split must keep amp and filter configs independent across tab switches.
- Tab switching must not change the total content height; manual browser check.

## File ownership

| Task | Owns                                                                                                                                                                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `app/src/utils/panel.ts`, its test, `app/src/components/Panel.vue`, `OscillatorPanel.vue`, `LfoPanel.vue`, `WaveshaperPanel.vue`, `PlaceholderPanel.vue`, `app/package.json` only if needed for first test runner |
| 2    | `app/src/utils/filter-response.ts`, its test, `app/src/components/FilterResponseDisplay.vue`, `FilterPanel.vue`                                                                                                   |
| 3    | `app/src/components/EnvelopePanel.vue`, `Synth.vue`                                                                                                                                                               |

Task 1 introduces the shared `heightUnits` prop contract. Tasks 2 and 3 can start after Task 1's interface is fixed; they do not edit Task 1 files.

---

### Task 1: Panel unit API and oscillator root

**Files:**

- Create: `app/src/utils/panel.ts`, `app/src/utils/panel.test.ts`
- Modify: `app/src/components/Panel.vue`, `app/src/components/OscillatorPanel.vue`, `app/src/components/LfoPanel.vue`, `app/src/components/WaveshaperPanel.vue`, `app/src/components/PlaceholderPanel.vue`
- Modify if app has no test runner: `app/package.json`, `pnpm-lock.yaml`

**Interfaces:**

- Produces: `PANEL_UNIT_REM = 10`, `isValidHeightUnits(value: unknown): boolean`, `panelHeightRem(units: number): number`.
- Produces: `Panel` props `label?: string`, `heightUnits?: number`.
- Produces: `LfoPanel`, `WaveshaperPanel`, `PlaceholderPanel` accept `heightUnits?: number` and pass it to `Panel`.

- [ ] **Step 1: Write failing tests for unit helpers** — valid 1/2/3, reject 0, negative, fractional, NaN; height is `units * 10`.
- [ ] **Step 2: Run `pnpm test` and watch the tests fail** because the helper module is missing.
- [ ] **Step 3: Implement `app/src/utils/panel.ts`** with named constants and no assertions.
- [ ] **Step 4: Run `pnpm test` and watch them pass.**
- [ ] **Step 5: Update `Panel.vue`** — runtime prop validator using `isValidHeightUnits`; inline `height: panelHeightRem(units)rem`; conditional top row; when height is set, fixed-height flex column with scrollable content.
- [ ] **Step 6: Rebuild `OscillatorPanel.vue`** as one `Panel :height-units="1"` with no label/top-right, strip content directly inside.
- [ ] **Step 7: Add `heightUnits` pass-through** to `LfoPanel`, `WaveshaperPanel`, `PlaceholderPanel`.
- [ ] **Step 8: Verify** `pnpm test`, `pnpm build`, `pnpm lint`.

### Task 2: Filter response graph

**Files:**

- Create: `app/src/utils/filter-response.ts`, `app/src/utils/filter-response.test.ts`, `app/src/components/FilterResponseDisplay.vue`
- Modify: `app/src/components/FilterPanel.vue`

**Interfaces:**

- Consumes: `Panel` from Task 1.
- Produces: `filterResponseDb(type: FilterType, cutoffHz: number, resonance: number, x: number): number` where `x` is normalized log-frequency 0..1.
- Produces: `<FilterResponseDisplay :type :cutoff :resonance />`.
- Produces: `FilterPanel` props `label?: string`, `heightUnits?: number`.

- [ ] **Step 1: Write failing tests** — LP24 attenuates more than LP12 above cutoff; HP24 attenuates more than HP12 below cutoff; bandpass peaks near cutoff; notch attenuates near cutoff; higher resonance raises the cutoff-region peak.
- [ ] **Step 2: Run `pnpm test` and watch them fail** because the helper is missing.
- [ ] **Step 3: Implement `filter-response.ts`** using named constants for 20 Hz..20 kHz range, slope exponents (12 dB → exponent 2, 24 dB → exponent 4), resonance bump, dB display bounds. No `as` assertions.
- [ ] **Step 4: Run `pnpm test` and watch them pass.**
- [ ] **Step 5: Implement `FilterResponseDisplay.vue`** — canvas with grid and response curve, redraw on prop change and resize, following `WaveshaperPanel` canvas patterns.
- [ ] **Step 6: Redesign `FilterPanel.vue`** — 1-unit `Panel`, type toggle top-right, knobs compact enough to leave room for the graph; add `heightUnits` pass-through.
- [ ] **Step 7: Verify** `pnpm test`, `pnpm build`, `pnpm lint`.

### Task 3: Envelope split and tab layouts

**Files:**

- Modify: `app/src/components/EnvelopePanel.vue`, `app/src/components/Synth.vue`

**Interfaces:**

- Consumes: `heightUnits` props from Task 1/2.
- Produces: `EnvelopePanel` props `label: string`, `heightUnits?: number`; single `defineModel<EnvelopeConfig>({ required: true })`; no `selected` model and no toggle.

- [ ] **Step 1: Refactor `EnvelopePanel.vue`** — replace Amp/Filter selector with explicit label, bind directly to one config, keep graph and knobs, add `heightUnits` pass-through.
- [ ] **Step 2: Update `Synth.vue` tab slots to `grid grid-cols-12 gap-3`** with these spans and unit heights:
  - OSC: VCO1/VCO2/VCO3 `col-span-12` 1 unit each.
  - FILTER: FilterPanel `col-span-6` 1 unit, WaveshaperPanel `col-span-6` 1 unit; rows 2–3 empty.
  - MOD: Amp Envelope `col-span-6` 1 unit, Filter Envelope `col-span-6` 1 unit, LFO `col-span-6` 2 units, Mod Matrix placeholder `col-span-6` 2 units.
  - FX: Chorus/Delay/Reverb `col-span-4` 1 unit each, Signal Chain `col-span-12` 1 unit, new full-width 1-unit empty placeholder.
  - VOICE: Play/Arpeggiator `col-span-6` 1 unit each, new full-width 2-unit empty placeholder.
- [ ] **Step 3: Remove `selectedEnvelope`** and its bindings; keep `ampEnvelope`/`filterEnvelope` reactive configs and watchers.
- [ ] **Step 4: Verify** `pnpm test`, `pnpm build`, `pnpm lint`; then manual browser check of tab heights.
