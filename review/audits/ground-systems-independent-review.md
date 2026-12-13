# Independent systems checkpoint before the outdoor ground revision

Date: 13 December 2026. The initial review was read-only. After reporting the startup defect, this reviewer was explicitly assigned its narrow input/simulation fix; the resulting regression is implementation validation rather than a second independent review of that same fix.

## Startup gate follow-up

**The reproduced P2 is fixed and the original counterexample now passes.** `startupReady` gates keyboard, world/action clicks, touch movement, settings/import changes and simulation. It becomes true in the same completion step that hides the loading screen. The retry button remains reachable by Tab and activates with Enter.

`node scripts/review-startup.mjs`: **12 / 12 pass**. During a deliberately failed critical-paper load, the script exercises menu/movement shortcuts, direct underlying click dispatches, touch pointer input and a valid file import. After 2.5 seconds, the entire engine state and actor snapshot remain byte-for-byte unchanged; the sleeping bear frame also remains unchanged. An actual keyboard retry then restores settings, movement and clock progression without applying a catch-up burst. No runtime errors were observed. Evidence: `startup-gate-regression.json`.

The historical reproduction below explains the defect and is superseded by this regression result. Outdoor terrain acceptance and the rebuilt desktop package still need their own final checks.

## Executed checks

- `pnpm test`: **230 / 230 pass**. This includes all 34 calibrated destinations, furniture proportions, reachable work/source/return anchors, roof collision, both legacy rivers, bridge progress and save migration.
- `node scripts/review-interface.mjs`: **19 / 19 pass**, at 1600 × 1000 and 900 × 600. Both handwritten weights load before play; first-open controls use decoded local blob rasters; toggles/volume persist; the guide footer remains visible without scrolling; no runtime errors were observed.
- `.tmp/strict-menu-recovery-review.mjs`: **19 / 19 pass**. The first request for the critical settings paper was deliberately aborted. Loading remained visible, an explicit retry requested the failed source again, and Settings recovered. SHA-256 checks confirm that all twelve session-local interface rasters contain exactly the original generated PNG bytes. This is asset transport, not code-drawn replacement art.
- `node scripts/desktop-review.mjs`: **21 / 21 pass** on the actual current Windows executable, including both local handwriting fonts and all **2107 / 2107** raster decodes. Actual native save/write/close/restart, corrupt-primary recovery, unreadable-file preservation, failed-write visibility and protocol isolation passed. The report was refreshed; its previous twenty-check report certified an older binary and was not reused as current evidence.

Current reviewed package hashes:

```text
Wildfire.exe  b22e287ac02b4c5c9ef39baa1569729df18b57627e7c1b4015744a82304282b6
app.asar      092fde0abcbd48b8a28afbf021364910f5452370fea1f949eb8ef8c70e272cfe
```

The next outdoor-art build will supersede this package. These results do not certify an unbuilt later package.

## Changes required: startup input and simulation gate

**P2 — the failed-loading screen does not suspend game input or time.** A separate fresh browser context deliberately aborted the critical paper continuously. With `Try again` visible and `#loading` still visible, pressing Escape opened Settings: `hotel.mode.panel` became `settings` and the modal layer became visible. After closing that panel, a 2.5-second wait advanced the hotel clock from 980 to approximately 981.413 minutes while loading remained visible.

The recovery button works, but keyboard input bypasses its coherent-loading state. Gate gameplay input and simulation on successful startup readiness, while leaving the explicit retry control usable. Do not merely hide the resulting dialog in a test. Reproduce the failure, press Escape / movement keys, and verify both state and position remain unchanged until successful retry.

Evidence: `loading-input-independent.json`. The passing recovery checks establish ordinary retry behavior; they do not close this distinct input-gate defect.

## Ground collision baseline

`ground-collision-before.json` records all 35 outdoor maps on a dense half-tile grid, including logical water cells. Each map contains a 65 × 41 `canStand` mask and its SHA-256. The renderer-only ground revision should preserve these masks unless a separately justified gameplay change is intended. Recheck water/shore correspondence visually as well: unchanged physics alone cannot establish that painted paths and shorelines remain honest.

No commercial-release acceptance is issued. The terrain visuals are being revised separately, and clean-machine / hardware / Steam-client / human playtesting remain outside this automated checkpoint.
