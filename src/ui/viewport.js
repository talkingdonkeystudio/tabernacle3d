// viewport.js — shared responsive / touch detection helpers (T22).
//
// Two orthogonal questions, asked in one place so every UI module agrees:
//
//   isTouchPrimary()   — is the PRIMARY pointer coarse (a finger, not a
//                        mouse/trackpad)? Drives the control scheme:
//                        virtual stick + drag-look vs WASD + pointer lock.
//   isNarrowViewport() — is the window phone-sized (<= NARROW_BREAKPOINT_PX)?
//                        Drives layout: panels become capped bottom sheets
//                        instead of desktop corners.
//
// The two are independent on purpose: a touchscreen laptop reports a fine
// primary pointer (mouse/trackpad) and keeps the desktop scheme, while a
// phone always reports coarse. matchMedia is queried live so an orientation
// change or a connected keyboard re-evaluates on the next call.
//
// 700 px was chosen so common phone portrait widths (360–430 CSS px) and
// small foldables get the phone layout, while tablets (768+) keep the
// desktop corners (they have the room). UI choice, T22 — no scriptural
// content; recorded in docs/implementation-log.md.

export const NARROW_BREAKPOINT_PX = 700;
export const SHORT_BREAKPOINT_PX = 500;

let coarseQuery = null;

/** True when the primary input pointer is coarse (touch-primary device). */
export function isTouchPrimary() {
  if (coarseQuery === null) {
    coarseQuery = window.matchMedia('(pointer: coarse)');
  }
  return coarseQuery.matches;
}

/** True when the window is at or below the phone layout breakpoint. */
export function isNarrowViewport() {
  return window.innerWidth <= NARROW_BREAKPOINT_PX;
}

/**
 * True when the window needs the PHONE layout: narrow (portrait phone),
 * or short AND touch-primary (landscape phone — 844x390-class viewports
 * are wide but too short for the desktop corners: the scene-controls
 * cluster would overflow the bottom edge). Touch-primary keeps resized
 * desktop windows on the desktop layout. Mirrored in CSS as
 * `@media (max-width: 700px), (pointer: coarse) and (max-height: 500px)`.
 */
export function isPhoneViewport() {
  return (
    window.innerWidth <= NARROW_BREAKPOINT_PX ||
    (isTouchPrimary() && window.innerHeight <= SHORT_BREAKPOINT_PX)
  );
}