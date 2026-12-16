import { WHEELS, HOST_POSES, HOST_LINES } from './data.js';
import {
  resolveParticipant,
  shouldTriggerSpin,
  computeRiggedSpinTarget,
} from './logic.js';
import { launchConfetti } from './confetti.js';

const POSITIONS = ['pos-bottom-left', 'pos-bottom-right', 'pos-top-right', 'pos-top-left'];
const WHEEL_POSITIONS = ['pos-bottom-left', 'pos-bottom-right'];

const els = {
  nameScreen: document.getElementById('name-screen'),
  rejectedScreen: document.getElementById('rejected-screen'),
  wheelScreen: document.getElementById('wheel-screen'),
  nameForm: document.getElementById('name-form'),
  nameInput: document.getElementById('name-input'),
  rejectionText: document.getElementById('rejection-text'),
  retryBtn: document.getElementById('retry-btn'),
  playerPill: document.getElementById('player-pill'),
  wheelTitle: document.getElementById('wheel-title'),
  carouselViewport: document.getElementById('carousel-viewport'),
  carouselTrack: document.getElementById('carousel-track'),
  prevBtn: document.getElementById('prev-btn'),
  nextBtn: document.getElementById('next-btn'),
  spinBtn: document.getElementById('spin-btn'),
  backBtn: document.getElementById('back-btn'),
  winModal: document.getElementById('win-modal'),
  winImg: document.getElementById('win-img'),
  winLabel: document.getElementById('win-label'),
  winSubtitle: document.getElementById('win-subtitle'),
  respinBtn: document.getElementById('respin-btn'),
  winBackBtn: document.getElementById('win-back-btn'),
  hostCompanion: document.getElementById('host-companion'),
  hostBubble: document.getElementById('host-bubble'),
  hostImg: document.getElementById('host-img'),
  hostAvatarBtn: document.getElementById('host-avatar-btn'),
  confettiCanvas: document.getElementById('confetti-canvas'),
};

const state = {
  activeKey: null,
  items: [],
  targetIndex: 0,
  offset: 0,
  isSpinning: false,
  animId: null,
  drag: {
    active: false,
    pointerId: null,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  },
  hostPosIdx: 0,
  hostState: 'welcome',
};

function getItemMetrics() {
  const vertical = window.innerWidth <= 768;
  return vertical
    ? { vertical: true, cardWidth: 210, cardHeight: 170, itemWidth: 184 }
    : { vertical: false, cardWidth: 204, cardHeight: 232, itemWidth: 224 };
}

function pickLine(key) {
  const list = HOST_LINES[key] || HOST_LINES.welcome;
  return list[Math.floor(Math.random() * list.length)];
}

function setHost(pose, lineKey, customLine = null) {
  state.hostState = lineKey;
  els.hostImg.src = HOST_POSES[pose] || HOST_POSES.welcome;
  els.hostBubble.textContent = customLine || pickLine(lineKey);
  els.hostCompanion.classList.remove('is-bouncing');
  void els.hostCompanion.offsetWidth;
  els.hostCompanion.classList.add('is-bouncing');
}

function moveHostToNextSpot() {
  const pool = state.activeKey ? WHEEL_POSITIONS : POSITIONS;
  state.hostPosIdx = (state.hostPosIdx + 1) % pool.length;
  for (const pos of POSITIONS) {
    els.hostCompanion.classList.remove(pos);
  }
  els.hostCompanion.classList.add(pool[state.hostPosIdx]);
}

function showScreen(screenName) {
  els.nameScreen.hidden = screenName !== 'name';
  els.rejectedScreen.hidden = screenName !== 'rejected';
  els.wheelScreen.hidden = screenName !== 'wheel';
  els.winModal.hidden = true;
}

function wrapIndex(index, length) {
  return ((index % length) + length) % length;
}

function renderCarousel() {
  const { items, offset } = state;
  if (!items.length) return;

  const { vertical, cardWidth, cardHeight, itemWidth } = getItemMetrics();
  const centerVirtualIdx = Math.round(-offset / itemWidth);
  const visibleRadius = 4;

  els.carouselTrack.innerHTML = '';

  for (let v = centerVirtualIdx - visibleRadius; v <= centerVirtualIdx + visibleRadius; v += 1) {
    const item = items[wrapIndex(v, items.length)];
    const pos = v * itemWidth + offset;
    const dist = Math.abs(pos);
    const scale = Math.max(0.84, 1.05 - (dist / itemWidth) * 0.11);
    const opacity = Math.max(0.45, 1 - (dist / (itemWidth * 3.8)) * 0.55);

    const card = document.createElement('div');
    card.className = `prize-card${dist < itemWidth * 0.4 ? ' is-center' : ''}`;
    card.style.transform = vertical
      ? `translate(-50%, ${pos - cardHeight / 2}px) scale(${scale.toFixed(3)})`
      : `translate(${pos - cardWidth / 2}px, -50%) scale(${scale.toFixed(3)})`;
    card.style.opacity = opacity.toFixed(3);
    card.style.zIndex = String(Math.round(100 - dist / 10));

    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.label;
    img.draggable = false;

    const label = document.createElement('div');
    label.className = 'prize-card-label';
    label.textContent = item.label;

    card.append(img, label);
    els.carouselTrack.appendChild(card);
  }
}

function setSpinControlsDisabled(disabled) {
  els.spinBtn.disabled = disabled;
  els.prevBtn.disabled = disabled;
  els.nextBtn.disabled = disabled;
}

function startRiggedSpin(direction = -1) {
  if (state.isSpinning || !state.items.length) return;

  cancelAnimationFrame(state.animId);
  state.isSpinning = true;
  setSpinControlsDisabled(true);
  setHost('point', 'spinning');

  const { itemWidth } = getItemMetrics();
  const startOffset = state.offset;
  const targetOffset = computeRiggedSpinTarget({
    currentOffset: startOffset,
    itemCount: state.items.length,
    itemWidth,
    targetIndex: state.targetIndex,
    extraSpins: 5,
    direction,
  });

  const duration = 4200;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    state.offset = startOffset + (targetOffset - startOffset) * eased;
    renderCarousel();

    if (t < 1) {
      state.animId = requestAnimationFrame(step);
    } else {
      state.offset = targetOffset;
      state.isSpinning = false;
      setSpinControlsDisabled(false);
      renderCarousel();
      revealWinner();
    }
  }

  state.animId = requestAnimationFrame(step);
}

function revealWinner() {
  const prize = state.items[state.targetIndex];
  const isSara = state.activeKey === 'sara';

  els.winImg.src = prize.image;
  els.winImg.alt = prize.label;
  els.winLabel.textContent = isSara ? `Biglietto per ${prize.label}!` : prize.label;
  els.winSubtitle.textContent = isSara
    ? 'Prepara la voce, si va al concerto!'
    : 'Un regalo che non passa mai di moda!';
  els.winModal.hidden = false;

  setHost('celebrate', isSara ? 'wonSara' : 'wonSimona');
  launchConfetti(els.confettiCanvas);
}

function nudgeCarousel(stepDelta) {
  if (state.isSpinning || !state.items.length) return;
  const { itemWidth } = getItemMetrics();
  const startOffset = state.offset;
  const targetOffset = Math.round(startOffset / itemWidth + stepDelta) * itemWidth;
  const startTime = performance.now();
  const duration = 220;

  cancelAnimationFrame(state.animId);
  function animateNudge(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    state.offset = startOffset + (targetOffset - startOffset) * eased;
    renderCarousel();
    if (t < 1) state.animId = requestAnimationFrame(animateNudge);
  }
  state.animId = requestAnimationFrame(animateNudge);
}

function openWheelFor(key, displayName) {
  const wheel = WHEELS[key];
  state.activeKey = key;
  state.items = wheel.items;
  state.targetIndex = wheel.items.findIndex((item) => item.id === wheel.targetId);
  state.offset = 0;

  els.playerPill.textContent = `Ciao ${displayName}!`;
  els.wheelTitle.textContent = wheel.title;
  showScreen('wheel');
  renderCarousel();
  moveHostToNextSpot();
  setHost('point', key === 'sara' ? 'saraReady' : 'simonaReady');
}

function resetToHome() {
  cancelAnimationFrame(state.animId);
  state.isSpinning = false;
  state.activeKey = null;
  setSpinControlsDisabled(false);
  els.nameInput.value = '';
  showScreen('name');
  els.nameInput.focus();
  moveHostToNextSpot();
  setHost('welcome', 'welcome');
}

// Event Listeners
els.nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = els.nameInput.value;
  const result = resolveParticipant(raw);

  if (result.status === 'rejected') {
    state.activeKey = null;
    els.rejectionText.textContent = result.message;
    showScreen('rejected');
    moveHostToNextSpot();
    setHost('shrug', 'rejected');
    return;
  }

  const prettyName = result.normalizedName.charAt(0).toUpperCase() + result.normalizedName.slice(1);
  openWheelFor(result.status, prettyName);
});

els.retryBtn.addEventListener('click', resetToHome);
els.backBtn.addEventListener('click', resetToHome);
els.winBackBtn.addEventListener('click', resetToHome);

els.spinBtn.addEventListener('click', () => startRiggedSpin(-1));
els.respinBtn.addEventListener('click', () => {
  els.winModal.hidden = true;
  startRiggedSpin(-1);
});

els.prevBtn.addEventListener('click', () => nudgeCarousel(1));
els.nextBtn.addEventListener('click', () => nudgeCarousel(-1));

els.hostAvatarBtn.addEventListener('click', () => {
  moveHostToNextSpot();
  const pose = state.hostState === 'rejected' ? 'shrug' : state.activeKey ? 'point' : 'welcome';
  setHost(pose, state.hostState);
});

// Pointer drag: slow drag browses, fast flick launches the rigged spin
function getPointerAxisCoord(e) {
  return getItemMetrics().vertical ? e.clientY : e.clientX;
}

els.carouselViewport.addEventListener('pointerdown', (e) => {
  if (state.isSpinning) return;
  cancelAnimationFrame(state.animId);
  const coord = getPointerAxisCoord(e);
  state.drag.active = true;
  state.drag.pointerId = e.pointerId;
  state.drag.startX = coord;
  state.drag.startOffset = state.offset;
  state.drag.lastX = coord;
  state.drag.lastTime = performance.now();
  state.drag.velocity = 0;
  els.carouselViewport.classList.add('dragging');
  els.carouselViewport.setPointerCapture(e.pointerId);
});

els.carouselViewport.addEventListener('pointermove', (e) => {
  if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
  const now = performance.now();
  const dt = Math.max(8, now - state.drag.lastTime);
  const coord = getPointerAxisCoord(e);
  const delta = coord - state.drag.lastX;

  state.drag.velocity = (delta / dt) * 1000;
  state.drag.lastX = coord;
  state.drag.lastTime = now;

  state.offset = state.drag.startOffset + (coord - state.drag.startX);
  renderCarousel();
});

function handlePointerEnd(e) {
  if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
  state.drag.active = false;
  els.carouselViewport.classList.remove('dragging');

  if (shouldTriggerSpin(state.drag.velocity)) {
    const dir = state.drag.velocity >= 0 ? 1 : -1;
    startRiggedSpin(dir);
  }
}

els.carouselViewport.addEventListener('pointerup', handlePointerEnd);
els.carouselViewport.addEventListener('pointercancel', handlePointerEnd);

window.addEventListener('resize', () => {
  if (!els.wheelScreen.hidden) renderCarousel();
});

// Gentle periodic host roaming so the presenter feels alive
setInterval(() => {
  if (!state.isSpinning && els.winModal.hidden) {
    moveHostToNextSpot();
  }
}, 5500);
