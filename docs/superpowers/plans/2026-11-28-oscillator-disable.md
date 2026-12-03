# Disable Oscillator Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turning a VCO off disables every control in its strip except the power button.

**Architecture:** Pass the existing `disabled` props through from `OscillatorPanel.vue`; add a `disabled` prop to `OscillatorEngineKnobs.vue`. Replace group-level dimming with the components' own disabled styling.

**Tech Stack:** Vue 3, Tailwind CSS v4.

**Spec:** `docs/superpowers/specs/2026-11-28-oscillator-disable-design.md`

## Global Constraints

- Branch `feature/tabs`. Never commit to `main`. Never commit `.superpowers/`.
- No tests (user decision). No audio/engine changes. Power stays UI-only.
- Allowed files: `OscillatorPanel.vue`, `OscillatorEngineKnobs.vue` only.
- No `as`; named constants for meaningful literals; comments only where non-obvious; `pnpm format` before commit.
- Layout identical to enabled state (strip height and group widths), power button always enabled, headers at full strength.

## Review Focus

- Every control in an off strip is non-interactive by pointer and keyboard; the power button still works.
- Unison knobs disabled when either the VCO is off or unison voices is 1.
- No double-dimming; an off strip still reads as off in both themes.
- No layout shift when toggling power.

---

### Task 1: Disable controls for an off VCO

**Model:** openrouter/deepseek/deepseek-v4.1-flash-1017

**Files:**

- Modify: `app/src/components/OscillatorEngineKnobs.vue`
- Modify: `app/src/components/OscillatorPanel.vue`

- [ ] **Step 1:** Add `disabled?: boolean` (default false) to `OscillatorEngineKnobs` and pass it to each `Knob`.
- [ ] **Step 2:** In `OscillatorPanel.vue` pass `:disabled="!ui.on"` to gain knob, waveform `Slider`, engine `Toggle`, `OscillatorEngineKnobs`, both pitch `Stepper`s, detune `Knob`, unison `Stepper`; unison knobs use `!ui.on || unisonDisabled`.
- [ ] **Step 3:** Remove the `opacity-40` group wrappers (and the gain knob's own `opacity-40`) so dimming comes from each component's disabled state; keep headers and the power button at full strength.
- [ ] **Step 4:** `pnpm build` and `pnpm lint`.
- [ ] **Step 5:** Browser check at 1330px, dark and light: with VCO1 off, click the engine toggle, steppers, knobs and slider and press arrow keys on the slider — nothing changes; the power button still toggles; strip height/widths unchanged; the strip reads as off. Re-enable and confirm everything works again. Reset emulation and close tabs.
- [ ] **Step 6:** `pnpm format`, commit: `git commit -m "feat(osc): disable all controls when a VCO is off"`.
