# VR Compatibility — Tabernacle 3D (T14)

Status: **IMPLEMENTED — pending real-hardware verification. NOT VERIFIED.**
Everything below marked "verified" was verified **headlessly** (code paths,
math, state restoration). Nothing in this document has been confirmed on a
real headset or phone — desktop/browser emulation does not count as VR
verification (see the checklist at the bottom).

## What was built

Two implementation paths, preferred order automatic (src/vr/vrMode.js):

1. **WebXR `immersive-vr`** — when `navigator.xr` reports the device supports
   it. three.js renders the stereo pair and head tracking natively through
   the existing renderer/animation loop (`setAnimationLoop` routes through
   WebXRManager in three r169 — verified in source, no engine change).
   The user camera is re-parented into a rig Group; teleport/turn move the
   rig. `local-floor` reference space is requested (optional feature) with a
   `local` fallback that bakes eye height into the rig. A Cardboard magnet /
   screen tap (transient-input `select` event) confirms the current gaze
   target early.
2. **Cardboard-style fallback** — side-by-side stereoscopic rendering
   (scissor/viewport halves, two eye cameras) with **3DoF** head tracking
   from `DeviceOrientationEvent` (pure math in src/vr/orientation.js, the
   standard W3C composition). This is the "put the phone in a Cardboard
   viewer" mode. It is **orientation-only**: the viewer stands at fixed
   viewpoints and teleports between them. There is **no positional tracking
   and no room-scale movement**, and the app never claims otherwise.

## Honest limitations (read this before testing)

- **3DoF only in the fallback.** Look around; you cannot physically walk.
  Movement = teleport pads, which are **hidden by default** (stationary
  comfort mode) until the user turns on "Move".
- **No lens-distortion correction.** No tested viewer profile exists for
  this app, and the spec forbids inventing optical calibration values.
  Image distortion from real Cardboard lenses is NOT corrected. Recorded as
  D-16 (biblical-decisions.md) and U-19.
- **Fixed IPD default 0.064 m** (typical adult average) — a scene choice,
  not a calibration. No IPD slider is offered (U-19).
- **Compass yaw drift.** `deviceorientation` alpha is sensor-dependent and
  drifts on some devices; **Recenter** re-bases it. Known limitation.
- **Secure context required.** Most mobile browsers only deliver
  device-orientation/WebXR data over HTTPS (or localhost). Opening the page
  over plain HTTP on a phone will fail detection — the app explains this in
  its capability summary instead of crashing.
- **iOS permissions.** Safari/iOS requires a user-gesture `requestPermission`
  prompt for motion & orientation; denial is handled with a plain-language
  message (not a crash, not a silent failure).
- **Single viewer.** One person, one phone/headset; no multiplayer, no
  controller models, no hand tracking.

## Comfort design (spec requirements → implementation)

| Requirement | Implementation |
|---|---|
| Stationary by default | Teleport pads hidden until "Move" is toggled (gaze HUD button or DOM bar). |
| No forced camera movement/shake | Teleports are user-initiated only, wrapped in a 0.22 s fade-out/in. No acceleration, no shake, no auto-motion. The guided tour is **never** auto-started in VR; entering VR exits an active tour/FP session instead. |
| Gaze selection with visible indicator | Gold ring around the reticle fills over a 1.2 s dwell; a text label names the target under the reticle. |
| Clear cancellation | Looking away (target key change) resets the dwell instantly; a 0.5 s cooldown prevents accidental re-triggers after each action. |
| Readable VR text | Canvas-texture panels/buttons with large fonts and high contrast (panel 1024×680 px at 1.35 m wide; body ~29 px). |
| Clear exit | "Exit VR" head-locked HUD button (both paths), "Exit VR" DOM bar button (fallback), and normal WebXR session-end handling (headset removal / system exit). |
| Recenter | "Recenter" HUD button + DOM bar button (fallback only — hidden in WebXR where tracking is absolute). |

## Failure modes handled (code paths, headlessly exercised)

- WebXR API absent / `immersive-vr` unsupported → falls back to the
  Cardboard-style path, or explains unavailability. Never throws.
- `requestSession` denied/failed → toast, fallback attempt, then explanation.
- Reference-space negotiation failure (`local-floor` → `local`) → rig eye
  height compensates; total failure cleans up and falls through.
- Motion permission denied (iOS) → plain-language settings hint.
- Fullscreen blocked → continues windowed with a toast.
- Session ended externally (headset off, system exit) → detected in the
  update loop and torn down; orbit controls + exact camera state restored
  (three.js overwrites the user camera while presenting — saved/restored).
- Tab visibility change → stale orientation reading dropped.
- Window resize during fallback → eye-camera aspect recomputed from the
  live canvas size every SBS frame.
- Unsupported hardware (no WebXR, no DeviceOrientation) → capability
  summary toast; `start()` returns false; nothing crashes. (Selfcheck
  asserts this with a stubbed capability set.)

## Capability detection

`VRExperience.capabilities()` returns a plain-language summary shown as the
button tooltip. The "Enter VR" button label reflects what was detected
("Enter VR (WebXR)" / "Enter VR (fallback)" / "VR unavailable here") — it
never claims support the device did not report.

## Viewpoints (fallback + WebXR)

Six floor-anchored viewpoints (scene choices, U-19), each facing its
labelled subject, all verified inside the court/tent footprint by the
selfcheck: Courtyard (gate & altar) → Bronze altar (east side) → Bronze
laver → Tent entrance → Holy Place → Most Holy Place (the ark). Eye height
1.65 m (matches walk mode).

## Headless verification performed (2026-12-15)

- Node pure-math run: 12/12 PASS (orientation composition, recenter, eye
  params, yaw convention).
- Full `?selfcheck=1` run in headless Edge: `out.vr` block ALL true —
  capabilities settled, test-mode fallback session (stationary pads hidden,
  dwell progress/cancel/fire, teleport landing exact, recenter snap-back,
  teardown restores 12 scene children + controls + render path + camera fov
  (the baseline at T14 time; 13 since T15 added the camp ring),
  tour not auto-started, unsupported-hardware path no-crash), `error: null`.
  All T00–T13 blocks and aggregates remain green (unchanged baselines).

## Hardware verification checklist (required before VERIFIED)

1. **WebXR device** (e.g., Meta Quest Browser or any `immersive-vr`-capable
   browser over HTTPS): enter VR from the button; confirm stereo + head
   tracking; gaze-dwell selection on an object opens the info panel; magnet/
   tap early-confirm works; "Move" reveals pads; teleport fade is comfortable;
   system exit restores the desktop view exactly.
2. **Phone + Cardboard-style viewer** (Chrome Android / Safari over HTTPS,
   gyroscope present): fallback starts; SBS halves align (no cross-eye
   pain at default IPD — note if 0.064 m feels wrong for your IPD); look
   around is 3DoF-smooth; Recenter fixes drift; dwell ring fills and cancels
   on look-away; teleport pads work; Exit VR restores the normal page.
3. **iOS permission path**: first VR entry prompts for motion access; deny →
   friendly message; allow → tracking works.
4. **Negative path**: a browser without WebXR/orientation shows the
   capability explanation and stays usable.
5. Comfort review: no forced motion anywhere; tour does not auto-start.

Until this checklist has actually been run on real devices, T14 remains
**IMPLEMENTED — pending real-hardware verification**.