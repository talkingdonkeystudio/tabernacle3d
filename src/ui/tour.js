// ============================================================================
// tour.js — T12 guided tour controller + UI (master prompt §3.5, T12 spec).
//
// Design:
//   - 14 ordered stops from src/data/tourContent.js (§3.5 wording verbatim).
//   - T25 NARRATION: each stop's card text was replaced by a spoken
//     narration (src/data/tourContent.js `narration`, synthesized with
//     KittenTTS voice Leo into public/audio/tour/stop-NN.mp3). The card
//     now shows ONLY the step counter, the title, and a narration player
//     (play/pause, seek bar, elapsed/total time). The tour advances ONLY
//     when the narration audio has completed: the 'ended' event arms a
//     short post-narration beat (POST_NARRATION_DWELL_MS, SCENE CHOICE),
//     then the next flight begins. While audio plays, no auto-advance
//     happens at all.
//   - FALLBACK: if the audio cannot play (missing file, autoplay blocked),
//     the state goes 'failed' and the original dwell-timer behavior
//     (TOUR_DWELL_MS per stop) carries the tour, so it never stalls. The
//     player button can still start audio manually.
//   - Camera transitions: ease-in-out-cubic lerp of camera.position AND
//     orbit target over TOUR_TRANSITION_S seconds, driven by update(dt).
//     Interactive frames come from sceneManager.onFrame (SceneManager calls
//     it AFTER controls.update() so tour-written camera state wins the
//     frame); the deterministic headless self-check bypasses the loop and
//     calls update(dt) directly with a fixed dt (same pattern as T10's
//     firstPerson.step(dt)).
//   - Orbit controls are DISABLED during a transition and re-enabled on
//     arrival; a user pointerdown during a transition CANCELS it
//     (interrupt()) so dragging never fights the tour and the user is never
//     trapped. An interrupted flight still counts as arriving: the stop's
//     narration starts once, whether the flight completed or was cancelled.
//     Exit always restores the exact pre-tour camera state.
//   - Highlight: Box3 union of the active stop's objectData entries, drawn
//     as a Box3Helper named 'tourHighlight' (cool blue, distinct from the
//     info panel's gold 'infoPanelHighlight'; raycast stubbed). Removed on
//     exit (scene children back to baseline).
//   - Card UI: ADAPTIVE placement — bottom-centre for exterior viewpoints,
//     top-left below the navigation HUD while the CAMERA is inside the
//     tabernacle (the interior stops' view of the Most Holy Place
//     furnishings must stay clear; scene choice).
//     T23 (mobile): the phone tap-target sizing and short-viewport height
//     cap remain; the T23 text clamp / Details toggle were REMOVED by T25
//     (there is no card text left to expand).
//   - Pause/Resume freezes everything: the narration audio and the
//     post-narration beat together (the player button mirrors the same
//     state). The last stop does not wrap (auto-advance pauses there).
//   - Navigation coexistence: start() exits walk mode first (FP would own
//     the camera); while the tour is active, main.js routes V/walk-button
//     through exit({instant:true}) so FP entry never snapshots a
//     mid-flight camera. Escape exits the tour (infoPanel's own Escape
//     handler still closes the panel — both may fire; that is intended).
//   - Straight-line transitions may pass through fabric partitions
//     (walk-through per D-14) and are NOT collision-checked — the tour
//     flies a camera, not a player (labeled in tourContent.js + docs).
// ============================================================================

import * as THREE from 'three';
import { TOUR_STOPS } from '../data/tourContent.js';
import { getObjectById } from '../data/objectData.js';
import { TENT_ANCHORS } from '../config/layout.js';
import { isPhoneViewport } from './viewport.js';

const TOUR_TRANSITION_S = 1.6; // SCENE CHOICE — spec silent on timing
const POST_NARRATION_DWELL_MS = 2000; // SCENE CHOICE — beat after the last word
const TOUR_DWELL_MS = 12000; // FALLBACK dwell per stop (audio unavailable only)
const HIGHLIGHT_COLOR = 0x7ab8e8; // cool blue — distinct from panel gold
const HIGHLIGHT_NAME = 'tourHighlight';

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const fmtTime = (sec) => {
  if (!isFinite(sec) || sec < 0) return '--:--';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
};

export function createTour(sceneManager) {
  const canvas = sceneManager.renderer.domElement;

  // ------------------------------------------------------------------ state
  let active = false;
  let stopIndex = 0;
  let paused = false;
  let dwellMs = TOUR_DWELL_MS; // fallback timer (audio 'failed' only)
  let dwellElapsedMs = 0;
  let postMs = 0; // post-narration beat timer (narration 'ended' only)
  let postNarrationDwellMs = POST_NARRATION_DWELL_MS;
  // Narration state machine: 'idle' | 'pending' (loaded, not started)
  // | 'playing' | 'paused' (mid-narration) | 'ended' | 'failed'.
  let narrState = 'idle';
  let narrPending = false; // narration start owed for the current stop
  let transition = null; // { fromPos, fromTarget, toPos, toTarget, t } | null
  let savedState = null; // { pos: Vector3, target: Vector3 } pre-tour camera
  let highlight = null; // THREE.Box3Helper | null

  // ------------------------------------------------------------ narration
  const narration = new Audio();
  narration.preload = 'auto';

  function narrationUrl(index) {
    const nn = String(index + 1).padStart(2, '0');
    return new URL('audio/tour/stop-' + nn + '.mp3', document.baseURI).href;
  }

  function tryPlayNarration() {
    if (!active || paused || narrState !== 'pending') return;
    const p = narration.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay blocked or file missing: fall back to the dwell timer
        // so the tour never stalls; the player button can still play.
        if (narrState === 'pending') {
          narrState = 'failed';
          updatePlayerUI();
        }
      });
    }
  }

  narration.addEventListener('play', () => {
    if (!active) return;
    narrState = 'playing';
    postMs = 0; // a (re)play re-arms the wait: the tour holds again
    updatePlayerUI();
  });
  narration.addEventListener('pause', () => {
    if (!active) return;
    if (narrState === 'playing') narrState = 'paused';
    updatePlayerUI();
  });
  narration.addEventListener('ended', () => {
    if (!active) return;
    narrState = 'ended';
    postMs = 0;
    updatePlayerUI();
  });
  narration.addEventListener('error', () => {
    if (!active) return;
    narrState = 'failed'; // fallback: the dwell timer carries the tour
    updatePlayerUI();
  });
  narration.addEventListener('timeupdate', updatePlayerUI);
  narration.addEventListener('durationchange', updatePlayerUI);
  narration.addEventListener('loadedmetadata', updatePlayerUI);

  // ---------------------------------------------------------------- card UI
  const card = document.createElement('div');
  card.id = 'tour-card';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', 'Guided tour');
  // Geometry (top/left/bottom/transform) is owned by positionCard() below —
  // placement is ADAPTIVE: bottom-centre outside the tent, top-left below
  // the navigation HUD inside it.
  card.style.cssText = [
    'position:fixed',
    'z-index:12', 'display:none',
    'width:min(560px, calc(100vw - 24px))',
    'font:13px/1.5 system-ui, sans-serif', 'color:#e8e2d4',
    'background:rgba(11,14,20,0.92)',
    'border:1px solid rgba(232,226,212,0.35)', 'border-radius:10px',
    'padding:12px 14px',
    // T22: border-box so the width cap (viewport minus the 12px margins)
    // is the TOTAL box; content-box made the card 30px wider than the
    // viewport on phones (396px on a 390px screen, overflowing both
    // edges). Desktop: the card is now exactly min(560, vw-24) wide.
    'box-sizing:border-box',
  ].join(';');

  const counterEl = document.createElement('div');
  counterEl.style.cssText =
    'font-size:11px; letter-spacing:0.06em; text-transform:uppercase; opacity:0.75;';
  const headerRow = document.createElement('div');
  headerRow.className = 'tour-header-row';
  headerRow.appendChild(counterEl);
  const titleEl = document.createElement('strong');
  titleEl.style.cssText = 'display:block; font-size:15px; margin:2px 0 6px;';

  // T25: narration player row (replaces the old body/refs text block).
  const playerRow = document.createElement('div');
  playerRow.className = 'tour-player';
  playerRow.setAttribute('role', 'group');
  playerRow.setAttribute('aria-label', 'Narration player');
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'tour-btn tour-play';
  playBtn.textContent = '▶'; // ▶
  playBtn.setAttribute('aria-label', 'Play narration');
  const trackEl = document.createElement('div');
  trackEl.className = 'tour-track';
  trackEl.setAttribute('role', 'slider');
  trackEl.setAttribute('aria-label', 'Narration position');
  trackEl.setAttribute('aria-valuemin', '0');
  trackEl.setAttribute('aria-valuemax', '100');
  trackEl.tabIndex = 0;
  const fillEl = document.createElement('div');
  fillEl.className = 'tour-fill';
  trackEl.appendChild(fillEl);
  const timeEl = document.createElement('div');
  timeEl.className = 'tour-time';
  timeEl.textContent = '0:00 / --:--';
  playerRow.appendChild(playBtn);
  playerRow.appendChild(trackEl);
  playerRow.appendChild(timeEl);

  const buttonsEl = document.createElement('div');
  buttonsEl.style.cssText = 'display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;';

  // T22: button styles live in the #tour-card-styles block below (not
  // inline) so the phone breakpoint can grow the tap targets; inline
  // styles would win over a media query.
  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'tour-btn';
  prevBtn.textContent = '← Previous';
  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'tour-btn';
  pauseBtn.textContent = 'Pause';
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'tour-btn';
  nextBtn.textContent = 'Next →';
  const exitBtn = document.createElement('button');
  exitBtn.type = 'button';
  exitBtn.className = 'tour-btn tour-exit';
  exitBtn.textContent = 'Exit tour';

  const cardStyles = document.createElement('style');
  cardStyles.id = 'tour-card-styles';
  cardStyles.textContent = `
    #tour-card .tour-btn {
      font: 12.5px system-ui, sans-serif; color: #e8e2d4;
      background: rgba(232, 226, 212, 0.1);
      border: 1px solid rgba(232, 226, 212, 0.35);
      border-radius: 6px; padding: 5px 12px; cursor: pointer;
    }
    #tour-card .tour-btn:disabled { opacity: 0.45; cursor: default; }
    #tour-card .tour-exit { margin-left: auto; }
    #tour-card .tour-header-row {
      display: flex; align-items: baseline; gap: 8px;
    }
    /* T25: narration player row. */
    #tour-card .tour-player {
      display: flex; align-items: center; gap: 8px; margin-top: 4px;
    }
    #tour-card .tour-play {
      flex: 0 0 auto; min-width: 40px; text-align: center;
      font-size: 13px; line-height: 1;
    }
    #tour-card .tour-track {
      flex: 1 1 auto; height: 6px; border-radius: 3px;
      background: rgba(232, 226, 212, 0.2);
      position: relative; cursor: pointer; touch-action: none;
    }
    #tour-card .tour-track:focus-visible {
      outline: 2px solid #7ab8e8; outline-offset: 2px;
    }
    #tour-card .tour-fill {
      position: absolute; left: 0; top: 0; bottom: 0; width: 0%;
      border-radius: 3px; background: #7ab8e8;
    }
    #tour-card .tour-time {
      flex: 0 0 auto; font-size: 11px; opacity: 0.75;
      font-variant-numeric: tabular-nums;
    }
    /* Phone viewport (narrow or short+touch, mirrors isPhoneViewport()):
       bigger tap targets on the controls. */
    @media (max-width: 700px), (pointer: coarse) and (max-height: 500px) {
      #tour-card .tour-btn {
        padding: 9px 15px; font-size: 13px; min-height: 38px;
        box-sizing: border-box;
      }
      #tour-card .tour-btn.tour-play {
        min-width: 44px; padding: 9px 12px;
      }
    }
    /* Short TOUCH viewports (landscape phones): even the card must not
       cover half the scene; hard height cap. Scoped to coarse pointers so
       short DESKTOP windows keep the classic uncapped card. */
    @media (pointer: coarse) and (max-height: 500px) {
      #tour-card { max-height: 40vh; overflow-y: auto; }
    }
  `;
  document.head.appendChild(cardStyles);

  buttonsEl.appendChild(prevBtn);
  buttonsEl.appendChild(pauseBtn);
  buttonsEl.appendChild(nextBtn);
  buttonsEl.appendChild(exitBtn);
  card.appendChild(headerRow);
  card.appendChild(titleEl);
  card.appendChild(playerRow);
  card.appendChild(buttonsEl);
  document.body.appendChild(card);

  // --------------------------------------------------------------- player UI
  function updatePlayerUI() {
    const playing = !paused && narrState === 'playing';
    playBtn.textContent = playing ? '❚❚' : '▶';
    playBtn.setAttribute(
      'aria-label',
      playing ? 'Pause narration' : 'Play narration'
    );
    const dur = narration.duration;
    timeEl.textContent =
      fmtTime(narration.currentTime) + ' / ' + fmtTime(dur);
    const frac =
      isFinite(dur) && dur > 0
        ? Math.min(1, Math.max(0, narration.currentTime / dur))
        : 0;
    fillEl.style.width = (frac * 100).toFixed(1) + '%';
    trackEl.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
  }

  // Seek: click/drag on the track, or keyboard (arrows / Home / End).
  // Seeking backwards after the narration ended counts as a replay: the
  // tour must wait for the narration again (state leaves 'ended').
  let seeking = false;
  function seekToClientX(clientX) {
    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const dur = narration.duration;
    if (!isFinite(dur) || dur <= 0) return;
    narration.currentTime = frac * dur;
    if (narrState === 'ended') {
      narrState = 'paused';
      postMs = 0;
    }
    updatePlayerUI();
  }
  trackEl.addEventListener('pointerdown', (e) => {
    if (!active) return;
    e.preventDefault();
    seeking = true;
    try { trackEl.setPointerCapture(e.pointerId); } catch (_) { /* ok */ }
    seekToClientX(e.clientX);
  });
  trackEl.addEventListener('pointermove', (e) => {
    if (seeking) seekToClientX(e.clientX);
  });
  const endSeek = (e) => {
    if (!seeking) return;
    seeking = false;
    try { trackEl.releasePointerCapture(e.pointerId); } catch (_) { /* ok */ }
  };
  trackEl.addEventListener('pointerup', endSeek);
  trackEl.addEventListener('pointercancel', endSeek);
  trackEl.addEventListener('keydown', (e) => {
    if (!active) return;
    const dur = narration.duration;
    if (!isFinite(dur) || dur <= 0) return;
    let t = null;
    if (e.key === 'ArrowLeft') t = Math.max(0, narration.currentTime - 5);
    else if (e.key === 'ArrowRight') t = Math.min(dur, narration.currentTime + 5);
    else if (e.key === 'Home') t = 0;
    else if (e.key === 'End') t = Math.max(0, dur - 0.25);
    if (t === null) return;
    e.preventDefault();
    narration.currentTime = t;
    if (narrState === 'ended') {
      narrState = 'paused';
      postMs = 0;
    }
    updatePlayerUI();
  });

  // Player button: one toggle for the whole narration. While it plays it
  // pauses (tour pauses with it); when paused it resumes; after the
  // narration ended it replays from the top; in 'failed'/'pending' it
  // attempts a manual start (also the recovery path when autoplay was
  // blocked).
  function onPlayToggle() {
    if (!active) return;
    if (paused) {
      resume();
      return;
    }
    if (narrState === 'playing') {
      pause();
      return;
    }
    if (narrState === 'ended') narration.currentTime = 0;
    const p = narration.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (narrState === 'pending') narrState = 'failed';
        updatePlayerUI();
      });
    }
  }
  playBtn.addEventListener('click', onPlayToggle);

  // ------------------------------------------------- adaptive placement
  // "Inside the tabernacle" = camera within the tent footprint (between the
  // west and east faces, north and south faces — TENT_ANCHORS, layout.js).
  // The bottom-centre card blocked the interior stops' view, so while the
  // CAMERA is inside the card moves to the top-left, directly below the
  // navigation HUD (top:12px; ~80px tall → bottom edge ~92px; 100px leaves
  // a small gap). Exterior viewpoints keep the original bottom-centre slot.
  // Placement follows the LIVE camera position (update() runs it every
  // tick, including mid-flight); the DOM is written only on change.
  function isInsideTabernacle(pos) {
    return (
      pos.x >= TENT_ANCHORS.westFaceX && pos.x <= TENT_ANCHORS.eastFaceX &&
      pos.z >= TENT_ANCHORS.northFaceZ && pos.z <= TENT_ANCHORS.southFaceZ
    );
  }

  let cardPlacement = null; // 'top' | 'bottom' — last applied
  let cardBottom = null; // last applied bottom offset (T23)

  function positionCard() {
    const inside = isInsideTabernacle(sceneManager.camera.position);
    const placement = inside ? 'top' : 'bottom';
    // T23: on phone viewports the bottom slot is raised above the
    // collapsed object-list bar (~40 px tall at bottom:12) so the card
    // and the bar never overlap. Desktop keeps bottom:12.
    const bottomPx = placement === 'bottom' ? (isPhoneViewport() ? 60 : 12) : 'auto';
    if (placement === cardPlacement && bottomPx === cardBottom) return;
    cardPlacement = placement;
    cardBottom = bottomPx;
    if (inside) {
      card.style.top = '100px';
      card.style.left = '12px';
      card.style.bottom = 'auto';
      card.style.transform = 'none';
    } else {
      card.style.top = 'auto';
      card.style.bottom = bottomPx + 'px';
      card.style.left = '50%';
      card.style.transform = 'translateX(-50%)';
    }
  }

  // --------------------------------------------------------------- highlight
  function clearHighlight() {
    if (highlight) {
      sceneManager.scene.remove(highlight);
      highlight = null;
    }
  }

  function setHighlight(entryIds) {
    clearHighlight();
    const partIds = new Set();
    for (const id of entryIds) {
      const entry = getObjectById(id);
      if (!entry) continue; // unknown id: skip silently (content is verified)
      for (const p of entry.partIds) partIds.add(p);
    }
    if (partIds.size === 0) return;
    const box = new THREE.Box3();
    let found = false;
    sceneManager.scene.traverse((obj) => {
      if (obj.isMesh && obj.userData.biblical && partIds.has(obj.userData.biblical.id)) {
        box.union(new THREE.Box3().setFromObject(obj));
        found = true;
      }
    });
    if (!found) return;
    highlight = new THREE.Box3Helper(box, HIGHLIGHT_COLOR);
    highlight.name = HIGHLIGHT_NAME;
    highlight.raycast = () => {}; // never intercept selection rays
    sceneManager.scene.add(highlight);
  }

  // ------------------------------------------------------------------ card
  function renderCard() {
    const stop = TOUR_STOPS[stopIndex];
    counterEl.textContent =
      `Guided tour: stop ${stopIndex + 1} of ${TOUR_STOPS.length}` +
      (paused ? ' (paused)' : '');
    titleEl.textContent = stop.title;
    prevBtn.disabled = stopIndex === 0;
    nextBtn.disabled = stopIndex === TOUR_STOPS.length - 1;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  }

  // -------------------------------------------------------------- transitions
  function beginTransition(toPos, toTarget) {
    transition = {
      fromPos: sceneManager.camera.position.clone(),
      fromTarget: sceneManager.controls.target.clone(),
      toPos: toPos.clone(),
      toTarget: toTarget.clone(),
      t: 0,
    };
    sceneManager.controls.enabled = false; // user drag cancels instead (below)
  }

  function goToStop(index) {
    stopIndex = Math.max(0, Math.min(TOUR_STOPS.length - 1, index));
    dwellElapsedMs = 0;
    postMs = 0;
    const stop = TOUR_STOPS[stopIndex];
    narration.pause();
    narrState = 'pending';
    narrPending = true;
    narration.src = narrationUrl(stopIndex);
    beginTransition(
      new THREE.Vector3(...stop.pose.pos),
      new THREE.Vector3(...stop.pose.target)
    );
    setHighlight(stop.entryIds);
    renderCard();
    updatePlayerUI();
  }

  /** Cancel an in-flight transition (user grabbed the camera mid-flight). */
  function interrupt() {
    if (!active || !transition) return false;
    transition = null;
    sceneManager.controls.enabled = true;
    sceneManager.controls.update();
    return true;
  }

  // ------------------------------------------------------------------- API
  function start() {
    if (active) return false;
    // Walk mode owns the camera — hand back to orbit BEFORE snapshotting.
    if (sceneManager.isFirstPerson()) sceneManager.exitFirstPerson();
    savedState = {
      pos: sceneManager.camera.position.clone(),
      target: sceneManager.controls.target.clone(),
    };
    active = true;
    paused = false;
    card.style.display = 'block';
    positionCard(); // correct slot from the first visible frame
    goToStop(0);
    return true;
  }

  function exit({ instant = false } = {}) {
    if (!active) return false;
    active = false;
    paused = false;
    narrPending = false;
    postMs = 0;
    narrState = 'idle';
    narration.pause();
    card.style.display = 'none';
    clearHighlight();
    const home = savedState;
    savedState = null;
    if (!home) return true;
    if (instant || !transition) {
      transition = null; // never leave a flight running after an instant exit
      sceneManager.camera.position.copy(home.pos);
      sceneManager.controls.target.copy(home.target);
      sceneManager.controls.enabled = true;
      sceneManager.controls.update();
    } else {
      // Animate back to the pre-tour state; controls re-enable on arrival
      // (update() finishes the transition then restores).
      beginTransition(home.pos, home.target);
      // Mark it as a RETURN transition: on completion, deactivate fully.
      transition.isReturn = true;
    }
    return true;
  }

  function next() {
    if (!active) return false;
    if (stopIndex >= TOUR_STOPS.length - 1) return false; // no wrap
    goToStop(stopIndex + 1);
    return true;
  }

  function prev() {
    if (!active) return false;
    if (stopIndex <= 0) return false;
    goToStop(stopIndex - 1);
    return true;
  }

  function pause() {
    if (!active) return false;
    paused = true;
    if (narrState === 'playing') narration.pause(); // 'pause' event -> 'paused'
    renderCard();
    updatePlayerUI();
    return true;
  }

  function resume() {
    if (!active) return false;
    paused = false;
    if (narrState === 'paused') {
      const p = narration.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else if (narrState === 'pending') {
      tryPlayNarration(); // paused mid-flight: start now that we are resumed
    }
    renderCard();
    updatePlayerUI();
    return true;
  }

  function togglePause() {
    return paused ? resume() : pause();
  }

  /**
   * Advance the tour by dt seconds: transitions (ease), then the
   * narration-gated advance. A RETURN flight (exit animation) keeps
   * running even though `active` is already false — it must finish so the
   * camera lands home and controls re-enable. Returns false when nothing
   * to do. Pure time-step — the headless self-check drives this with
   * fixed dt.
   *
   * T25 advance rules (after the flight lands):
   *   - narration 'ended': wait POST_NARRATION_DWELL_MS, then advance
   *     (last stop: pause, never wrap). The tour moves forward ONLY when
   *     the narration has completed.
   *   - narration 'failed': the fallback dwell timer (dwellMs) advances,
   *     exactly like the pre-T25 behavior, so the tour never stalls.
   *   - 'pending' / 'playing' / 'paused': no auto-advance at all.
   */
  function update(dt) {
    if (!active && !transition) return false;
    positionCard(); // adaptive slot follows the live camera position
    if (transition) {
      transition.t += dt;
      const k = easeInOutCubic(Math.min(1, transition.t / TOUR_TRANSITION_S));
      sceneManager.camera.position.lerpVectors(
        transition.fromPos, transition.toPos, k
      );
      sceneManager.controls.target.lerpVectors(
        transition.fromTarget, transition.toTarget, k
      );
      if (transition.t >= TOUR_TRANSITION_S) {
        const wasReturn = transition.isReturn === true;
        transition = null;
        sceneManager.controls.enabled = true;
        sceneManager.controls.update();
        if (wasReturn) return true; // exit animation finished; already inert
        narrPending = false; // arrived: the narration start is owed no more
        tryPlayNarration();
      }
      return true;
    }
    if (!active) return true;
    if (narrPending) {
      // No flight in progress but the narration never started: an
      // interrupted transition (drag-cancel) still counts as arriving.
      narrPending = false;
      tryPlayNarration();
    }
    if (paused) return true;
    if (narrState === 'ended') {
      postMs += dt * 1000;
      if (postMs >= postNarrationDwellMs) {
        postMs = 0;
        if (stopIndex < TOUR_STOPS.length - 1) {
          goToStop(stopIndex + 1);
        } else {
          paused = true; // last stop: auto-advance pauses, never wraps
          renderCard();
          updatePlayerUI();
        }
      }
      return true;
    }
    if (narrState === 'failed') {
      dwellElapsedMs += dt * 1000;
      if (dwellElapsedMs >= dwellMs) {
        dwellElapsedMs = 0;
        if (stopIndex < TOUR_STOPS.length - 1) {
          goToStop(stopIndex + 1);
        } else {
          paused = true; // last stop: auto-advance pauses, never wraps
          renderCard();
          updatePlayerUI();
        }
      }
    }
    return true;
  }

  // ------------------------------------------------------------- interaction
  prevBtn.addEventListener('click', () => prev());
  nextBtn.addEventListener('click', () => next());
  pauseBtn.addEventListener('click', () => togglePause());
  exitBtn.addEventListener('click', () => exit());

  // Drag-cancel: grabbing the canvas mid-transition stops the flight.
  canvas.addEventListener('pointerdown', () => interrupt());

  // Escape exits the tour (no preventDefault — infoPanel's Escape handler
  // and the walk-mode unlock path are untouched).
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && active) exit();
  });

  return {
    start,
    exit,
    next,
    prev,
    pause,
    resume,
    togglePause,
    update,
    interrupt,
    isActive: () => active,
    isPaused: () => paused,
    stopIndex: () => stopIndex,
    /** 'top' | 'bottom' — current adaptive card slot (self-check). */
    getCardPlacement: () => cardPlacement,
    stopCount: TOUR_STOPS.length,
    transitionActive: () => transition !== null,
    /** T25: 'idle'|'pending'|'playing'|'paused'|'ended'|'failed'. */
    narrationState: () => narrState,
    /** T25: the narration media element (self-check drives synthetic events). */
    audio: narration,
    /** Current camera pose as arrays (self-check assertions). */
    getCameraPose() {
      return {
        pos: sceneManager.camera.position.toArray(),
        target: sceneManager.controls.target.toArray(),
      };
    },
    /** Pre-tour saved state (for the self-check; null when inactive). */
    getSavedState() {
      return savedState
        ? { pos: savedState.pos.toArray(), target: savedState.target.toArray() }
        : null;
    },
    highlightName: HIGHLIGHT_NAME,
    // NOTE: accessor syntax on the PROPERTY name (get dwellMs() {...}), not
    // a nested { get(), set() } object — the latter is just a plain object
    // with two methods and never touches the closure variable (T12 bug,
    // caught by the auto-advance self-check).
    /** FALLBACK dwell (audio 'failed' only). */
    get dwellMs() {
      return dwellMs;
    },
    set dwellMs(v) {
      dwellMs = v;
    },
    /** T25: post-narration beat before the next flight. */
    get postNarrationDwellMs() {
      return postNarrationDwellMs;
    },
    set postNarrationDwellMs(v) {
      postNarrationDwellMs = v;
    },
    card,
  };
}