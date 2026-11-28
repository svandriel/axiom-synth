# VCO Strip Spacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the VCO strip real spacing: slimmer power button with a gap to gain, 8px gaps between engine knobs and between unison knobs, engine selector as a 2x2 grid on its own row.

**Architecture:** Template/props changes only across four components; no new components, no state or engine changes.

**Tech Stack:** Vue 3, Tailwind CSS v4, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-28-oscillator-strip-spacing-design.md` (authority; earlier specs where not overridden).

## Global Constraints

- Branch `feature/tabs`. Never commit to `main`. Never commit `.superpowers/`.
- No tests (user decision). No engine/audio/state changes.
- Allowed files: `OscillatorPanel.vue`, `OscillatorEngineKnobs.vue`, `PowerButton.vue`, `Toggle.vue`. Do not edit `Knob.vue`, `Stepper.vue`, `Slider.vue`, `WaveformDisplay.vue`.
- Neumorphic look with dark variants; no `as`; named constants for every meaningful literal; comments only where non-obvious; `pnpm format` before commit.
- Strip height at most ~150px; display at least ~160px wide; no inner scrollbar at 1068px; no layout jump on engine/unison/power/waveform.

## Review Focus

- Engine and unison knobs have at least 8px gaps; knob labels do not touch or clip.
- `Toggle` without `columns` renders exactly as before everywhere (theme toggle, filter, shaper, envelope, LFO).
- CLASSIC keeps the reserved engine knob row; switching engines keeps strip height and widths constant.
- Power button is visibly shorter but still an easy target; gap to gain knob about 8px.
- No inner scrollbar at 1330px viewport; 700px still scrolls inside the card; light theme intact.

---

### Task 1: Apply spacing and the 2x2 engine grid

**Model:** openrouter/deepseek/deepseek-v4.1-flash-1017

**Files:**

- Modify: `app/src/components/PowerButton.vue`
- Modify: `app/src/components/Toggle.vue`
- Modify: `app/src/components/OscillatorEngineKnobs.vue`
- Modify: `app/src/components/OscillatorPanel.vue`

- [ ] **Step 1:** `PowerButton.vue`: reduce vertical padding (keep horizontal), so the button height drops by roughly 8px.
- [ ] **Step 2:** `Toggle.vue`: add optional `columns?: number` (default unset). When set, container is `grid` with `gridTemplateColumns: repeat(columns, minmax(0, 1fr))` and no wrap; default path unchanged.
- [ ] **Step 3:** `OscillatorPanel.vue`: WAVE column becomes three tiers: (a) header + glyphs + slider; (b) engine row: 2x2 `Toggle` (`:columns="2"`) then `OscillatorEngineKnobs`, gap constant 8px; identity stack gets an 8px gap between power and gain; unison knob row gets 8px gaps. Add named constants for every new gap.
- [ ] **Step 4:** `OscillatorEngineKnobs.vue`: widen the reserved grid so the three knobs have 8px gaps and stay centered; keep the reserved row height matching one small-knob row.
- [ ] **Step 5:** Reclaim width inside identity/pitch if needed to keep the display at least 160px and avoid an inner scrollbar; do not shrink the display below 160.
- [ ] **Step 6:** `pnpm build` and `pnpm lint`.
- [ ] **Step 7:** Browser check at 1330px: strip height (report px), gaps (power-gain, engine knobs, unison knobs), click through CLASSIC/SYNC/PD/SPEC, unison 1 to 2, power off/on, all waveforms: height and widths constant; no inner scrollbar; light theme; 700px scrolls inside the card. Reset emulation, close your tabs.
- [ ] **Step 8:** `pnpm format`, commit: `git commit -m "fix(osc): space out strip controls and use a 2x2 engine grid"`.
