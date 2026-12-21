// ============================================================================
// infoPanel.js — T11 educational information system (master prompt §3.4).
//
// - Raycast click selection on the 3D canvas, with a drag threshold so
//   orbit/pan drags never trigger selection, and walk-mode rules so the
//   capture-click (main.js) keeps working: in walk mode an UNLOCKED click
//   only captures the pointer; while LOCKED, clicks select via the screen
//   center (crosshair).
// - Accessible object list: every catalogued object (src/data/objectData.js)
//   is a real <button> — keyboard/screen-reader reachable, independent of
//   the 3D view.
// - Side panel (max-width 360px, placed NEXT TO the object selection list
//   in the bottom-right corner — to its left, bottom-aligned; the list
//   matches its height from the start — cap height before opening, rendered
//   height while open — and scrolls; stacked above it on narrow viewports):
//   name, dimensions, materials,
//   function, references, certainty TEXT badge (never colour alone), and
//   <details> sections for expanded details — concise summaries by default
//   so the panel never overwhelms the 3D view (§3.4).
// - When opened by raycast, the clicked part's VERBATIM mesh metadata
//   (userData.biblical: id/refs/certainty/note from the structure META
//   tables) is shown under "Selected part".
// - Highlight: a Box3 union of the entry's part meshes, drawn as a
//   Box3Helper named 'infoPanelHighlight' (raycast no-op) added to
//   sceneManager.scene while open (the 13th scene child) and removed on
//   close (back to 12). Text-only entries (partIds: []) get NO highlight.
// - Escape closes the panel (window keydown; does NOT preventDefault, so
//   the walk-mode pointer-unlock path is untouched; V/F handling in main.js
//   is unaffected — different key codes).
//
// All UI is created in JS (no index.html changes). Styling mirrors the
// existing HUD (dark translucent panels, #e8e2d4 text).
// ============================================================================

import * as THREE from 'three';
import {
  OBJECTS,
  getObjectById,
  getObjectByPartId,
} from '../data/objectData.js';
// T22: mobile layout + touch rules (shared helpers).
import { isNarrowViewport, isTouchPrimary } from './viewport.js';

const HIGHLIGHT_COLOR = 0xe8c87a; // warm gold — decorative only
const HIGHLIGHT_NAME = 'infoPanelHighlight';
const DRAG_THRESHOLD_PX = 6; // pointer travel above this = drag, not click

export function createInfoPanel(sceneManager) {
  const canvas = sceneManager.renderer.domElement;

  // ------------------------------------------------------------------ state
  let currentEntry = null; // open aggregate entry (objectData OBJECTS item)
  let currentPart = null; // clicked mesh's verbatim userData.biblical | null
  let highlight = null; // THREE.Box3Helper | null
  let downX = 0;
  let downY = 0;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // ------------------------------------------------------------------- CSS
  const style = document.createElement('style');
  style.id = 'info-panel-styles';
  style.textContent = `
    #info-panel {
      /* Defaults only: positionPanel() places the open panel next to the
         object list (bottom-right) on open / list toggle / resize. */
      position: fixed; bottom: 12px; right: 12px; z-index: 12;
      width: min(360px, calc(100vw - 24px));
      /* border-box: the max-height cap IS the total rendered height
         (padding + border included), so the object list can match it
         exactly, from the start (cap) and while open (rendered). */
      box-sizing: border-box;
      /* Height cap reduced a further 10% (45% of the original max); UI
         choice. syncListToPanel() matches the list's height to this. */
      max-height: calc((100vh - 150px) * 0.45); overflow-y: auto;
      font: 13px/1.55 system-ui, sans-serif; color: #e8e2d4;
      background: rgba(11, 14, 20, 0.92);
      border: 1px solid rgba(232, 226, 212, 0.3); border-radius: 10px;
      padding: 12px 14px; display: none;
    }
    #info-panel .ip-header {
      display: flex; align-items: flex-start; gap: 8px;
      border-bottom: 1px solid rgba(232, 226, 212, 0.2);
      padding-bottom: 8px; margin-bottom: 8px;
    }
    #info-panel .ip-title { flex: 1 1 auto; font-size: 15px; }
    #info-panel .ip-badge {
      flex: 0 0 auto; font-size: 11px; line-height: 1.4;
      border: 1px solid rgba(232, 226, 212, 0.5); border-radius: 6px;
      padding: 2px 7px; max-width: 45%;
    }
    #info-panel .ip-close {
      flex: 0 0 auto; font: 14px/1 system-ui, sans-serif; color: #e8e2d4;
      background: transparent; border: 1px solid rgba(232, 226, 212, 0.35);
      border-radius: 6px; padding: 3px 8px; cursor: pointer;
    }
    #info-panel .ip-row { margin: 7px 0; }
    #info-panel .ip-label {
      display: block; font-size: 11px; letter-spacing: 0.06em;
      text-transform: uppercase; opacity: 0.75; margin-bottom: 2px;
    }
    #info-panel .ip-refs { font-size: 12px; opacity: 0.95; }
    #info-panel .ip-part {
      margin: 9px 0; padding: 8px 10px; font-size: 12px;
      border: 1px dashed rgba(232, 226, 212, 0.35); border-radius: 8px;
    }
    #info-panel details { margin: 7px 0; }
    #info-panel summary { cursor: pointer; opacity: 0.95; }
    #info-panel details p { margin: 6px 0 2px; font-size: 12.5px; opacity: 0.92; }
    #info-panel .ip-footer {
      margin-top: 10px; font-size: 11px; opacity: 0.7;
      border-top: 1px solid rgba(232, 226, 212, 0.15); padding-top: 6px;
    }
    #object-list {
      position: fixed; bottom: 12px; right: 12px; z-index: 12;
      font: 12px/1.5 system-ui, sans-serif; color: #e8e2d4;
      background: rgba(11, 14, 20, 0.85);
      border: 1px solid rgba(232, 226, 212, 0.25); border-radius: 8px;
      padding: 8px 10px; max-width: 300px;
    }
    #object-list summary { cursor: pointer; }
    #object-list .ip-hint { opacity: 0.75; margin: 6px 0 4px; }
    #object-list .ip-buttons {
      display: flex; flex-direction: column; gap: 3px;
      max-height: 42vh; overflow-y: auto; margin-top: 4px;
    }
    #object-list button {
      text-align: left; font: 12px/1.4 system-ui, sans-serif;
      color: #e8e2d4; background: rgba(232, 226, 212, 0.08);
      border: 1px solid rgba(232, 226, 212, 0.2); border-radius: 6px;
      padding: 4px 8px; cursor: pointer;
    }
    #object-list button:hover, #object-list button:focus {
      background: rgba(232, 226, 212, 0.18);
    }
    /* Phone viewport (narrow or short+touch, mirrors isPhoneViewport()):
       larger tap targets on the object list; the panel and list keep
       their corners, positionPanel()/syncListToPanel() apply the sheet
       geometry in JS. */
    @media (max-width: 700px), (pointer: coarse) and (max-height: 500px) {
      #object-list button { padding: 8px 10px; font-size: 12.5px; }
      #object-list summary { padding: 2px 0; }
    }
  `;
  document.head.appendChild(style);

  // ------------------------------------------------------------- panel DOM
  const panel = document.createElement('div');
  panel.id = 'info-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Object information panel');
  panel.tabIndex = -1;

  const header = document.createElement('div');
  header.className = 'ip-header';
  const titleEl = document.createElement('strong');
  titleEl.className = 'ip-title';
  const badgeEl = document.createElement('span');
  badgeEl.className = 'ip-badge';
  const closeBtn = document.createElement('button');
  closeBtn.className = 'ip-close';
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', 'Close information panel (Escape)');
  closeBtn.addEventListener('click', () => close());
  header.appendChild(titleEl);
  header.appendChild(badgeEl);
  header.appendChild(closeBtn);
  panel.appendChild(header);

  const body = document.createElement('div');
  panel.appendChild(body);
  document.body.appendChild(panel);

  // ------------------------------------------------------------ object list
  const listWrap = document.createElement('div');
  listWrap.id = 'object-list';
  const listDetails = document.createElement('details');
  const listSummary = document.createElement('summary');
  listSummary.textContent = `Objects (${OBJECTS.length}): select an object`;
  listDetails.appendChild(listSummary);
  const hint = document.createElement('div');
  hint.className = 'ip-hint';
  hint.textContent =
    'You can also click any object in the 3D view (drag to orbit; a drag never selects).';
  listDetails.appendChild(hint);
  const buttons = document.createElement('div');
  buttons.className = 'ip-buttons';
  for (const entry of OBJECTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.entryId = entry.id;
    b.textContent =
      entry.partIds.length === 0
        ? `${entry.name} (text only)`
        : entry.name;
    b.setAttribute(
      'aria-label',
      `Open information panel for ${entry.name}${entry.partIds.length === 0 ? ' (text-only entry)' : ''}`
    );
    b.addEventListener('click', () => openEntry(entry, null));
    buttons.appendChild(b);
  }
  listDetails.appendChild(buttons);
  listWrap.appendChild(listDetails);
  document.body.appendChild(listWrap);

  // ------------------------------------------------------------- positioning
  // The open panel appears NEXT TO the object selection panel: to the
  // list's LEFT, bottom-aligned (12px gap) — it no longer covers the scene
  // controls in the old top-right slot. Narrow viewports where side-by-side
  // doesn't fit stack the panel ABOVE the list instead, capped to the
  // space available above it. Runs on open, on list toggle (the list's
  // size changes between collapsed/expanded), and on resize.
  const PANEL_GAP_PX = 12;
  // 'beside' (normal) | 'above' (narrow viewport) — set by positionPanel(),
  // read by syncListToPanel(): in 'above' mode the panel's inline cap is
  // DERIVED from the list's top edge, so matching the list to the panel's
  // rendered height would be circular (it oscillates between two sizes);
  // there the list simply keeps the CSS cap height.
  let placementMode = 'beside';
  function positionPanel() {
    const listRect = listWrap.getBoundingClientRect();

    if (isNarrowViewport()) {
      // Phone (T22): full-width bottom SHEET stacked above the object
      // list, height-capped so the 3D view keeps most of the screen.
      // The list stays reachable beneath it; UI choice, no scriptural
      // content — recorded in docs/implementation-log.md.
      placementMode = 'sheet';
      panel.style.top = 'auto';
      panel.style.left = '12px';
      panel.style.right = '12px';
      panel.style.width = 'auto';
      panel.style.bottom =
        `${window.innerHeight - listRect.top + PANEL_GAP_PX}px`;
      panel.style.maxHeight =
        `${Math.max(140, Math.min(
          Math.round(window.innerHeight * 0.42),
          listRect.top - PANEL_GAP_PX * 2
        ))}px`;
      return;
    }

    // Desktop-ish: clear any sheet-mode remnants (phone -> wide resize),
    // then beside-or-above as before.
    panel.style.left = '';
    panel.style.width = '';
    const panelW = Math.min(360, window.innerWidth - 24);
    if (listRect.left >= panelW + PANEL_GAP_PX * 2) {
      // Beside the list: right edge PANEL_GAP_PX left of the list's left.
      placementMode = 'beside';
      panel.style.top = 'auto';
      panel.style.bottom = '12px';
      panel.style.right =
        `${window.innerWidth - listRect.left + PANEL_GAP_PX}px`;
      panel.style.maxHeight = ''; // the CSS cap applies
    } else {
      // Above the list: bottom edge PANEL_GAP_PX over the list's top.
      placementMode = 'above';
      panel.style.top = 'auto';
      panel.style.right = '12px';
      panel.style.bottom =
        `${window.innerHeight - listRect.top + PANEL_GAP_PX}px`;
      panel.style.maxHeight =
        `${Math.max(120, listRect.top - PANEL_GAP_PX * 2)}px`;
    }
  }

  listDetails.addEventListener('toggle', () => {
    refreshPanelLayout(); // an expanded list is sized from the start,
    // even before the info panel has ever been opened
  });
  window.addEventListener('resize', () => {
    // The cap is viewport-based (vh): re-sync while either panel is up.
    if (isOpen() || listDetails.open) refreshPanelLayout();
  });

  // Height match: the object list's height equals the info panel's — the
  // panel's RENDERED height while it is open, its max-height CAP before
  // anything is opened (so the list is matched from the start). Both panels
  // are bottom-aligned at 12px, so equal heights align the top edges.
  // Collapsed list → natural sizing.
  //
  // The buttons area is the scroll container, but FLEXBOX CANNOT REACH IT:
  // <details> wraps its non-summary children in an internal content box, so
  // .ip-buttons never becomes a flex item (verified headlessly — it stayed
  // at its natural ~580px inside a 150px list, no scrollbar). Instead we
  // MEASURE the space above the buttons (summary + hint + margins, fully
  // accounted for by their rendered positions) and cap .ip-buttons to the
  // exact remainder — its overflow-y: auto then engages with a working
  // scrollbar, and summary/hint stay pinned above it.
  function resetListSizing() {
    listWrap.style.height = '';
    listWrap.style.boxSizing = '';
    listWrap.style.overflow = '';
    buttons.style.maxHeight = '';
  }

  function panelCapPx() {
    // The CSS max-height cap as a resolved px value — viewport units
    // resolve even while the panel is display:none. Any inline override
    // (ABOVE-mode placement) is IGNORED — temporarily cleared — because
    // the cap is the "from the start" height the list must match.
    const inline = panel.style.maxHeight;
    if (inline) panel.style.maxHeight = '';
    const px = parseFloat(getComputedStyle(panel).maxHeight);
    if (inline) panel.style.maxHeight = inline;
    return Number.isFinite(px) && px > 0 ? px : null;
  }

  function syncListToPanel() {
    if (!listDetails.open) return resetListSizing();
    // Phone (T22): the list is an independent scrollable sheet; no height
    // matching against the panel (in sheet mode the panel stacks ABOVE
    // the list and is capped separately in positionPanel). The buttons
    // area gets a simple viewport cap instead of the measured match.
    if (isNarrowViewport()) {
      listWrap.style.height = '';
      listWrap.style.boxSizing = '';
      listWrap.style.overflow = '';
      buttons.style.maxHeight = '32vh';
      return;
    }
    // Beside: match the panel's RENDERED height while it is open (exact —
    // the placement is bottom-aligned and does not depend on the list's
    // height). Above: the panel's cap is derived from the list's top, so
    // matching would be circular — the list keeps the CSS cap instead.
    const h =
      isOpen() && placementMode === 'beside'
        ? panel.offsetHeight
        : panelCapPx();
    if (h === null) return resetListSizing();
    // Outer box: exactly the panel's height.
    listWrap.style.boxSizing = 'border-box';
    listWrap.style.height = `${h}px`;
    listWrap.style.overflow = 'hidden'; // safety net: never bleed past h
    // Buttons area: uncapped for the measure pass, then capped to exactly
    // the remaining space. max-height never shifts an element's top edge,
    // so the measured top stays valid after the cap is applied.
    //
    // Arithmetic: h (border-box) = topChrome + above + buttonsH +
    // bottomChrome, where topChrome = wrap's border+padding + the
    // summary/hint stack. btnTop - wrapRect.top IS topChrome + above, so
    // buttonsH = h - thatOffset - bottomChrome. (Subtracting the top
    // border/padding from the offset as well would under-subtract by
    // exactly that amount — the list would overflow its box.)
    buttons.style.maxHeight = 'none';
    const wrapRect = listWrap.getBoundingClientRect();
    const btnTop = buttons.getBoundingClientRect().top;
    const cs = getComputedStyle(listWrap);
    const offset = btnTop - wrapRect.top; // top chrome + content above
    const below =
      parseFloat(cs.borderBottomWidth) + parseFloat(cs.paddingBottom);
    buttons.style.maxHeight = `${Math.max(40, h - offset - below)}px`;
  }

  // Position + height-match pipeline. While the panel is CLOSED, placement
  // is skipped entirely — positionPanel() would write an inline max-height
  // onto the hidden panel (ABOVE mode), polluting panelCapPx() — and only
  // the list sync runs (to the CSS cap, "from the start").
  function refreshPanelLayout() {
    if (!isOpen()) return syncListToPanel();
    positionPanel();
    syncListToPanel();
    positionPanel();
  }

  // -------------------------------------------------------------- highlight
  function clearHighlight() {
    if (highlight) {
      sceneManager.scene.remove(highlight);
      highlight = null;
    }
  }

  function setHighlight(entry) {
    clearHighlight();
    if (entry.partIds.length === 0) return; // text-only entry: no highlight
    const ids = new Set(entry.partIds);
    const box = new THREE.Box3();
    let found = false;
    sceneManager.scene.traverse((obj) => {
      if (obj.isMesh && obj.userData.biblical && ids.has(obj.userData.biblical.id)) {
        box.union(new THREE.Box3().setFromObject(obj));
        found = true;
      }
    });
    if (!found) return; // no meshes carry this entry's parts (should not happen)
    highlight = new THREE.Box3Helper(box, HIGHLIGHT_COLOR);
    highlight.name = HIGHLIGHT_NAME;
    highlight.raycast = () => {}; // never intercept selection rays
    sceneManager.scene.add(highlight);
  }

  // ------------------------------------------------------------ render panel
  function addRow(labelText, valueText) {
    const row = document.createElement('div');
    row.className = 'ip-row';
    const label = document.createElement('span');
    label.className = 'ip-label';
    label.textContent = labelText;
    const value = document.createElement('div');
    value.textContent = valueText;
    row.appendChild(label);
    row.appendChild(value);
    body.appendChild(row);
  }

  function renderPanel(entry, part) {
    body.textContent = ''; // clear previous content
    titleEl.textContent = entry.name;
    badgeEl.textContent = entry.certainty;

    addRow('Dimensions', entry.dims);
    addRow('Materials', entry.materials);
    addRow('Function', entry.function);

    const refsRow = document.createElement('div');
    refsRow.className = 'ip-row';
    const refsLabel = document.createElement('span');
    refsLabel.className = 'ip-label';
    refsLabel.textContent = 'Biblical references';
    const refsEl = document.createElement('div');
    refsEl.className = 'ip-refs';
    refsEl.textContent = entry.refs.join(' · ');
    refsRow.appendChild(refsLabel);
    refsRow.appendChild(refsEl);
    body.appendChild(refsRow);

    if (part) {
      const partEl = document.createElement('div');
      partEl.className = 'ip-part';
      const partTitle = document.createElement('strong');
      partTitle.textContent = `Selected part: ${part.label || part.id}`;
      const partCertainty = document.createElement('span');
      partCertainty.className = 'ip-badge';
      partCertainty.style.marginLeft = '6px';
      partCertainty.textContent = part.certainty;
      const partRefs = document.createElement('div');
      partRefs.className = 'ip-refs';
      partRefs.style.marginTop = '4px';
      partRefs.textContent = (part.refs || []).join(' · ');
      const partNote = document.createElement('div');
      partNote.style.marginTop = '4px';
      partNote.textContent = part.note || '';
      partEl.appendChild(partTitle);
      partEl.appendChild(partCertainty);
      partEl.appendChild(partRefs);
      partEl.appendChild(partNote);
      body.appendChild(partEl);
    }

    for (const section of entry.detail || []) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = section.title;
      details.appendChild(summary);
      for (const paragraph of section.body || []) {
        const p = document.createElement('p');
        p.textContent = paragraph;
        details.appendChild(p);
      }
      body.appendChild(details);
    }

    const footer = document.createElement('div');
    footer.className = 'ip-footer';
    footer.textContent =
      'Refs and per-part notes quote Scripture; INFERRED scene choices and ' +
      'disputed readings are labeled in the text.';
    body.appendChild(footer);
  }

  // ------------------------------------------------------------- open/close
  function openEntry(entry, part) {
    currentEntry = entry;
    currentPart = part || null;
    renderPanel(entry, currentPart);
    panel.style.display = 'block';
    refreshPanelLayout(); // next to the list + height match
    setHighlight(entry);
  }

  function close() {
    currentEntry = null;
    currentPart = null;
    panel.style.display = 'none';
    panel.style.maxHeight = ''; // clear any inline cap override (above mode)
    syncListToPanel(); // an expanded list stays matched (to the cap)
    clearHighlight();
  }

  function isOpen() {
    return currentEntry !== null;
  }

  // ------------------------------------------------------------- selection
  function meshIsVisible(obj) {
    let o = obj;
    while (o) {
      if (o.visible === false) return false;
      o = o.parent;
    }
    return true;
  }

  /**
   * Raycast at client coords (or the screen center when clientX/Y are
   * omitted — walk-mode crosshair). Returns { entry, part } or null.
   * Invisible meshes (e.g. the hidden D-6 overlay) are skipped so their
   * positions still select what is actually visible behind them.
   */
  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (clientX === undefined || clientY === undefined) {
      ndc.set(0, 0); // screen center (crosshair)
    } else {
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    }
    raycaster.setFromCamera(ndc, sceneManager.camera);
    const hits = raycaster.intersectObject(sceneManager.scene, true);
    for (const hit of hits) {
      if (!meshIsVisible(hit.object)) continue;
      let obj = hit.object;
      while (obj) {
        const biblical = obj.userData && obj.userData.biblical;
        if (biblical) {
          const entry = getObjectByPartId(biblical.id);
          return entry ? { entry, part: biblical } : null;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    downX = event.clientX;
    downY = event.clientY;
  });

  canvas.addEventListener('click', (event) => {
    // Drag threshold: orbit/pan drags end with a click event too — ignore
    // them so selection never fires while the user is moving the camera.
    const travel = Math.hypot(event.clientX - downX, event.clientY - downY);
    if (travel > DRAG_THRESHOLD_PX) return;

    if (sceneManager.isFirstPerson()) {
      const fp = sceneManager.firstPerson;
      const locked = !!(fp && fp.enabled && fp.controls
        && fp.controls.isLocked);
      // Desktop: an unlocked walk-mode click belongs to the pointer-
      // capture path (main.js owns that); selection happens via the
      // crosshair while locked. Touch devices have no pointer lock, so
      // taps select directly at the tap point, like orbit mode (T22 —
      // the drag threshold above already filters look-drags).
      if (!locked && !isTouchPrimary()) return;
      const hit = locked ? pick() : pick(event.clientX, event.clientY);
      if (hit) openEntry(hit.entry, hit.part);
      else if (isOpen()) close();
      return;
    }

    const hit = pick(event.clientX, event.clientY);
    if (hit) {
      openEntry(hit.entry, hit.part);
    } else if (isOpen()) {
      close(); // clean click on empty space = deselect
    }
  });

  // Escape closes the panel. No preventDefault: the browser's pointer-unlock
  // path (walk mode) and main.js's V/F handling are untouched.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && isOpen()) close();
  });

  // ------------------------------------------------------------------ API
  return {
    /** Open by aggregate entry id (object list path). True when opened. */
    openById(id) {
      const entry = getObjectById(id);
      if (!entry) return false;
      openEntry(entry, null);
      return true;
    },
    /** Open by mesh part id (userData.biblical.id). True when opened. */
    openByPartId(partId) {
      const entry = getObjectByPartId(partId);
      if (!entry) return false;
      openEntry(entry, null);
      return true;
    },
    close,
    isOpen,
    currentId() {
      return currentEntry ? currentEntry.id : null;
    },
    objectCount: OBJECTS.length,
    highlightName: HIGHLIGHT_NAME,
    elements: { panel, list: listWrap },
  };
}