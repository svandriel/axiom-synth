# Spacing and engine grid for the VCO strip

Branch: `feature/tabs`. Third refinement of `2026-11-28-oscillator-tab-design.md` and `2026-11-28-oscillator-strip-compact-design.md`. Those still apply where this one does not override them.

## Intent

Three spacing problems in the compact strip: the power button carries too much vertical padding and sits almost on the gain knob; the three engine knobs touch each other; the three unison knobs touch each other. Give the engine area its own row with the selector as a 2x2 grid, and spend the width that frees up on real gaps.

## Goals

- Power button: smaller vertical padding, with a visible gap (about 8px) above the gain knob.
- Engine knobs: at least 8px between neighbours.
- Unison knobs: at least 8px between neighbours.
- Engine selector becomes a 2x2 grid (two columns: CLASSIC/SYNC on top, PD/SPEC below), on its own row under the slider, with the three engine knobs to its right.
- Strip height at most ~150px (was 129px; the 2x2 grid costs about one row).
- No layout jump on engine, unison, power, or waveform change. Engine knob slots still reserved for CLASSIC.

## Non-goals

- No engine/audio/state changes. No new components. No tests (user decision).
- No changes outside `OscillatorPanel.vue`, `OscillatorEngineKnobs.vue`, `PowerButton.vue`, `Toggle.vue`.

## Design

1. **Power button (`PowerButton.vue`):** reduce vertical padding so the button is shorter; keep horizontal padding and the LED. Dark and light variants unchanged. The component is used only in the strip, so no other screen changes.
2. **Identity group:** stack power over gain with an explicit gap constant (8px).
3. **Toggle (`Toggle.vue`):** add an optional `columns?: number` prop. When set, the segment container is a grid with that many equal columns (no wrapping), so four engine values render as 2x2. Default behavior (no `columns`) stays exactly as now.
4. **Engine row (`OscillatorPanel.vue`):** under the slider, one flex row: the 2x2 selector on the left, then `OscillatorEngineKnobs` to its right, with the same gap constant between them.
5. **Engine knobs (`OscillatorEngineKnobs.vue`):** widen the reserved grid so the three knobs get 8px gaps, and center them. The reserved height must keep fitting one small-knob row (CLASSIC shows none but keeps the space).
6. **Unison group (`OscillatorPanel.vue`):** restore 8px gaps between the three knobs; keep the stepper left of them.
7. **Width discipline:** keep the display at least ~160px wide. Reclaim width where it costs least (identity column, pitch stepper value widths) rather than shrinking the display below 160. The strip must still fit 1068px without an inner scrollbar; if the 2x2 grid frees width, spend it on the gaps above.

Numeric values (gaps, widths, paddings) become named constants.

## Calls made by the orchestrator

- 2x2 arrangement: two columns (`CLASSIC SYNC` / `PD SPEC`) rather than stacked full-width rows.
- Height may grow from 129px to about 142-150px; the height target from the previous spec (130px) is relaxed to 150px for this change.
- `Toggle` gains `columns`; no other component gains new props.

## Verification

`pnpm build`, `pnpm lint`. Browser at 1330px: measure strip height and gaps (engine knobs, unison knobs, power-to-gain); click through all four engines, unison 1 to 2, power off/on, all waveforms; confirm no layout jump, no inner scrollbar, light theme intact, and 700px still scrolls inside the card. Then the user tests manually.
