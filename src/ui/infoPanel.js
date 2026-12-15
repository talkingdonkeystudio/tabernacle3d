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
// - Side panel (max-width 360px, right side): name, dimensions, materials,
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
      position: fixed; top: 56px; right: 12px; z-index: 12;
      width: min(360px, calc(100vw - 24px));
      max-height: calc(100vh - 150px); overflow-y: auto;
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
  listSummary.textContent = `Objects (${OBJECTS.length}) — select an object`;
  listDetails.appendChild(listSummary);
  const hint = document.createElement('div');
  hint.className = 'ip-hint';
  hint.textContent =
    'You can also click any object in the 3D view (drag to orbit — a drag never selects).';
  listDetails.appendChild(hint);
  const buttons = document.createElement('div');
  buttons.className = 'ip-buttons';
  for (const entry of OBJECTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.entryId = entry.id;
    b.textContent =
      entry.partIds.length === 0
        ? `${entry.name} — text only`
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
      partTitle.textContent = `Selected part: ${part.id}`;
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
      'Refs / certainty / per-part notes are verbatim from the structure metadata (src/structures/*.js). ' +
      'INFERRED scene choices are labeled in the text — see docs/uncertainties-and-inferences.md.';
    body.appendChild(footer);
  }

  // ------------------------------------------------------------- open/close
  function openEntry(entry, part) {
    currentEntry = entry;
    currentPart = part || null;
    renderPanel(entry, currentPart);
    panel.style.display = 'block';
    setHighlight(entry);
  }

  function close() {
    currentEntry = null;
    currentPart = null;
    panel.style.display = 'none';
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
      // Unlocked walk-mode click = pointer capture only (main.js owns that
      // path); selection happens via the crosshair while locked.
      if (fp && fp.enabled && fp.controls && !fp.controls.isLocked) return;
      const hit = pick();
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