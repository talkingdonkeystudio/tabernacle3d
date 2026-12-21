// touchControls.js — mobile walk-mode controls (T22, resolves KI-12).
//
// Walk mode was keyboard-only (WASD/arrows + Shift) with pointer-lock or
// mouse-drag look; on a phone that is unusable (no keyboard, and iOS
// Safari has no pointer lock at all). This module adds a virtual
// movement stick + sprint toggle that feed the EXISTING input path of
// FirstPersonController:
//
//   - the stick writes an analog vector into fp.touch {x, y, sprint};
//     firstPerson.step() folds it into the same camera-relative move
//     vector the keys produce, so collision, the slide resolver, and the
//     deterministic self-check are untouched (defaults are zero);
//   - look-around on touch is the controller's existing drag-to-look
//     fallback (pointer events, now pointerId-aware so a second finger
//     here never fights the look finger on the canvas).
//
// Shown only when the primary pointer is coarse AND walk mode is active
// (main.js calls setVisible). Geometry, dead zone, and placement are UI
// choices with no scriptural content; recorded in
// docs/implementation-log.md. User-visible strings must stay em-dash
// free (tools/dash-scan.mjs, CONTENT-GUIDELINES 1.1).

import { isTouchPrimary } from './viewport.js';

const BASE_PX = 116;                        // stick base diameter
const KNOB_PX = 48;                         // knob diameter
const TRAVEL_PX = (BASE_PX - KNOB_PX) / 2;  // knob travel radius (34 px)
const DEAD_ZONE_PX = 6;                     // below this offset: no move

const SAFE_L = 'env(safe-area-inset-left, 0px)';
const SAFE_B = 'env(safe-area-inset-bottom, 0px)';

/**
 * @param {object} fp FirstPersonController instance (provides .touch)
 * @returns {{ element: HTMLElement, setVisible: (v: boolean) => void,
 *             visible: boolean }}
 */
export function createTouchControls(fp) {
  if (!fp.touch) fp.touch = { x: 0, y: 0, sprint: false };

  const root = document.createElement('div');
  root.id = 'touch-controls';
  root.style.cssText = [
    'position:fixed',
    'inset:0',
    'pointer-events:none',
    'z-index:30',
    'display:none',
  ].join('; ');

  const base = document.createElement('div');
  base.setAttribute('aria-label', 'Movement stick');
  base.style.cssText = [
    'position:fixed',
    `left:calc(16px + ${SAFE_L})`,
    `bottom:calc(16px + ${SAFE_B})`,
    `width:${BASE_PX}px`,
    `height:${BASE_PX}px`,
    'border-radius:50%',
    'background:rgba(11,14,20,0.55)',
    'border:1px solid rgba(232,226,212,0.35)',
    'box-sizing:border-box',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'pointer-events:auto',
    'touch-action:none',
    '-webkit-tap-highlight-color:transparent',
  ].join('; ');

  const knob = document.createElement('div');
  knob.style.cssText = [
    `width:${KNOB_PX}px`,
    `height:${KNOB_PX}px`,
    'border-radius:50%',
    'background:rgba(232,226,212,0.35)',
    'border:1px solid rgba(232,226,212,0.55)',
    'box-sizing:border-box',
    'pointer-events:none',
  ].join('; ');
  base.appendChild(knob);

  const runBtn = document.createElement('button');
  runBtn.type = 'button';
  runBtn.textContent = 'RUN';
  runBtn.setAttribute('aria-pressed', 'false');
  runBtn.setAttribute('aria-label', 'Toggle sprint');
  const RUN_OFF = 'rgba(11,14,20,0.65)';
  const RUN_ON = 'rgba(232,226,212,0.3)';
  runBtn.style.cssText = [
    'position:fixed',
    `left:calc(${BASE_PX + 32}px + ${SAFE_L})`,
    `bottom:calc(60px + ${SAFE_B})`,
    'width:56px',
    'height:56px',
    'border-radius:50%',
    'font:bold 12px system-ui, sans-serif',
    'letter-spacing:0.5px',
    'color:#e8e2d4',
    `background:${RUN_OFF}`,
    'border:1px solid rgba(232,226,212,0.35)',
    'pointer-events:auto',
    'touch-action:manipulation',
    '-webkit-tap-highlight-color:transparent',
  ].join('; ');

  const caption = document.createElement('div');
  caption.textContent = 'Stick: walk · Drag scene: look';
  caption.style.cssText = [
    'position:fixed',
    `left:calc(16px + ${SAFE_L})`,
    `bottom:calc(${BASE_PX + 30}px + ${SAFE_B})`,
    'font:11px system-ui, sans-serif',
    'color:rgba(232,226,212,0.9)',
    'background:rgba(11,14,20,0.6)',
    'padding:4px 8px',
    'border-radius:6px',
    'pointer-events:none',
    'max-width:calc(100vw - 32px)',
    'box-sizing:border-box',
  ].join('; ');

  root.appendChild(base);
  root.appendChild(runBtn);
  root.appendChild(caption);
  document.body.appendChild(root);

  // --- stick pointer handling (own pointerId; canvas look uses another) ---
  let stickPointerId = null;

  function applyStick(dx, dy) {
    knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    if (Math.hypot(dx, dy) < DEAD_ZONE_PX) {
      fp.touch.x = 0;
      fp.touch.y = 0;
      return;
    }
    fp.touch.x = dx / TRAVEL_PX;
    fp.touch.y = -dy / TRAVEL_PX; // screen y grows down; stick up = forward
  }

  function resetStick() {
    stickPointerId = null;
    applyStick(0, 0);
  }

  function trackStick(event) {
    const rect = base.getBoundingClientRect();
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > TRAVEL_PX) {
      dx = (dx / len) * TRAVEL_PX;
      dy = (dy / len) * TRAVEL_PX;
    }
    applyStick(dx, dy);
  }

  base.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (stickPointerId !== null) return; // one stick finger at a time
    stickPointerId = event.pointerId;
    if (base.setPointerCapture) {
      // Capture keeps moves flowing even if the finger leaves the base;
      // synthetic/inactive pointers can make this throw — ignore then.
      try { base.setPointerCapture(event.pointerId); } catch (err) { /* no capture */ }
    }
    trackStick(event);
  });
  base.addEventListener('pointermove', (event) => {
    if (event.pointerId !== stickPointerId) return;
    event.preventDefault();
    trackStick(event);
  });
  function stickEnd(event) {
    if (event.pointerId !== stickPointerId) return;
    resetStick();
  }
  base.addEventListener('pointerup', stickEnd);
  base.addEventListener('pointercancel', stickEnd);

  runBtn.addEventListener('click', () => {
    fp.touch.sprint = !fp.touch.sprint;
    runBtn.style.background = fp.touch.sprint ? RUN_ON : RUN_OFF;
    runBtn.setAttribute('aria-pressed', String(fp.touch.sprint));
  });

  // A lost pointer (system gesture, app switch) must not leave the stick
  // deflected into the scene: window blur zeroes it while visible.
  window.addEventListener('blur', () => {
    if (root.style.display !== 'none') resetStick();
  });

  function setVisible(visible) {
    root.style.display = visible ? 'block' : 'none';
    if (!visible) {
      resetStick();
      fp.touch.sprint = false;
      runBtn.style.background = RUN_OFF;
      runBtn.setAttribute('aria-pressed', 'false');
    }
  }

  return {
    element: root,
    setVisible,
    get visible() { return root.style.display !== 'none'; },
    isTouchPrimary, // re-exported for callers that already imported this
  };
}