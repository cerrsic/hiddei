import { drawCharacter } from './sprite.js';
import { RunnerGame } from './game.js';

const SAVE_KEY = 'hiddei.save.v1';
const $ = (id) => document.getElementById(id);

let api = null;
let save = loadSave();
let cards = new Map(); // id -> { button, canvas }
let game = null;

function defaultSave() {
  return {
    coins: 0,
    selected: null,
    customs: {},
    unlocked: { hair: [], outfit: [], skin: [] },
    runs: 0,
    bestDimension: 1
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      base.coins = Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : 0;
      base.selected = typeof raw.selected === 'string' ? raw.selected : null;
      base.runs = Number.isFinite(raw.runs) ? raw.runs : 0;
      base.bestDimension = Number.isFinite(raw.bestDimension) ? raw.bestDimension : 1;
      if (raw.customs && typeof raw.customs === 'object') base.customs = raw.customs;
      if (raw.unlocked && typeof raw.unlocked === 'object') {
        for (const key of ['hair', 'outfit', 'skin']) {
          if (Array.isArray(raw.unlocked[key])) {
            base.unlocked[key] = raw.unlocked[key].filter((v) => typeof v === 'string');
          }
        }
      }
    }
  } catch { /* corrupted storage -> fresh save */ }
  return base;
}

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch { /* storage may be unavailable */ }
}

function allCharacters() {
  return api ? [...api.girls, ...api.boys] : [];
}

function charById(id) {
  return allCharacters().find((c) => c.id === id) || null;
}

function paletteById(type, id) {
  return api.palettes[type].find((p) => p.id === id) || api.palettes[type][0];
}

function customFor(id) {
  const c = charById(id);
  const cust = (save.customs && save.customs[id]) || {};
  return {
    hair: cust.hair && api.palettes.hair.some((p) => p.id === cust.hair) ? cust.hair : c.hair,
    outfit: cust.outfit && api.palettes.outfit.some((p) => p.id === cust.outfit) ? cust.outfit : c.outfit,
    skin: cust.skin && api.palettes.skin.some((p) => p.id === cust.skin) ? cust.skin : c.skin
  };
}

function lookFor(id) {
  const c = charById(id);
  const cust = customFor(id);
  return {
    skin: paletteById('skin', cust.skin).color,
    hair: paletteById('hair', cust.hair).color,
    outfit: paletteById('outfit', cust.outfit).color,
    accent: c.accent,
    hairStyle: c.hairStyle,
    outfitStyle: c.outfitStyle,
    gender: c.gender
  };
}

function updateWallet() {
  $('coin-count').textContent = String(save.coins);
  $('hud-coins').textContent = String(save.coins);
}

// ---------------- roster screen ----------------

function paintCard(c) {
  const entry = cards.get(c.id);
  if (!entry) return;
  const canvas = entry.canvas;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  drawCharacter(ctx, w / 2, h * 0.56, Math.min(w, h) / 82, lookFor(c.id), { time: 0.6, moving: false });
  entry.button.classList.toggle('selected', save.selected === c.id);
  entry.button.setAttribute('aria-pressed', save.selected === c.id ? 'true' : 'false');
}

function buildGrid(container, list, kind) {
  container.innerHTML = '';
  container.setAttribute('data-kind', kind);
  for (const c of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.dataset.id = c.id;
    btn.setAttribute('aria-label', `${c.name}, ${kind}`);
    const canvas = document.createElement('canvas');
    canvas.width = 144;
    canvas.height = 184;
    const label = document.createElement('span');
    label.className = 'cname';
    label.textContent = c.name;
    btn.append(canvas, label);
    btn.addEventListener('click', () => selectCharacter(c.id));
    container.appendChild(btn);
    cards.set(c.id, { button: btn, canvas });
  }
}

function selectCharacter(id) {
  save.selected = id;
  persist();
  for (const c of allCharacters()) paintCard(c);
  renderDetail();
  const detail = $('detail');
  if (detail.scrollIntoView && window.matchMedia('(max-width: 640px)').matches) {
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderDetail() {
  const detail = $('detail');
  const c = charById(save.selected);
  if (!c) {
    detail.classList.add('hidden');
    return;
  }
  detail.classList.remove('hidden');
  $('detail-name').textContent = c.name;
  $('detail-kind').textContent = c.gender === 'girl' ? 'Girl' : 'Boy';
  $('shop-msg').textContent = '';
  $('shop-msg').classList.remove('warn');

  const canvas = $('detail-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCharacter(ctx, canvas.width / 2, canvas.height * 0.56, 4.1, lookFor(c.id), { time: 0.6, moving: false });

  const cust = customFor(c.id);
  for (const type of ['hair', 'outfit', 'skin']) {
    const holder = $(`shop-${type}`);
    holder.innerHTML = '';
    for (const p of api.palettes[type]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.style.background = p.color;
      btn.title = p.cost > 0 ? `${p.name} — ${p.cost} coins` : p.name;
      btn.setAttribute('aria-label', `${type}: ${p.name}${p.cost > 0 ? ` (${p.cost} coins)` : ''}`);
      const unlocked = save.unlocked[type].includes(p.id);
      if (unlocked) {
        btn.classList.add('owned');
        if (cust[type] === p.id) btn.classList.add('selected');
      } else {
        btn.classList.add('locked');
        const lock = document.createElement('span');
        lock.className = 'lock';
        lock.textContent = String(p.cost);
        btn.appendChild(lock);
      }
      btn.addEventListener('click', () => applyPalette(type, p));
      holder.appendChild(btn);
    }
  }
}

function applyPalette(type, p) {
  const id = save.selected;
  const c = charById(id);
  if (!c) return;
  const msg = $('shop-msg');
  msg.classList.remove('warn');

  if (!save.unlocked[type].includes(p.id)) {
    if (save.coins < p.cost) {
      msg.textContent = `Need ${p.cost - save.coins} more coins — run from the monster to collect some.`;
      msg.classList.add('warn');
      return;
    }
    save.coins -= p.cost;
    save.unlocked[type].push(p.id);
    msg.textContent = `${p.name} unlocked for ${p.cost} coins!`;
  } else {
    msg.textContent = `${p.name} applied to ${c.name}.`;
  }

  save.customs[id] = { ...customFor(id), [type]: p.id };
  persist();
  updateWallet();
  paintCard(c);
  renderDetail();
  // renderDetail cleared the message, restore it
  $('shop-msg').textContent = msg.textContent;
}

// ---------------- play screen ----------------

function showScreen(name) {
  $('screen-select').classList.toggle('active', name === 'select');
  $('screen-play').classList.toggle('active', name === 'play');
}

function startRun() {
  const c = charById(save.selected);
  if (!c) return;
  showScreen('play');
  $('game-over').classList.add('hidden');
  $('hud-name').textContent = c.name;
  $('hud-dim').textContent = '1';
  $('hud-coins').textContent = '0';
  // Wait a frame so the canvas has its final layout size.
  requestAnimationFrame(() => {
    game.start(lookFor(c.id), c.name);
  });
}

function wireGame() {
  game = new RunnerGame($('game-canvas'), {
    onCoins(n) { $('hud-coins').textContent = String(n); },
    onDimension(d) { $('hud-dim').textContent = String(d); },
    onFlash() {
      const el = $('dim-flash');
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    },
    onGameOver({ coins, dimension, time }) {
      save.coins += coins;
      save.runs += 1;
      save.bestDimension = Math.max(save.bestDimension, dimension);
      persist();
      updateWallet();
      $('over-stats').textContent = `Dimension ${dimension} · ${time.toFixed(1)}s survived · +${coins} coins`;
      $('game-over').classList.remove('hidden');
    }
  });
}

function wireControls() {
  $('play-btn').addEventListener('click', startRun);
  $('retry-btn').addEventListener('click', () => {
    $('game-over').classList.add('hidden');
    const c = charById(save.selected);
    if (c) {
      $('hud-dim').textContent = '1';
      $('hud-coins').textContent = '0';
      game.start(lookFor(c.id), c.name);
    }
  });
  const backToRoster = () => {
    game.stop();
    $('game-over').classList.add('hidden');
    showScreen('select');
    updateWallet();
    for (const c of allCharacters()) paintCard(c);
    renderDetail();
  };
  $('change-btn').addEventListener('click', backToRoster);
  $('back-btn').addEventListener('click', backToRoster);
}

async function init() {
  try {
    const res = await fetch('/api/characters');
    if (!res.ok) throw new Error(`API responded ${res.status}`);
    api = await res.json();
  } catch (err) {
    $('grid-girls').textContent = `Could not load the roster (${err.message}). Refresh to try again.`;
    return;
  }

  // Free palettes are always unlocked.
  for (const type of ['hair', 'outfit', 'skin']) {
    const free = api.palettes[type].filter((p) => p.cost === 0).map((p) => p.id);
    for (const id of free) {
      if (!save.unlocked[type].includes(id)) save.unlocked[type].push(id);
    }
    save.unlocked[type] = save.unlocked[type].filter((id) => api.palettes[type].some((p) => p.id === id));
  }
  if (save.selected && !charById(save.selected)) save.selected = null;
  persist();

  $('count-girls').textContent = String(api.girls.length);
  $('count-boys').textContent = String(api.boys.length);
  $('grid-girls').closest('.roster-block').querySelector('.hint').textContent = `${api.girls.length} runners`;
  $('grid-boys').closest('.roster-block').querySelector('.hint').textContent = `${api.boys.length} runners`;

  buildGrid($('grid-girls'), api.girls, 'girl');
  buildGrid($('grid-boys'), api.boys, 'boy');
  for (const c of allCharacters()) paintCard(c);

  updateWallet();
  wireGame();
  wireControls();
  renderDetail();
}

init();
