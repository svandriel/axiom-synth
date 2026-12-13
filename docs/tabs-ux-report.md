# Tabs UX Review Report

**Component:** `TabItem.vue`, `TabPanel.vue`, tabs wiring in `Synth.vue` (app/src/components)
**Baseline:** Current working-tree implementation as committed on `feature/tabs` — five tabs: OSC, FILTER, MOD, FX, VOICE. Reviewed against the code itself, not the spec.
**Audience:** Sound designer (mouse/keyboard) and live performer (touch), weighted equally. Per user direction: keyboard unreachability on the tab strip = **critical**; numeric shortcut keys (Cmd+1 / Ctrl+1 … Cmd+5) required.
**Reviewers (5, distinct free models):**

1. nemotron-3.5-super-vl:free — accessibility & keyboard operability
2. deepseek-flash-latest — touch & mobile
3. gemini-flash-latest — visual clarity & consistency
4. gpt-mini-latest — information architecture & flow
5. gpt-luna-latest — general UX & edge cases
   **Date:** 2026-12-13
   **Output:** `docs/tabs-ux-report.md` (this file)

---

## Severity definitions

| Severity      | Meaning                                                                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Critical**  | Blocks or endangers primary navigation: no arrow-key roving, no required numeric shortcuts, touch mis-activation, contrast below WCAG AA on nav labels, active state invisible at a glance.                                                |
| **Important** | Serious usability/accessibility gap: missing ARIA wiring (aria-controls, aria-labelledby, aria-posinset/aria-setsize), no visible focus, no touch feedback, abbreviated labels not explained, visual imbalance, hover/touch inconsistency. |
| **Medium**    | Degrades polish or efficiency: small labels, remount/redraw on switch, fixed height model, inert placeholders look functional, alignment/hierarchy nits.                                                                                   |
| **Low**       | Cosmetic or documentation nits: redundant aria-label, no long-press guard, no automated tab tests.                                                                                                                                         |

---

## Critical (5 issues)

### C1 — No arrow-key roving navigation between tabs

**Location:** `app/src/components/TabItem.vue` (lines 1–14, `@click` only, no `@keydown`); `app/src/components/TabPanel.vue` (line 14, `@click="activeTab = item.id"`); no arrow-key handler anywhere.
**Description:** Each `TabItem` is a native `<button role="tab">` reachable via `Tab` and activatable with `Enter`/`Space`, but there is no ArrowLeft/ArrowRight roving focus within the tablist — the standard ARIA tablist pattern. Keyboard users must `Tab` through the whole page instead of moving tab-to-tab directly.
**Why it matters:** Tabs are the synth's primary navigation surface. For both the keyboard sound designer and the performer, slow tab cycling is a direct usability blocker. The rest of the app (`Knob.vue` with `role="slider"` + `tabindex="0"`, `Keyboard.vue` global keydown) already establishes keyboard conventions that the tabs ignore.
**Raised by:** Reviewer 1 (C1), Reviewer 5 (Important), Reviewer 2 (Medium).

### C2 — No numeric shortcut keys (Cmd+1 / Ctrl+1 … Cmd+5)

**Location:** `app/src/components/Synth.vue` (lines 189–195, `tabItems`); `TabPanel.vue`; `TabItem.vue` — no keydown handler for digit keys anywhere.
**Description:** The user explicitly requires direct numeric shortcuts to jump to each tab. None exist. The app already demonstrates a global `window` `keydown` pattern in `Keyboard.vue` (lines 193–196) for note input, but no equivalent is wired to the tabs.
**Why it matters:** Live performers need rapid, direct tab switching without tabbing through intermediate controls. This is a stated requirement that is currently unimplemented, making tabs slower to operate than keyboard-operated regions elsewhere in the app.
**Raised by:** Reviewer 1 (C2), Reviewer 5 (Important).

### C3 — Tab labels overflow their buttons and overlap neighbours on phones (touch mis-activation)

**Location:** `app/src/components/TabItem.vue:3` (`p-3 gap-3 text-xs`, no `min-w-0`/`truncate`); `:11–13` (label `div` is a flex item with `min-width:auto`, single-word labels can't wrap); `app/src/components/TabPanel.vue:54–56` (5 equal `minmax(0,1fr)` columns, no `overflow-x-auto`, no wrap, no icon-only/stacked variant).
**Description:** Measured from the actual classes: at 390px viewport each tab is ~57px wide with ~33px interior after `p-3`, but "FILTER" needs ~75px (icon 20px + gap 12px + 6 chars mono ~43px) — so ~66px of label spills past the button. The overflowing box is painted on top of the neighbouring tab's hit area, so a tap on MOD's icon can activate FILTER instead. Break point ≈600px viewport; fine again at 768px, so this is a **phone-only** failure.
**Why it matters:** On the only touch device class in scope (phones), the strip is unreadable and hit areas no longer match what's painted — mis-activation is possible, not merely ugly. Affects both audiences on mobile.
**Raised by:** Reviewer 2 (CRITICAL).

### C4 — Inactive/hovered text contrast below WCAG AA (light mode ~1.7:1–2.1:1 for 12px text)

**Location:** `app/src/components/TabItem.vue:3` (`text-primary-400` `#94a3b8` on `bg-default` `#e2e8f0` ≈2.1:1; `hover:bg-primary-300` `#cbd5e1` without darkening text drops to ≈1.7:1); `app/src/style.css:85–96` for color tokens.
**Description:** In light mode inactive labels look washed out or disabled, and hovering actually _reduces_ legibility. Dark mode `text-primary-400` on `bg-default-dark` `#334155` is ≈4.0:1, still below WCAG AA 4.5:1 for 12px (`text-xs`) text.
**Why it matters:** Under stage lighting or bright studio conditions, sound designers and performers cannot scan tab names quickly. Contrast failure on primary navigation is a critical accessibility issue.
**Raised by:** Reviewer 3 (Critical).

### C5 — Dark-mode active state lacks figure–ground separation

**Location:** `app/src/components/TabItem.vue:58–74` (dark `button.active` uses `color-mix(in srgb, var(--color-accent-700) 10%, transparent)` fill and 70% `accent-700` inset shadows on `bg-default-dark` `#334155`); `app/src/components/Synth.vue:3` (Synth root `bg-default`).
**Description:** Dark orange at 10% over `slate-700` barely shifts background luminance, and dark inset shadows blend into the dark surface. Active-state visibility rests almost solely on a `1px` outline and a 12px colored label — weak figure–ground on a dim touch screen.
**Why it matters:** A live performer glancing at a dark-mode touch screen needs clear surface/elevation separation to know "which tab am I on" — the single most important piece of state in the strip during a set.
**Raised by:** Reviewer 3 (Critical).

---

## Important (9 issues)

### I1 — Missing `aria-controls` on tabs; missing `id` on tabpanel

**Location:** `app/src/components/TabItem.vue:8` (`aria-label` but no `aria-controls`); `app/src/components/TabPanel.vue:17` (`<div role="tabpanel">` with no `id`).
**Description:** No programmatic tab→panel link exists, so screen readers cannot announce which panel a tab controls.
**Why it matters:** Weakens the tab/panel relationship and the announcement that activating a tab reveals its panel.
**Raised by:** Reviewer 1 (I1), Reviewer 5 (Important).

### I2 — Missing `aria-labelledby` on the tabpanel

**Location:** `app/src/components/TabPanel.vue:17`.
**Description:** `<div role="tabpanel">` has no `aria-labelledby` referencing the active tab's id.
**Why it matters:** Per the ARIA Authoring Practices Guide, a tabpanel should be labelled by its tab so screen-reader users understand which tab's content they are entering.
**Raised by:** Reviewer 1 (I2), Reviewer 5 (Important).

### I3 — Missing `aria-posinset` / `aria-setsize`

**Location:** `app/src/components/TabItem.vue:6–8`.
**Description:** No position context ("tab 3 of 5") announced to screen-reader users.
**Why it matters:** Users lose awareness of how many tabs exist and their current position — disorienting on a primary navigation surface.
**Raised by:** Reviewer 1 (I3).

### I4 — No custom `:focus-visible` indicator on tabs

**Location:** `app/src/components/TabItem.vue` `<style>` lines 30–79 (no `:focus-visible`; contrast `Knob.vue:229–233` and `331–335` which define custom focus-visible rings in both themes).
**Description:** Tabs rely on the browser default focus ring, which can be low-contrast or inconsistent in dark mode. `button.active` also applies a permanent `outline` (lines 55, 72) that is an active-state style, not a focus indicator, and can mask a real focus ring.
**Why it matters:** A keyboard user may not get a clear, consistent focus indicator before activating a tab. Focus indication is inconsistent across the app and between themes.
**Raised by:** Reviewer 1 (I4), Reviewer 5 (Important), Reviewer 3 (Important).

### I5 — Fixed equal columns with no responsive fallback; targets below 44px on small widths

**Location:** `app/src/components/TabPanel.vue:54–56`; `app/src/components/TabItem.vue:3`.
**Description:** `repeat(n, minmax(0,1fr))` + `gap-2` + `p-3` inside three nested `p-3` containers (body, synth, strip) gives ~43px-wide tabs at 320px and ~51px at 360px — below the 44px (Apple) / 48px (Material) minimum. No `overflow-x-auto`, no wrapping, no breakpoint that drops icons or shows icon-only tabs. ~8px gutter between tabs; thumb mis-taps land on the adjacent section.
**Why it matters:** Touch reliability on phones/small tablets is degraded for both audiences.
**Raised by:** Reviewer 2 (Important).

### I6 — Pressed/touch feedback effectively invisible

**Location:** `app/src/components/TabItem.vue:76–78` (`button:active .label { transform: translateY(2px) }`); `:3` (`transition-transform duration-150`); `:5` (`@click` only).
**Description:** A 2px nudge over 150ms barely starts for a normal fast tap (contact often <150ms), then reverses. There is no `active:` background/border change. `:active` is also unreliable on iOS Safari without a `touchstart`/`pointerdown` listener — only `click` is attached, so the nudge may never fire on iPhone/iPad.
**Why it matters:** The performer gets no confirmation the tap registered, so they tap twice or wait — exactly the failure mode touch feedback exists to prevent.
**Raised by:** Reviewer 2 (Important).

### I7 — Abbreviated labels not self-explanatory / not expanded

**Location:** `app/src/components/Synth.vue:190–194` (`tabItems`: OSC, FILTER, MOD, FX, VOICE); `app/src/components/TabItem.vue:8` (`:aria-label="label"` repeats the short label).
**Description:** "OSC", "MOD", "FX" rely on prior knowledge to decode. No tooltip or expanded label. Accessible name is the same short label shown visually, so assistive technology also announces "OSC", "MOD", "FX" without clarification.
**Why it matters:** Slows section recognition and increases wrong-tab switches for both sound designers and performers, especially on touch where labels are already small and crowded.
**Raised by:** Reviewer 4 (Important), Reviewer 5 (Important), Reviewer 2 (Medium).

### I8 — VOICE tab missing icon — visual imbalance

**Location:** `app/src/components/Synth.vue:194` (VOICE has no `icon`); `app/src/components/TabItem.vue:10` (`<Icon v-if="icon">`).
**Description:** OSC/FILTER/MOD/FX each render a 20×20px icon; VOICE has none, so its label sits ~32px further left than the others.
**Why it matters:** Creates visual imbalance across the 5-tab strip and makes VOICE appear unfinished or lower-priority, weakening recognition speed for live performance.
**Raised by:** Reviewer 4 (Important), Reviewer 3 (Important).

### I9 — shadow-in-xs inactive tabs inside raised `.panel` flattens neumorphic affordance

**Location:** `app/src/components/TabPanel.vue:4` (`.panel` = `shadow-out-xs`, raised); `app/src/components/TabItem.vue:3` (inactive tabs `shadow-in-xs`, recessed); compare `app/src/components/Knob.vue:21,235` and `app/src/style.css:53–55,147–165` (directional bevels).
**Description:** Both inactive and active tabs sit indented inside a raised container. Inactive buttons look _already pressed_, and the active tab reads as a flat glow rather than a distinct raised/depressed state — conflicting with the crisp neumorphic language used on Knob and Stepper.
**Why it matters:** Reduces tactile clarity of which tab is active vs inactive, especially at a glance on touch.
**Raised by:** Reviewer 3 (Important).

---

## Medium (8 issues)

### M1 — Labels are 12px uppercase monospace

**Location:** `app/src/components/TabItem.vue:3` (`text-xs font-mono uppercase`).
**Description:** Smallest text on the screen, and it is the navigation for the whole synth. Combined with crowding (C3/I5), "FILTER"/"VOICE" are hard to scan at arm's length on phone/tablet.
**Why it matters:** Makes the strip ambiguous at a glance, compounding the overflow problem.
**Raised by:** Reviewer 2 (Medium), Reviewer 3 (Medium).

### M2 — Switching tabs remounts panel contents / redraws canvases

**Location:** `app/src/components/TabPanel.vue:17–23` (inactive slot removed; only active item's slot renders).
**Description:** Returning to a panel remounts its components and redraws canvases. Component-local UI state is lost unless hoisted to `Synth.vue` (which is the current design — model state is lifted, so this is safe today but fragile for future local state).
**Why it matters:** Repeated redraw work on switch; any future per-tab UI state will be lost unless also hoisted.
**Raised by:** Reviewer 5 (Medium), Reviewer 4 (Important — framed as unmounted-inactive concern).

### M3 — Fixed height model locks content flow

**Location:** `app/src/components/Synth.vue:199–203` (`TAB_HEIGHT_UNITS = 3`, `minHeight` 31.5rem ≈ 504px); `app/src/components/TabPanel.vue:54–56`.
**Description:** Content height is locked to one model across all tabs; some sections may feel underfilled or cramped depending on content density.
**Why it matters:** Reduces flexibility if a future tab needs more vertical space; layout is stable but rigid.
**Raised by:** Reviewer 4 (Medium).

### M4 — PlaceholderPanels look functional but are inert

**Location:** `app/src/components/Synth.vue:69–74` (MOD Mod Matrix), `:97–107` (FX Chorus/Delay/Reverb/Signal Chain), `:123–127` (VOICE Play/Arpeggiator/Voice Routing).
**Description:** Placeholders are visually similar to real controls while being inert (`opacity-50`, `inert`, `aria-disabled`).
**Why it matters:** Users may interpret them as functional controls or unfinished dead zones, weakening content flow and making tab panels feel inconsistent in readiness.
**Raised by:** Reviewer 4 (Medium).

### M5 — No `justify-center`; labels hug left edge on desktop

**Location:** `app/src/components/TabItem.vue:3` (`flex flex-row items-center gap-3 p-3`, no `justify-center`).
**Description:** Icon + short label (OSC, MOD, FX) hug the left edge of each wide grid cell, leaving empty trailing space.
**Why it matters:** Weakens strip symmetry; tabs read like left-aligned list items rather than balanced navigation buttons.
**Raised by:** Reviewer 3 (Medium).

### M6 — Typographic hierarchy inverted; active tab gains no weight

**Location:** `app/src/components/TabItem.vue:3` (`font-mono text-xs`, normal weight, no `tracking-*`); compare `app/src/components/Panel.vue:11` (`text-sm tracking-wide uppercase`) and `HeaderBar.vue:15`.
**Description:** Top-level tab labels are smaller than inner panel headers and identical in scale/font to secondary badges. Active tabs do not gain weight (e.g. `font-semibold`) — no non-color cue for active-state recognition.
**Why it matters:** Misses redundancy for active-state recognition (important for color-vision-impaired users and glanceable performance use).
**Raised by:** Reviewer 3 (Medium).

### M7 — Pressed state translates only `.label`, leaving `Icon` stationary

**Location:** `app/src/components/TabItem.vue:10–13` (`.label` div), `:76–78` (`button:active .label { transform: translateY(2px) }`).
**Description:** Pressing shifts text 2px below the icon baseline, producing an uneven wobble rather than a unified button press.
**Why it matters:** Minor but noticeable visual wobble on every tap/click.
**Raised by:** Reviewer 3 (Medium).

### M8 — Default button gradient visually imperceptible

**Location:** `app/src/components/TabItem.vue:34–40` (gradient blends 5% `primary-800` to 0% `primary-700`); compare `Knob.vue:221–225`.
**Description:** Adds styling overhead without delivering the subtle tonal surface modeling seen on Knob.
**Why it matters:** Cosmetic; the gradient contributes nothing visible on both `slate-200` and `slate-700`.
**Raised by:** Reviewer 3 (Medium).

### M9 — Tabs and keyboard can't be on screen together on phones; strip not sticky

**Location:** `app/src/components/Synth.vue:5` vs `:132–137`, `:199–203`; `app/src/components/Keyboard.vue:216` (`clamp(110px, 18vw, 170px)`).
**Description:** Strip sits above ~504px of fixed-height content plus the scope/output row, with the keyboard last. On a 375×667 or 390×844 phone the performer must scroll up to change tabs, scrolling the keyboard out of view, then scroll back. Mitigating factor: keyboard is outside `TabPanel`, so held notes survive a tab switch (no stuck notes) — the problem is reach, not state.
**Why it matters:** Tab switching mid-performance on phone requires two scroll operations.
**Raised by:** Reviewer 2 (Medium).

---

## Low (3 issues)

### L1 — `aria-label` duplicates visible text

**Location:** `app/src/components/TabItem.vue:8` (`:aria-label="label"` repeats visible text); `app/src/components/Icon.vue:42–43` (Icon `role="img"` with `:aria-label="name"`).
**Description:** Redundant accessible name on buttons that already have visible text; nested icon also exposes an accessible image node.
**Why it matters:** Harmless today (identical text), but creates clutter and a future mismatch risk if labels diverge from visible text. Mark decorative icons `aria-hidden="true"` and let the visible label name the tab.
**Raised by:** Reviewer 1 (L1), Reviewer 3 (Low).

### L2 — No long-press protection on tab labels

**Location:** `app/src/components/TabItem.vue:3` / `:11–13`; no `user-select: none` / `-webkit-touch-callout: none`, unlike `Keyboard.vue:220–229`.
**Description:** Long-pressing a tab on iOS/Android can raise a text-selection/callout over the strip mid-performance.
**Why it matters:** Cheap and inconsistent with the codebase's own touch convention.
**Raised by:** Reviewer 2 (Low).

### L3 — No automated coverage for the tab shell

**Location:** No `TabPanel`/`TabItem` tests exist; `docs/superpowers/specs/2026-11-28-tabs-ui-design.md:20` opts out of component tests by explicit user decision.
**Description:** The overflow issue (C3) is exactly the class of thing a snapshot/geometry test or `min-w-0`+`truncate` assertion would have caught.
**Why it matters:** Documented choice, not a defect — but worth revisiting if the strip is reworked.
**Raised by:** Reviewer 2 (Low).

---

## Verified as fine (not issues)

- `html { touch-action: manipulation }` (`app/src/style.css:10–12`) removes the 300ms tap delay and double-tap zoom, so plain `@click` on the buttons is immediate on touch — no `pointerdown` handler needed for activation.
- Tab heights are equal across all five tabs (grid stretch → ~44px), and every section is exactly 3 panel-units, so switching tabs does **not** move the scope/keyboard — the fixed-height work holds.
- Icons render as real inline SVG (`vite-svg-loader`, `Icon.vue`), inherit `currentColor`, and `aria-label` on the button correctly suppresses the nested `role="img"` label.
- Tabs are native `<button>`s: technically reachable via `Tab` and activatable with `Enter`/`Space` — so keyboard reachability itself is not a critical defect; the critical gaps are _roving focus_, _numeric shortcuts_, and _visible focus_.

---

## Consolidation notes (deduplication)

Several issues were raised by multiple reviewers and merged:

| Consolidated issue                    | Raised by                                   |
| ------------------------------------- | ------------------------------------------- |
| C1 arrow-key roving                   | R1 (C1), R5 (Important), R2 (Medium)        |
| C2 numeric shortcuts                  | R1 (C2), R5 (Important)                     |
| I4 :focus-visible                     | R1 (I4), R5 (Important), R3 (Important)     |
| I1/I2 aria-controls & aria-labelledby | R1 (I1/I2), R5 (Important)                  |
| I7 abbreviated labels                 | R4 (Important), R5 (Important), R2 (Medium) |
| I8 VOICE missing icon                 | R4 (Important), R3 (Important)              |
| M1 small labels                       | R2 (Medium), R3 (Medium)                    |
| M2 remount on switch                  | R5 (Medium), R4 (Important)                 |

Severity was set per the user's direction: keyboard unreachability on the tab strip = **critical** (arrow-key roving, numeric shortcuts, focus visibility all feed into this), and touch mis-activation (C3) + contrast failure (C4/C5) on primary navigation = critical. Accessibility and visual polish are weighted equally per the user's "both equally" audience decision.

---

## Recommended next steps

1. **Address Critical first:** add ArrowLeft/ArrowRight roving focus to `TabPanel`, wire Cmd/Ctrl+1–5 (and Ctrl/Cmd without modifier per platform) to `tabItems`, add `:focus-visible` rings to `TabItem`, fix light/dark contrast on inactive/hovered labels, and strengthen dark-mode active-state figure–ground.
2. **Fix C3 (phone overflow):** add `min-w-0` + `truncate` (or wrap) to the label, `overflow-x-auto` on the strip, and a responsive icon-only/stacked variant below ~640px so touch targets stay ≥44px and hit areas match paint.
3. **Add I1–I3 ARIA wiring** (`aria-controls`, tabpanel `id` + `aria-labelledby`, `aria-posinset`/`aria-setsize`) and a tablist accessible name.
4. **Address Important touch gaps:** explicit `active:` background/border for touch feedback, and consider long-press guard (L2) alongside it.
5. **Reconsider L3** if the strip is reworked — a geometry test would have caught C3.
