# Fixed-height tabs and redesigned filter/MOD sections

Branch: `feature/tabs`. Reference: `docs/design/axiom-ui-v3.html`.

## Intent

Every tab section must occupy the same height so the scope/keyboard area never
moves when switching tabs. The section grid is 12 columns wide and 3 panel-units
high. Panels may span any positive integer number of height units; empty space
is acceptable where no content exists yet.

## Requirements

- `Panel` gains `heightUnits?: number`, a positive integer. Height is
  `heightUnits * PANEL_UNIT_REM + (heightUnits - 1) * PANEL_GAP_REM`, so a
  multi-unit panel matches the same number of stacked 1-unit panels plus
  their `gap-3` gutters. `PANEL_UNIT_REM = 10`, `PANEL_GAP_REM = 0.75`
  (orchestrator call, chosen to preserve today's VCO strip height); three
  units plus two gutters (`31.5rem`) define every tab section.
- `Panel` renders its top row only when `label` or a `top-right` slot is
  supplied. `OscillatorPanel` supplies neither and uses one `Panel` as its
  root. `Panel` without a top row has no leading `mt-3` gap.
- OSC: three full-width 1-unit `OscillatorPanel`s (1+1+1).
- FILTER: `FilterPanel` and `WaveshaperPanel` are each 1 unit high, side by
  side (6 columns each). The remaining two units stay empty; no filler panels.
- `FilterPanel` gains a response graph, guided by the prototype. It must show
  the difference between the existing 12 dB and 24 dB variants (one vs two
  cascaded biquad stages) and react to cutoff, resonance and filter type.
- MOD: separate Amp Envelope and Filter Envelope panels, each 1 unit high and
  6 columns wide. LFO panel is 2 units high. Mod Matrix placeholder can remain
  as a 2-unit empty slot beside LFO.
- FX: keep the existing 1-unit Chorus/Delay/Reverb row and 1-unit Signal Chain
  row, then add a 1-unit full-width empty placeholder: 1+1+1 = 3.
- VOICE: keep the existing 1-unit Play/Arpeggiator row, then add one 2-unit
  full-width empty placeholder: 1+2 = 3.
- Scope, Output and Keyboard stay outside the tab slots and are unchanged.
- No audio-engine behavior changes. Panel state stays in `Synth.vue`.

## Approaches

- **Chosen:** fixed `Panel` height driven by an integer unit prop, with a
  12-column grid in `Synth.vue`. Each tab's unit spans add to exactly three.
  Empty cells are allowed; sections with real content stay compact.
- Rejected: a fixed height on the tab container with `h-full` children would
  stop the jump but would not give the `heightUnits` API the user asked for.
- Rejected: stretching Filter/Shaper to fill the two spare units would leave
  large empty interiors and contradict the explicit "both 1 unit high" rule.

## Calls made by the orchestrator

- Base step `10rem`; named `PANEL_UNIT_REM` in the panel utility module.
- MOD uses Amp/Filter envelope panels in the top row, LFO and Mod Matrix side
  by side below (6+6), so it fills 3 units without adding a new section.
- Filter response graph is an approximate visual model derived from the
  prototype's biquad magnitude formulas, not an `AudioEngine` analysis tap.
- Existing tabs UI spec explicitly opts out of component tests; automated
  tests here cover only the pure panel-unit and filter-response helpers.

## Left to the builder

- Canvas drawing details, exact knob sizing inside the 1-unit Filter panel.
- Placeholder labels for the new 1-unit VOICE slot.

## Verification

- `pnpm test`, `pnpm build`, `pnpm lint` pass.
- Manual browser check at `pnpm dev`: switching tabs does not move scope or
  keyboard; filter graph changes with type/cutoff/resonance; both envelope
  panels retain their own state across tab switches.
