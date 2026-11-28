# Compact oscillator strip

Branch: `feature/tabs`. Follow-up to `2026-11-28-oscillator-tab-design.md`; that spec still applies except where this one overrides it.

## Intent

The VCO strips are about 198px tall each. Three of them plus header and tabs push the scope and keyboard below the fold on a laptop screen. Make each strip about 125px tall by reflowing its groups. Nothing is removed and nothing changes in behavior; this is layout only.

## Goals

- Each strip is at most ~130px tall at a 1100px content width (builder measures in a browser).
- All three VCOs stay visible at once, all controls still reachable, no layout jump on engine, unison, power, or waveform changes.
- Still fits 1100px content width without horizontal scroll if feasible; otherwise scrolls inside the card as now.

## Non-goals

- No collapsible rows, no page zoom or scaling, no hiding of controls.
- No engine, audio, or state changes. No new components. No new tests (user decision).
- No changes outside the oscillator strip (`OscillatorPanel.vue`, `OscillatorEngineKnobs.vue`, `WaveformDisplay.vue`, `Slider.vue`, `Stepper.vue` if needed, small prop additions on those only).

## Anti-goals

- Cramped controls that are hard to hit. Hit targets stay usable (steppers and the slider keep their current height).
- Losing the value readout for steppers and the waveform name. Only knob value pills go away.

## Design

Layout changes per strip (groups keep their order: identity, display, WAVE, pitch, unison):

1. **Identity:** power button with the gain knob beside it (or tightly stacked, builder's choice to hit the height).
2. **Display:** height reduced to fit the strip (about 95px, down from 120px). Overlay labels stay.
3. **WAVE section:** header, glyph row and slider as now. Below the slider, one row: the engine selector as a horizontal segmented control (`Toggle`, not `vertical`) on the left, the three engine knob slots on the right in the same row. The slots stay reserved: CLASSIC shows no knobs, space unchanged. The "UI only" cue stays near the header, adding no height.
4. **Pitch:** OCT and SEMI steppers side by side on one line; the detune knob beside or below them as needed to meet the height.
5. **Unison:** the stepper to the left of the three knobs, on one line; knobs disabled in place at 1 voice as now.
6. **Knob value pills:** removed on all knobs inside the strip (`showValue` false). `Knob` already shows the value in place of its label while dragging; that is the readout. Steppers keep showing values.
7. **Paddings and gaps:** tightened (card padding, group gaps, vertical gaps) as needed.

If a goal conflicts, the height target wins over matching the prototype's exact grouping; report what was moved.

## Approaches

Chosen by the user from three options: A compact the strip (this), B collapsible rows, C scale the app to the window. B and C were rejected for now (B hides controls behind clicks; C makes pointer math fragile and shrinks text).

## Calls made by the orchestrator

- Removing knob value pills everywhere in the strip (including gain and engine knobs), relying on the existing drag readout.
- Engine selector becomes horizontal; its "UI only" cue moves next to the WAVE header.
- Height target is 130px, not a hard pixel assertion.

## Left to the builder

Exact paddings, which of power/gain stack or sit side by side, knob sizes, the minimum strip width.

## Verification

`pnpm build` and `pnpm lint`. Visual gate in the browser at 1330px width: measure strip height, compare against the prototype's strip, click through all four engines, unison 1 to 2, power off and on, check narrow-width scroll, check the light theme. Then the user tests manually.
