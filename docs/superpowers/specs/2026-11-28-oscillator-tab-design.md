# Oscillator tab rework

Branch: `feature/tabs`. Reference prototype: `docs/design/axiom-ui-v3.html` (`oscRow`, `wsl`, `stepper`, `plot`). Visual reference screenshot of the three VCO rows was provided by the user in the conversation (do not rely on it; the prototype file is the source).

## Intent

The OSC tab shows three small cards in a grid. Rework it into three full-width strips, one per VCO, laid out like the prototype: identity (power, gain), waveform display, WAVE section, pitch, unison. Keep the current neumorphic visual language and the current audio behavior. Anything the engine cannot do yet is rendered but disabled or UI-only.

## Goals

- Each VCO is one horizontal strip with five groups, in order: identity, waveform display, WAVE section, pitch, unison.
- New reusable components: `Slider` (horizontal, continuous or discrete), `Stepper`, `WaveformDisplay`, `PowerButton`.
- Layout is stable: no group appears, disappears, or changes size when a setting changes.
- Strips fit the 1100px content width without scrolling if feasible; otherwise they scroll horizontally inside the card, including on mobile.
- Final gate: visual comparison against the prototype in a browser.

## Non-goals

- No engine or audio changes, no changes to `packages/`, no changes to `OscillatorConfig`.
- No prototype visual language (flat bordered slate, fixed 1330px page width, its fonts).
- No waveform morphing, no engine (SYNC/PD/SPEC) audio, no drag-to-edit on the display, no per-VCO audio mute.
- No automated tests (user decision; the user tests manually).
- No theming/typography changes outside the oscillator strips.

## Anti-goals

- A control that looks active but silently changes audio when it should not (power, engine selector and engine knobs are UI-only).
- Layout jumps (the prototype hides unison knobs at 1 voice and the engine knobs under CLASSIC; we reserve the space).
- State resetting on tab switch (the OSC tab unmounts when inactive; UI state lives in `Synth.vue`).

## Design

### Strip layout (`OscillatorPanel.vue`, rewritten in place)

Props: `label?: string` (e.g. `vco1`), `v-model: OscillatorConfig`, `v-model:ui: OscillatorUiState`.

Groups, left to right, separated by thin vertical dividers (`border` token already used in the theme):

1. **Identity**: `PowerButton` showing the label (`VCO1`), below it a `Knob` for gain (current range 0 to 2, default 1, `dbDisplay`, value pill always visible).
2. **Display**: `WaveformDisplay` (flex-grow, minimum width, fixed height).
3. **WAVE section**: header row (`WAVE` label left, current waveform name right in accent); icon row of the 4 waveform glyphs aligned to the slider stops; the `Slider`; below it a vertical engine selector and the three engine knob slots.
4. **Pitch**: `Stepper` OCT (-4 to 4, `semiDisplay`), `Stepper` SEMI (-11 to 11), and a bipolar detune `Knob`.
5. **Unison**: `Stepper` UNISON (1 to 16, format `1 voice` / `N voices`), then three `Knob`s (detune, depth, blend) in the `accent2` color, disabled and dimmed in place when voices is 1.

The OSC tab slot in `Synth.vue` becomes a single column of three strips (`lg:grid-cols-3` removed).

When power is off the display and the groups after identity dim to 40% (as in the prototype); everything stays visible. Power does not change audio.

### UI-only state

New type in `app/src/types` (shape is the builder's to finish, this is the contract):

```ts
export type OscillatorEngineId = 'classic' | 'sync' | 'pd' | 'spec';
export type OscillatorUiState = {
  on: boolean;
  engine: OscillatorEngineId;
  engineParams: Record<'sync' | 'pd' | 'spec', [number, number, number]>;
};
```

`Synth.vue` owns three `reactive` instances (one per VCO), passed via `v-model:ui`. None of it is watched or sent to the engine. Defaults: `on: true`, `engine: 'classic'`, params from the prototype (`sync [0.55, 0.72, 0.3]`, `pd [0.22, 0.5, 0.8]`, `spec [0.5, 0.4, 0.7]`).

### WAVE section

- The `Slider` runs over indices 0 to 3 with `tickSize = 1`, mapped to `WaveFormType` in the existing toggle order: `sawtooth`, `sine`, `square`, `triangle`. The real `waveform` field is read and written through that mapping. The old 4-way waveform `Toggle` is removed.
- Four glyphs (small SVG paths) above the stops, the one for the current waveform highlighted in accent.
- The header shows the current waveform name (`SAW`, `SINE`, `SQUARE`, `TRIANGLE`).
- **Engine selector**: vertical segmented control `CLASSIC / SYNC / PD / SPEC`, clickable, writes `ui.engine`. It has a small "UI only, not wired yet" cue (title/tooltip or caption; builder's call). Uses the existing `Toggle` extended with a vertical option.
- **Engine knob slots**: three slots are always reserved. `CLASSIC` renders no knobs (empty space). Each other engine renders its own three labeled knobs, scales and formats from the prototype's `EP`:
  - SYNC: `RATIO` (`1 + 7v`, format `N.NN×`), `AMOUNT` (percent), `SMOOTH` (percent)
  - PD: `BEND` (`v.toFixed(2)`), `SKEW` (bipolar percent, `bp`), `MIX` (percent)
  - SPEC: `TILT` (`(v - 0.5) * 24` dB), `SHIFT` (`H` + `round(1 + v * 15)`), `MIX` (percent)
    The knobs are interactive and write `ui.engineParams`, but they have no audio effect. They are not shared between engines (separate labels and formats, separate stored values).

### Slider component (`Slider.vue`)

Horizontal. API, mirroring `Knob` naming: `v-model: number`, `from?`, `to?`, `default?`, `tickSize?`, `format?`, `disabled?`, `label: string`. Without `tickSize` it is continuous. With `tickSize` the value snaps to multiples (from `from`); tick marks are drawn for each stop. Pointer capture, `touch-action: none`, keyboard arrows (and Shift for fine on continuous), double-click resets to `default`, `role="slider"` with aria value attributes. The filled part of the track uses the accent. It must work in a horizontally scrolling container on touch devices.

### Stepper component (`Stepper.vue`)

`−` button, value, `+` button in an inset field; props `v-model`, `from`, `to`, `default?`, `label`, `format?`, `disabled?`. Double-click on the value resets to default. No mouse-wheel handling (the strip scrolls).

### WaveformDisplay (`WaveformDisplay.vue`)

Read-only canvas in an inset panel. Draws two periods of the current waveform (saw, sine, square, triangle), a faint dry-signal style grid, and, when unison voices is greater than 1, two ghost lines in the `accent2` color slightly offset in phase. Labels: engine name top-left (`CLASSIC` etc., from `ui.engine`), waveform name top-right, `┈ UNISON` bottom-right when unison is active. Redraws on config change and on theme change (read theme colors at draw time, not once at setup). Uses `useCanvasRender` or the existing canvas helpers; no continuous rAF loop is needed.

### PowerButton (`PowerButton.vue`)

Neumorphic button with an LED dot (accent glow when on), slot/label text, `v-model: boolean`, `aria-pressed`.

### Responsive

Each strip has a minimum width sized so all five groups fit. The strip sits in a container with `overflow-x: auto`. At 1100px content width the aim is no scrolling; below that it scrolls horizontally, on mobile too.

## Approaches

Only one sensible structure: rewrite `OscillatorPanel` in place and add generic components, rather than a parallel row component. A parallel component would leave the old card as dead code. The plan could instead keep the old card and switch by flag, but the user asked for a rework, so no flag.

## Calls made by the orchestrator

- Waveform order on the slider follows the existing toggle (saw, sine, square, triangle).
- Detune display unit: show `ct` if the engine detune unit is cents (builder verifies in the engine); otherwise keep the current formatter.
- The `Toggle` component gains a `vertical` option instead of a new component.
- `Stepper` has no wheel handling.
- Engine selector is interactive but UI-only, with a cue (user chose this).
- State lives in `Synth.vue` because the tab unmounts.

## Left to the builder

Exact pixel sizes, minimum widths, glyph paths, ghost-line offsets, the cue copy, Tailwind classes.

## Verification

Orchestrator runs `pnpm build` and `pnpm lint`. Final gate: render the prototype (`docs/design/axiom-ui-v3.html`) and the running app (`pnpm dev`, port 4000, OSC tab) in a browser, screenshot both at the same width, and compare group by group: order, proportions, labels, dimmed states, no layout jump when changing engine or unison voices. Then the user tests manually.
