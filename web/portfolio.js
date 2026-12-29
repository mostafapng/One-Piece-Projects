// Opens collection photos and anime stills full size, with previous/next buttons and arrow keys.
const dialog = document.querySelector('dialog');
const figures = [...document.querySelectorAll('.shelf figure')];
let current = 0;

function show(index) {
  current = (index + figures.length) % figures.length;
  const source = figures[current].querySelector('img');
  const target = dialog.querySelector('img');
  target.src = source.src;
  target.alt = source.alt;
  dialog.querySelector('p').textContent = figures[current].querySelector('figcaption b')?.textContent ?? '';
}

figures.forEach((figure, index) => {
  figure.querySelector('button').addEventListener('click', () => { show(index); dialog.showModal(); });
});
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('[data-close]')) return dialog.close();
  const step = event.target.closest('[data-step]');
  if (step) show(current + Number(step.dataset.step));
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
});

// Values kept in this browser only. Storage can be blocked, so never rely on it.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};

// Favourite anime question. Replies mention what is really in the collection photos.
const replies = {
  'One Piece': "Then you're already part of the crew.",
  'Naruto': "Great pick. He's on my action figure shelf.",
  'Hunter x Hunter': 'Great pick. Killua is on my action figure shelf.',
  'Yu Yu Hakusho': 'Great pick. Yusuke is on my action figure shelf.',
  'Rurouni Kenshin': 'Great pick. Kenshin is on my action figure shelf.',
};
const picks = document.querySelector('.picks');
const other = document.querySelector('#other');

function answer(name) {
  const known = Object.hasOwn(replies, name);
  for (const button of picks.children) button.setAttribute('aria-pressed', String(button.textContent === name));
  other.value = known ? '' : name;
  document.querySelector('#reply').textContent = known ? replies[name] : `${name}? Send it to me on Instagram and tell me why.`;
  store.set('favourite-anime', name);
}
for (const name of Object.keys(replies)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.textContent = name;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => answer(name));
  picks.append(button);
}
document.querySelector('#anime').addEventListener('submit', event => {
  event.preventDefault();
  const typed = other.value.trim();
  if (!typed) { document.querySelector('#reply').textContent = 'Pick one above or type a title first.'; return other.focus(); }
  answer(Object.keys(replies).find(name => name.toLowerCase() === typed.toLowerCase()) || typed);
});
if (store.get('favourite-anime')) answer(store.get('favourite-anime'));

// Mini game: steer the ship, catch meat and gold, dodge cannonballs.
const board = document.querySelector('.board');
const canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');
const art = name => Object.assign(new Image(), { src: `assets/art/${name}.svg`, onload: () => draw() });
const shipArt = art('ship');
const meatArt = art('meat');
const INK = '#14110f';
const bounty = points => (points * 1_000_000).toLocaleString('en-US');
const keys = new Set();
let W = 0, H = 0, last = 0;
let best = Number(store.get('dash-best')) || 0;
let game = { on: false, x: 0, goal: null, items: [], score: 0, lives: 3, time: 0, next: 0, safe: 0, shots: 0 };

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const oldW = W;
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * ratio; canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  game.x = oldW ? game.x * W / oldW : W / 2;
  draw();
}

function hud() {
  document.querySelector('#score').textContent = bounty(game.score);
  document.querySelector('#best').textContent = bounty(best);
  const lives = document.querySelector('#lives');
  lives.setAttribute('aria-label', `${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left`);
  lives.innerHTML = [0, 1, 2].map(i => `<svg class="${i < game.lives ? '' : 'lost'}"><use href="#skull"/></svg>`).join('');
}

function drop() {
  const roll = Math.random();
  const kind = roll < 0.45 ? 'ball' : roll < 0.85 ? 'meat' : 'gold';
  // Every third cannonball is aimed at the ship, so sitting still never works.
  const aimed = kind === 'ball' && ++game.shots % 3 === 0;
  const x = aimed ? game.x : 30 + Math.random() * (W - 60);
  game.items.push({ kind, x, y: -30, speed: (150 + Math.min(game.time * 5, 260)) * (0.85 + Math.random() * 0.4) });
}

function update(dt) {
  game.time += dt;
  game.safe -= dt;
  const step = 520 * dt;
  const push = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);
  if (push) { game.x += push * step; game.goal = null; }
  else if (game.goal !== null) game.x += Math.max(-step * 2, Math.min(step * 2, game.goal - game.x));
  game.x = Math.max(40, Math.min(W - 40, game.x));
  game.next -= dt;
  if (game.next <= 0) { drop(); game.next = Math.max(0.26, 0.8 - game.time * 0.012); }

  const shipY = H - 88;
  game.items = game.items.filter(item => {
    item.y += item.speed * dt;
    if (Math.abs(item.x - game.x) < 46 && Math.abs(item.y - shipY) < 44) {
      if (item.kind !== 'ball') game.score += item.kind === 'gold' ? 25 : 10;
      else if (game.safe <= 0) { game.lives -= 1; game.safe = 1.2; }
      else return true;
      hud();
      return false;
    }
    return item.y < H + 40;
  });
  if (game.lives <= 0) finish();
}

function waves(y, color, shift) {
  ctx.beginPath();
  ctx.moveTo(-80, H + 10);
  ctx.lineTo(-80, y);
  for (let x = -80 + shift; x < W + 80; x += 60) ctx.quadraticCurveTo(x + 30, y + 24, x + 60, y);
  ctx.lineTo(W + 90, H + 10);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
}

function draw() {
  if (!W) return;
  ctx.fillStyle = '#2aa7e1';
  ctx.fillRect(0, 0, W, H);
  waves(H - 70, '#1577c4', (game.time * 20) % 60 - 60);
  if ((game.safe <= 0 || Math.floor(game.time * 12) % 2) && shipArt.naturalWidth) {
    ctx.drawImage(shipArt, game.x - 52, H - 138 + Math.sin(game.time * 3) * 3, 104, 120);
  }
  for (const item of game.items) {
    ctx.lineWidth = 4; ctx.strokeStyle = INK;
    if (item.kind === 'meat') { if (meatArt.naturalWidth) ctx.drawImage(meatArt, item.x - 30, item.y - 18, 60, 35); continue; }
    ctx.beginPath(); ctx.arc(item.x, item.y, item.kind === 'gold' ? 15 : 18, 0, Math.PI * 2);
    ctx.fillStyle = item.kind === 'gold' ? '#ffd23f' : INK; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(item.x, item.y, item.kind === 'gold' ? 8 : 11, Math.PI, Math.PI * 1.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  }
  waves(H - 34, '#0c4f9c', -((game.time * 34) % 60));
}

function frame(now) {
  if (!game.on) return;
  update(Math.min((now - last) / 1000, 0.05));
  last = now;
  draw();
  if (game.on) requestAnimationFrame(frame);
}

function start() {
  game = { on: true, x: W / 2, goal: null, items: [], score: 0, lives: 3, time: 0, next: 0.4, safe: 0, shots: 0 };
  keys.clear();
  hud();
  board.classList.add('playing');
  canvas.focus({ preventScroll: true });
  last = performance.now();
  requestAnimationFrame(frame);
}

function finish() {
  game.on = false;
  const record = game.score > best;
  if (record) { best = game.score; store.set('dash-best', best); }
  hud();
  board.classList.remove('playing');
  document.querySelector('#result').textContent = `Your ship sank with a bounty of ${bounty(game.score)}.${record ? ' New best!' : ''}`;
  const button = document.querySelector('#start');
  button.textContent = 'Sail again';
  button.focus({ preventScroll: true });
}

const steer = event => { if (game.on) game.goal = event.clientX - canvas.getBoundingClientRect().left; };
canvas.addEventListener('pointerdown', steer);
canvas.addEventListener('pointermove', steer);
canvas.addEventListener('keydown', event => {
  if (!game.on || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  keys.add(event.key);
});
addEventListener('keyup', event => keys.delete(event.key));
canvas.addEventListener('blur', () => keys.clear());
document.querySelector('#start').addEventListener('click', start);
const boardSize = new ResizeObserver(resize);
boardSize.observe(canvas);
hud();
