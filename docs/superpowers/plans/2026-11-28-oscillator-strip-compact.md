# Compact Oscillator Strip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reflow each VCO strip from about 198px to at most ~130px tall without removing controls or changing behavior.

**Architecture:** Layout-only edits to the existing oscillator strip components. No new components, no state or engine changes.

**Tech Stack:** Vue 3, Tailwind CSS v4, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-28-oscillator-strip-compact-design.md` (authority; also `2026-11-28-oscillator-tab-design.md` where not overridden).

## Global Constraints

- Branch `feature/tabs`. Never commit to `main`. Never commit anything under `.superpowers/`.
- No tests (user decision). No engine/audio changes. Do not edit `Knob.vue`, `Toggle.vue`, `PowerButton.vue`.
- Allowed files: `OscillatorPanel.vue`, `OscillatorEngineKnobs.vue`, `WaveformDisplay.vue`, `Slider.vue`, `Stepper.vue` (small prop/class changes only).
- Neumorphic look with dark variants; no magic numbers (named constants); no `as`; comments only where non-obvious; `pnpm format` before commit.
- No layout jump on engine, unison, power, or waveform changes; engine knob slots stay reserved.

## Review Focus

- Strip height at 1330px viewport is at most ~130px and identical across all engines, unison counts, and power states.
- No knob value pill remains in the strip; values still show while dragging a knob (Knob's existing behavior with `showValue` false); stepper values and waveform name still visible.
- Horizontal engine selector and the three reserved knob slots share one row; CLASSIC leaves the space empty.
- Slider glyph alignment with stops is intact; narrow width still scrolls inside the card; light theme not broken.

---

### Task 1: Reflow the VCO strip

**Model:** openrouter/anthropic/claude-sonnet-5.5

**Files:**

- Modify: `app/src/components/OscillatorPanel.vue`
- Modify: `app/src/components/OscillatorEngineKnobs.vue`
- Modify: `app/src/components/WaveformDisplay.vue`
- Modify (only if needed): `app/src/components/Slider.vue`, `app/src/components/Stepper.vue`

- [ ] **Step 1:** Measure the current strip height in the browser (dev server on port 4000, OSC tab, 1330px viewport) and note it.
- [ ] **Step 2:** Apply the spec's design: identity (power + gain beside/tight), display height about 95px, WAVE row with horizontal engine `Toggle` plus reserved three-knob slots on one row (cue moved next to the WAVE header, no extra height), OCT and SEMI side by side with detune knob beside or below as needed, unison stepper left of its three knobs, `showValue` false on every knob in the strip, tightened paddings/gaps.
- [ ] **Step 3:** Remove the `:deep` Toggle override from `OscillatorPanel.vue` if the horizontal selector no longer needs it; remove any constants and styles that became unused.
- [ ] **Step 4:** `pnpm build` and `pnpm lint`; fix issues.
- [ ] **Step 5:** Browser check at 1330px: strip height at most ~130px (report the number); click through CLASSIC/SYNC/PD/SPEC, unison 1 to 2 to 16, power off/on, all four waveforms: strip height and group widths must not change. Check width 700 scrolls inside the card, and the light theme looks right. Reset browser emulation afterwards.
- [ ] **Step 6:** `pnpm format`, commit: `git add <changed files> && git commit -m "refactor(osc): compact VCO strip layout"`.
