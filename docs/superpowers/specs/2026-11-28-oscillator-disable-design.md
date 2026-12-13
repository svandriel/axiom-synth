# Disabled oscillator disables its controls

Branch: `feature/tabs`. Follow-up to `2026-11-28-oscillator-tab-design.md`, `2026-11-28-oscillator-strip-compact-design.md`, `2026-11-28-oscillator-strip-spacing-design.md`.

## Intent

Turning a VCO off currently only dims it; every control stays interactive and looks active. A disabled VCO must disable all of its controls, leaving only the power button usable.

## Goals

- When `ui.on` is false, every control in that strip is non-interactive: gain knob, waveform slider, engine selector, engine knobs, OCT/SEMI steppers and detune knob, unison stepper and its three knobs.
- Each control also looks disabled (its component's existing disabled styling), not merely dimmed.
- The power button stays enabled and visually unchanged so it can turn the VCO back on.
- Layout unchanged: strip height and group widths identical to the enabled state.

## Non-goals

- No audio behavior change. Power stays UI-only.
- No new components. No tests (user decision).
- No changes outside `OscillatorPanel.vue`, `OscillatorEngineKnobs.vue`.

## Design

1. `OscillatorEngineKnobs.vue` gains a `disabled?: boolean` prop (default false), passed to each `Knob`.
2. `OscillatorPanel.vue` passes `:disabled="!ui.on"` to every control listed above. For the unison knobs, the disabled condition becomes `!ui.on || unisonDisabled`.
3. Dimming: remove the group-level `opacity-40` wrappers so disabled controls are not double-faded (0.4 x 0.5 = 0.2). Controls then read as disabled at their component's own 0.5; the waveform display keeps its `dimmed` prop; group headers and the power button stay at full strength. Confirm in the browser that an off strip still reads clearly as off.
4. The engine toggle's "engine UI only" cue can stay as is.

## Verification

`pnpm build`, `pnpm lint`. Browser: turn VCO1 off, then confirm with clicks and keyboard that none of its controls respond (slider arrow keys, stepper buttons, engine toggle, knobs via pointer, unison stepper), that the power button still toggles it back on, that nothing changes position or size, and that the dimmed look reads as disabled in both themes. Then the user tests manually.
