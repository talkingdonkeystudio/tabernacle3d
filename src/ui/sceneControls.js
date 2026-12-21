// ============================================================================
// sceneControls.js — T12 scene-toggle cluster: the UI deferred from T05–T09
// ("UI wiring deferred to T11/T12") plus the guided-tour start button.
//
// Every toggle drives an EXISTING headless-verified SceneManager hook:
//   - cutaway            setCutawayMode()            (T09)
//   - covering layers    setCoveringLayerVisible()   (T05, peel/reveal)
//   - altar fire         setAltarFireVisible()       (T06; Lev 6:12–13 —
//     the passage is in docs/source-verses/ since the 2026-12-14 sweep)
//   - lampstand flames   setLampstandFlamesVisible() (T07)
//   - incense smoke      setIncenseSmokeVisible()    (T07)
//   - ark contents       setArkContentsOverlayVisible() (T08, D-6)
//
// Honesty labels on the UI itself: the covering-stack ORDER is disputed
// (U-1), the tachash translation is disputed (U-11), the Heb 9:4 overlay is
// OPTIONAL and hidden by default (D-6), the altar fire cites Lev 6:12–13
// (in docs/source-verses/ since the 2026-12-14 sweep).
//
// Placement: top-right, collapsible <details>, stacked directly below the
// walk button (top:12px, ~34px tall) — clear of the HUD (top-left), object
// list + info panel (bottom-right; the info panel opens NEXT TO the list),
// tour card (bottom-centre, or top-left below the HUD while the camera is
// inside the tent) and fp-help (bottom-left, walk mode only).
// T22 (mobile): COLLAPSED by default on phone viewports (narrow portrait
// <= 700 px, or short landscape with a touch pointer) so the cluster
// never covers the scene on first load; when opened it is height-capped +
// scrollable; tap rows and checkboxes get bigger.
// T24 (mobile): the cluster also COLLAPSES ITSELF when the guided tour
// starts on phone viewports (the open panel would sit over the tour card
// and scene for the whole run); desktop keeps the user's open/closed
// state. UI choice, no scriptural content.
// ============================================================================

import { isPhoneViewport } from './viewport.js';

// Layer keys exactly as SceneManager.setCoveringLayerVisible expects them,
// in stack order (innermost → outermost, transport-order scene choice).
const LAYER_KEYS = [
  { key: 'linenTabernacle', label: "Linen tabernacle (Cherubim)" },
  { key: 'goatsHairTent', label: "Goat-hair tent" },
  { key: 'ramsSkins', label: "Rams' skins dyed red" },
  { key: 'tachash', label: 'Tachash (translation disputed)' },
  { key: 'goatskins', label: 'Goatskins' },
];

export function createSceneControls(sceneManager, { onStartTour, onStartVR } = {}) {
  const root = document.createElement('div');
  root.id = 'scene-controls';
  root.style.cssText = [
    // Top-right corner, below the walk button (same slot convention as the
    // info panel: top:56px right:12px).
    'position:fixed', 'top:56px', 'right:12px',
    'z-index:11',
    'font:12px/1.5 system-ui, sans-serif', 'color:#e8e2d4',
    'background:rgba(11,14,20,0.85)',
    'border:1px solid rgba(232,226,212,0.25)', 'border-radius:8px',
    'padding:8px 12px', 'max-width:min(420px, calc(100vw - 24px))',
    // T22: border-box so the max-width cap (viewport minus the 12px
    // margins) is the TOTAL box; content-box let padding+border push the
    // panel wider than the cap on phones (measured 378px on a 390px
    // viewport, overflowing the left margin).
    'box-sizing:border-box',
  ].join(';');

  const details = document.createElement('details');
  // T22: open on desktop; COLLAPSED on phone viewports (narrow portrait,
  // or short landscape with a touch pointer) so the cluster (buttons +
  // 10 toggles) never covers the scene on first load. The user opens it
  // deliberately; the cap below keeps it scrollable.
  details.open = !isPhoneViewport();
  const summary = document.createElement('summary');
  summary.textContent = 'Scene controls';
  summary.style.cssText = 'cursor:pointer;';
  details.appendChild(summary);

  const panelEl = document.createElement('div');
  panelEl.style.cssText = 'margin-top:6px; display:flex; flex-direction:column; gap:4px;';

  // ------------------------------------------------------------- tour start
  const tourBtn = document.createElement('button');
  tourBtn.type = 'button';
  tourBtn.id = 'tour-start-btn';
  tourBtn.textContent = 'Start guided tour (14 stops)';
  // Styling lives in the #tabernacle-ui-styles block below (T22): the
  // phone breakpoint must be able to grow the tap target, and inline
  // styles would win over a media query.
  tourBtn.addEventListener('click', () => {
    const started = onStartTour ? onStartTour() : false;
    // T24: on phone viewports the open cluster (two buttons + 10 toggle
    // rows) would sit over the scene for the whole tour run, so collapse
    // it when the tour starts; the user can re-open it deliberately.
    // Desktop keeps whatever state the user left it in. UI choice, no
    // scriptural content (docs/implementation-log.md).
    if (started && isPhoneViewport()) details.open = false;
  });
  panelEl.appendChild(tourBtn);

  // T14: VR entry button. The click handler is provided by main.js (it owns
  // the VRExperience instance); the button never claims what the device can
  // do — the label reflects the detected capability summary.
  const vrBtn = document.createElement('button');
  vrBtn.type = 'button';
  vrBtn.id = 'vr-start-btn';
  vrBtn.textContent = 'Enter VR';
  if (onStartVR) {
    vrBtn.addEventListener('click', () => onStartVR());
  } else {
    vrBtn.disabled = true;
    vrBtn.title = 'VR is unavailable in this build.';
  }
  panelEl.appendChild(vrBtn);

  // -------------------------------------------------------------- checkbox
  function addCheckbox(labelText, hint, initial, onChange) {
    const row = document.createElement('label');
    row.style.cssText = 'display:flex; align-items:baseline; gap:6px; cursor:pointer;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = initial;
    const span = document.createElement('span');
    span.textContent = labelText;
    row.appendChild(cb);
    row.appendChild(span);
    if (hint) {
      const small = document.createElement('span');
      small.style.cssText = 'opacity:0.7; font-size:11px;';
      small.textContent = hint;
      row.appendChild(small);
    }
    cb.addEventListener('change', () => onChange(cb.checked));
    panelEl.appendChild(row);
    return cb;
  }

  // ------------------------------------------------------------- cutaway
  const divider1 = document.createElement('div');
  divider1.style.cssText =
    'border-top:1px solid rgba(232,226,212,0.15); margin:4px 0;';
  panelEl.appendChild(divider1);

  const cutawayCb = addCheckbox(
    'Cutaway',
    '(hide all five coverings; stack order disputed)',
    false,
    (checked) => {
      sceneManager.setCutawayMode(checked);
      // Sync: cutaway on = every layer off; cutaway off = every layer on.
      for (const { cb } of layerCbs) cb.checked = !checked;
    }
  );

  // -------------------------------------------------------- layer peel (5)
  const layerCbs = LAYER_KEYS.map(({ key, label }) => ({
    key,
    cb: addCheckbox(
      label,
      null,
      true, // all layers visible by default (built state)
      (checked) => {
        sceneManager.setCoveringLayerVisible(key, checked);
        // If the user re-shows/hides one layer while "Cutaway" is ticked,
        // the cutaway is no longer accurate — untick it.
        if (cutawayCb.checked) cutawayCb.checked = false;
      }
    ),
  }));

  // ------------------------------------------------- fire / flames / smoke
  const divider2 = document.createElement('div');
  divider2.style.cssText =
    'border-top:1px solid rgba(232,226,212,0.15); margin:4px 0;';
  panelEl.appendChild(divider2);

  const fireCb = addCheckbox(
    'Altar fire',
    '(Lev 6:12–13, kept burning; scene representation)',
    true,
    (checked) => sceneManager.setAltarFireVisible(checked)
  );

  const flamesCb = addCheckbox(
    'Lampstand flames',
    '(25:37; Lev 24:2–4, kept burning)',
    true,
    (checked) => sceneManager.setLampstandFlamesVisible(checked)
  );

  const smokeCb = addCheckbox(
    'Incense smoke',
    '(scene representation, inferred)',
    true,
    (checked) => sceneManager.setIncenseSmokeVisible(checked)
  );

  // ------------------------------------------------- ark contents overlay
  const divider3 = document.createElement('div');
  divider3.style.cssText =
    'border-top:1px solid rgba(232,226,212,0.15); margin:4px 0;';
  panelEl.appendChild(divider3);

  const overlayCb = addCheckbox(
    "Manna urn + Aaron's rod",
    '(per Hebrews 9:4, optional overlay; ark turns see-through)',
    false, // HIDDEN by default (D-6)
    (checked) => sceneManager.setArkContentsOverlayVisible(checked)
  );

  // ---------------------------------------------------------- tribal camps
  const divider4 = document.createElement('div');
  divider4.style.cssText =
    'border-top:1px solid rgba(232,226,212,0.15); margin:4px 0;';
  panelEl.appendChild(divider4);

  const campsCb = addCheckbox(
    'Tribal camps',
    '(Num 2, arrangement explicit; layout inferred)',
    true, // visible by default (T15)
    (checked) => sceneManager.setCampsVisible(checked)
  );

  details.appendChild(panelEl);
  root.appendChild(details);

  // T22: stylesheet for this cluster. Base styles for the tour/VR buttons
  // live here (not inline) so the phone breakpoint can grow their tap
  // targets; the narrow rules cap the open panel (scrollable) and enlarge
  // rows/checkboxes. The root's own inline styles are untouched.
  const narrowStyles = document.createElement('style');
  narrowStyles.id = 'tabernacle-ui-styles';
  narrowStyles.textContent = `
    #tour-start-btn, #vr-start-btn {
      font: 12.5px system-ui, sans-serif; color: #e8e2d4;
      border-radius: 6px; padding: 5px 10px; cursor: pointer;
      margin-bottom: 4px;
    }
    #tour-start-btn {
      background: rgba(122, 184, 232, 0.18);
      border: 1px solid rgba(122, 184, 232, 0.5);
    }
    #vr-start-btn {
      background: rgba(88, 200, 184, 0.16);
      border: 1px solid rgba(88, 200, 184, 0.5);
    }
    #vr-start-btn:disabled { opacity: 0.5; cursor: default; }
    /* Phone viewport: narrow (portrait) or short + touch (landscape).
       Mirrors isPhoneViewport() in src/ui/viewport.js. */
    @media (max-width: 700px), (pointer: coarse) and (max-height: 500px) {
      #scene-controls summary { padding: 5px 0; }
      #scene-controls details[open] > div {
        max-height: 52vh; overflow-y: auto;
      }
      #scene-controls label { padding: 3px 0; }
      #scene-controls input[type="checkbox"] {
        width: 17px; height: 17px; flex: 0 0 auto;
      }
      #tour-start-btn, #vr-start-btn {
        padding: 9px 12px; font-size: 13px; min-height: 38px;
        box-sizing: border-box;
      }
    }
  `;
  document.head.appendChild(narrowStyles);

  document.body.appendChild(root);

  return {
    root,
    tourBtn,
    vrBtn,
    cutawayCb,
    layerCbs, // [{ key, cb }]
    fireCb,
    flamesCb,
    smokeCb,
    overlayCb,
    campsCb,
  };
}
