'use strict';
// Crew Builder: spin to draft a crew role by role, see its combined bounty, then battle a random rival crew.

const ROLES = [
  { id: 'captain', name: 'Captain', icon: '☠', combat: true, points: 2, contest: 'Captains’ showdown' },
  { id: 'fighter', name: 'Swordsman / Fighter', icon: '⚔', combat: true, points: 1, contest: 'Clash of the vanguard' },
  { id: 'haki', name: 'Conqueror’s Haki', icon: '👑', combat: true, points: 2, contest: 'Clash of Conqueror’s Haki' },
  { id: 'fruit', name: 'Devil Fruit User', icon: '🍈', combat: true, points: 1, contest: 'Devil Fruit showdown' },
  { id: 'navigator', name: 'Navigator', icon: '🧭', combat: false, points: 1, contest: 'Steering through the storm' },
  { id: 'cook', name: 'Cook', icon: '🍖', combat: false, points: 1, contest: 'Galley cook-off' },
  { id: 'doctor', name: 'Doctor', icon: '✚', combat: false, points: 1, contest: 'Patching up the wounded' },
  { id: 'sniper', name: 'Sniper', icon: '🎯', combat: true, points: 1, contest: 'Long-range duel' },
  { id: 'shipwright', name: 'Shipwright', icon: '🔨', combat: false, points: 1, contest: 'Repairing the hull under fire' },
  { id: 'musician', name: 'Musician', icon: '♪', combat: false, points: 1, contest: 'Battle of morale' },
  { id: 'archaeologist', name: 'Archaeologist', icon: '📜', combat: false, points: 1, contest: 'Reading the Poneglyph first' },
];
const ROLE = Object.fromEntries(ROLES.map(r => [r.id, r]));

const GROUPS = {
  straw: 'Straw Hats', emperor: 'Emperors & Legends', supernova: 'Worst Generation', warlord: 'Warlords & Rivals', marine: 'Marines', ally: 'Allies & Others',
};

// Character pictures from MyAnimeList (images © Eiichiro Oda / Shueisha, Toei Animation).
const PHOTOS = {
  "Monkey D. Luffy": 'https://cdn.myanimelist.net/images/characters/9/310307.jpg',
  "Roronoa Zoro": 'https://cdn.myanimelist.net/images/characters/3/100534.jpg',
  "Nami": 'https://cdn.myanimelist.net/images/characters/6/59914.jpg',
  "Usopp": 'https://cdn.myanimelist.net/images/characters/16/188076.jpg',
  "Sanji": 'https://cdn.myanimelist.net/images/characters/5/136769.jpg',
  "Tony Tony Chopper": 'https://cdn.myanimelist.net/images/characters/3/100536.jpg',
  "Nico Robin": 'https://cdn.myanimelist.net/images/characters/16/363700.jpg',
  "Franky": 'https://cdn.myanimelist.net/images/characters/13/210053.jpg',
  "Brook": 'https://cdn.myanimelist.net/images/characters/10/161005.jpg',
  "Jinbe": 'https://cdn.myanimelist.net/images/characters/15/307148.jpg',
  "Gol D. Roger": 'https://cdn.myanimelist.net/images/characters/3/51747.jpg',
  "Edward Newgate": 'https://cdn.myanimelist.net/images/characters/3/100236.jpg',
  "Kaido": 'https://cdn.myanimelist.net/images/characters/4/492819.jpg',
  "Charlotte Linlin": 'https://cdn.myanimelist.net/images/characters/14/337166.jpg',
  "Shanks": 'https://cdn.myanimelist.net/images/characters/9/307639.jpg',
  "Marshall D. Teach": 'https://cdn.myanimelist.net/images/characters/2/109536.jpg',
  "Silvers Rayleigh": 'https://cdn.myanimelist.net/images/characters/16/141861.jpg',
  "Benn Beckman": 'https://cdn.myanimelist.net/images/characters/13/110987.jpg',
  "Yasopp": 'https://cdn.myanimelist.net/images/characters/5/50188.jpg',
  "Marco": 'https://cdn.myanimelist.net/images/characters/4/100226.jpg',
  "Charlotte Katakuri": 'https://cdn.myanimelist.net/images/characters/8/342776.jpg',
  "Portgas D. Ace": 'https://cdn.myanimelist.net/images/characters/2/72220.jpg',
  "Kozuki Oden": 'https://cdn.myanimelist.net/images/characters/4/433930.jpg',
  "Trafalgar Law": 'https://cdn.myanimelist.net/images/characters/10/258757.jpg',
  "Eustass Kid": 'https://cdn.myanimelist.net/images/characters/12/146187.jpg',
  "Killer": 'https://cdn.myanimelist.net/images/characters/12/51350.jpg',
  "Jewelry Bonney": 'https://cdn.myanimelist.net/images/characters/14/146045.jpg',
  "Scratchmen Apoo": 'https://cdn.myanimelist.net/images/characters/14/91154.jpg',
  "Basil Hawkins": 'https://cdn.myanimelist.net/images/characters/8/391979.jpg',
  "X Drake": 'https://cdn.myanimelist.net/images/characters/10/146041.jpg',
  "Capone Bege": 'https://cdn.myanimelist.net/images/characters/9/146047.jpg',
  "Urouge": 'https://cdn.myanimelist.net/images/characters/9/128325.jpg',
  "Dracule Mihawk": 'https://cdn.myanimelist.net/images/characters/7/69747.jpg',
  "Buggy": 'https://cdn.myanimelist.net/images/characters/6/69112.jpg',
  "Crocodile": 'https://cdn.myanimelist.net/images/characters/6/100535.jpg',
  "Boa Hancock": 'https://cdn.myanimelist.net/images/characters/14/146013.jpg',
  "Donquixote Doflamingo": 'https://cdn.myanimelist.net/images/characters/5/349513.jpg',
  "Van Augur": 'https://cdn.myanimelist.net/images/characters/6/110985.jpg',
  "Monkey D. Garp": 'https://cdn.myanimelist.net/images/characters/5/509073.jpg',
  "Sakazuki (Akainu)": 'https://cdn.myanimelist.net/images/characters/16/306908.jpg',
  "Smoker": 'https://cdn.myanimelist.net/images/characters/5/235841.jpg',
  "Koby": 'https://cdn.myanimelist.net/images/characters/11/49289.jpg',
  "Tashigi": 'https://cdn.myanimelist.net/images/characters/2/266983.jpg',
  "Jaguar D. Saul": 'https://cdn.myanimelist.net/images/characters/5/384781.jpg',
  "Sabo": 'https://cdn.myanimelist.net/images/characters/15/131855.jpg',
  "Emporio Ivankov": 'https://cdn.myanimelist.net/images/characters/6/81182.jpg',
  "Dr. Kureha": 'https://cdn.myanimelist.net/images/characters/5/50719.jpg',
  "Red-Leg Zeff": 'https://cdn.myanimelist.net/images/characters/9/80527.jpg',
  "Charlotte Pudding": 'https://cdn.myanimelist.net/images/characters/9/328672.jpg',
  "Bentham (Mr. 2)": 'https://cdn.myanimelist.net/images/characters/6/146037.jpg',
  "Bartolomeo": 'https://cdn.myanimelist.net/images/characters/13/249217.jpg',
  "Cavendish": 'https://cdn.myanimelist.net/images/characters/15/280596.jpg',
  "Tom": 'https://cdn.myanimelist.net/images/characters/3/61601.jpg',
  "Iceburg": 'https://cdn.myanimelist.net/images/characters/10/51467.jpg',
  "Professor Clover": 'https://cdn.myanimelist.net/images/characters/7/83056.jpg',
  "Nefertari Vivi": 'https://cdn.myanimelist.net/images/characters/9/298188.jpg',
};

// [name, group, bounty (null = unknown / none), power 1–100, roles they excel at, Devil Fruit, Conqueror's Haki]
const CHARACTERS = [
  ['Monkey D. Luffy', 'straw', 3000000000, 97, ['captain', 'fighter'], 'Gomu Gomu no Mi', true],
  ['Roronoa Zoro', 'straw', 1111000000, 93, ['fighter'], null, true],
  ['Nami', 'straw', 366000000, 55, ['navigator'], null, false],
  ['Usopp', 'straw', 500000000, 58, ['sniper', 'shipwright'], null, false],
  ['Sanji', 'straw', 1032000000, 90, ['cook', 'fighter'], null, false],
  ['Tony Tony Chopper', 'straw', 1000, 57, ['doctor'], 'Hito Hito no Mi', false],
  ['Nico Robin', 'straw', 930000000, 72, ['archaeologist'], 'Hana Hana no Mi', false],
  ['Franky', 'straw', 394000000, 74, ['shipwright'], null, false],
  ['Brook', 'straw', 383000000, 70, ['musician', 'fighter'], 'Yomi Yomi no Mi', false],
  ['Jinbe', 'straw', 1100000000, 86, ['navigator', 'fighter'], null, false],
  ['Gol D. Roger', 'emperor', 5564800000, 100, ['captain'], null, true],
  ['Edward Newgate', 'emperor', 5046000000, 100, ['captain'], 'Gura Gura no Mi', true],
  ['Kaido', 'emperor', 4611100000, 100, ['captain', 'fighter'], 'Uo Uo no Mi', true],
  ['Charlotte Linlin', 'emperor', 4388000000, 98, ['captain'], 'Soru Soru no Mi', true],
  ['Shanks', 'emperor', 4048900000, 99, ['captain', 'fighter'], null, true],
  ['Marshall D. Teach', 'emperor', 3996000000, 98, ['captain'], 'Yami Yami no Mi', false],
  ['Silvers Rayleigh', 'emperor', null, 96, ['fighter', 'shipwright'], null, true],
  ['Benn Beckman', 'emperor', null, 91, ['fighter', 'sniper'], null, false],
  ['Yasopp', 'emperor', null, 80, ['sniper'], null, false],
  ['Marco', 'emperor', 1374000000, 90, ['doctor', 'fighter'], 'Tori Tori no Mi (Phoenix)', false],
  ['Charlotte Katakuri', 'emperor', 1057000000, 92, ['fighter'], 'Mochi Mochi no Mi', true],
  ['Portgas D. Ace', 'emperor', 550000000, 88, ['fighter', 'captain'], 'Mera Mera no Mi', true],
  ['Kozuki Oden', 'emperor', null, 96, ['fighter', 'captain'], null, true],
  ['Trafalgar Law', 'supernova', 3000000000, 92, ['captain', 'doctor'], 'Ope Ope no Mi', false],
  ['Eustass Kid', 'supernova', 3000000000, 91, ['captain', 'shipwright'], 'Jiki Jiki no Mi', true],
  ['Killer', 'supernova', 200000000, 78, ['fighter'], null, false],
  ['Jewelry Bonney', 'supernova', 320000000, 72, ['captain'], 'Toshi Toshi no Mi', false],
  ['Scratchmen Apoo', 'supernova', 350000000, 68, ['musician', 'captain'], 'Oto Oto no Mi', false],
  ['Basil Hawkins', 'supernova', 320000000, 70, ['captain'], 'Wara Wara no Mi', false],
  ['X Drake', 'supernova', 222000000, 76, ['captain', 'fighter'], 'Ryu Ryu no Mi (Allosaurus)', false],
  ['Capone Bege', 'supernova', 350000000, 72, ['captain'], 'Shiro Shiro no Mi', false],
  ['Urouge', 'supernova', 108000000, 70, ['captain'], null, false],
  ['Dracule Mihawk', 'warlord', 3590000000, 98, ['fighter'], null, false],
  ['Buggy', 'warlord', 3189000000, 45, ['captain'], 'Bara Bara no Mi', false],
  ['Crocodile', 'warlord', 1965000000, 85, ['captain'], 'Suna Suna no Mi', false],
  ['Boa Hancock', 'warlord', 1659000000, 88, ['captain', 'fighter'], 'Mero Mero no Mi', true],
  ['Donquixote Doflamingo', 'warlord', 340000000, 88, ['captain'], 'Ito Ito no Mi', true],
  ['Van Augur', 'warlord', 457000000, 75, ['sniper', 'navigator'], 'Wapu Wapu no Mi', false],
  ['Monkey D. Garp', 'marine', null, 97, ['fighter', 'captain'], null, true],
  ['Sakazuki (Akainu)', 'marine', null, 98, ['captain'], 'Magu Magu no Mi', false],
  ['Smoker', 'marine', null, 80, ['captain', 'fighter'], 'Moku Moku no Mi', false],
  ['Koby', 'marine', null, 76, ['fighter'], null, false],
  ['Tashigi', 'marine', null, 65, ['fighter'], null, false],
  ['Jaguar D. Saul', 'marine', null, 82, ['archaeologist', 'fighter'], null, false],
  ['Sabo', 'ally', 602000000, 89, ['fighter'], 'Mera Mera no Mi', false],
  ['Emporio Ivankov', 'ally', null, 84, ['doctor'], 'Horu Horu no Mi', false],
  ['Dr. Kureha', 'ally', null, 45, ['doctor'], null, false],
  ['Red-Leg Zeff', 'ally', null, 72, ['cook', 'fighter'], null, false],
  ['Charlotte Pudding', 'ally', null, 40, ['cook'], 'Memo Memo no Mi', false],
  ['Bentham (Mr. 2)', 'ally', 32000000, 62, ['musician', 'fighter'], 'Mane Mane no Mi', false],
  ['Bartolomeo', 'ally', 200000000, 72, ['captain'], 'Bari Bari no Mi', false],
  ['Cavendish', 'ally', 280000000, 77, ['captain', 'fighter'], null, true],
  ['Tom', 'ally', null, 62, ['shipwright'], null, false],
  ['Iceburg', 'ally', null, 42, ['shipwright'], null, false],
  ['Professor Clover', 'ally', null, 30, ['archaeologist'], null, false],
  ['Nefertari Vivi', 'ally', null, 38, ['navigator'], null, false],
].map(([name, group, bounty, power, roles, fruit, conq], i) => ({ id: i, name, group, bounty, power, roles, fruit, conq, photo: PHOTOS[name] }));

const QUOTES = [
  ['I don’t wanna conquer anything. I just think the guy with the most freedom in this whole ocean is the Pirate King!', 'Monkey D. Luffy'],
  ['When do you think people die? … When they are forgotten.', 'Dr. Hiriluk'],
  ['Inherited will, the destiny of the age, and the dreams of the people. As long as people continue to pursue the meaning of freedom, these things will never cease to be!', 'Gol D. Roger'],
  ['A man’s dream will never die!', 'Marshall D. Teach'],
  ['I’m going to be King of the Pirates!', 'Monkey D. Luffy'],
  ['If I can’t even protect my captain’s dream, then whatever ambition I have is nothing but talk!', 'Roronoa Zoro'],
  ['Being alone is more painful than getting hurt.', 'Monkey D. Luffy'],
  ['I want to live!', 'Nico Robin'],
  ['If you don’t take risks, you can’t create a future!', 'Monkey D. Luffy'],
  ['The One Piece… the One Piece is real!', 'Edward Newgate'],
  ['I bet everything on the new era!', 'Shanks'],
];

const RIVAL_FIRST = ['Crimson', 'Iron', 'Thunder', 'Black Tide', 'Golden', 'Howling', 'Storm', 'Bone', 'Sea King', 'Emerald', 'Midnight', 'Scarlet'];
const RIVAL_LAST = ['Kraken', 'Gale', 'Serpent', 'Cutlass', 'Wolf', 'Lantern', 'Whirlpool', 'Shark', 'Phoenix', 'Anchor', 'Typhoon', 'Moon'];
const RESPINS = 3;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = id => document.getElementById(id);
const crew = Object.fromEntries(ROLES.map(r => [r.id, null]));
let activeRole = 'captain';
let respins = RESPINS;
let spun = new Set();      // roles that already used their free spin
let options = [];          // characters offered for the active role
let spinning = false;
let battleTimer = null;
let battleState = null;

const berries = n => '฿' + (n || 0).toLocaleString('en-US');
const bountyLabel = c => c.bounty == null ? (c.group === 'marine' ? 'Marine · no bounty' : 'Bounty unknown') : berries(c.bounty);
const initials = name => name.replace(/\(.*\)/, '').split(/[\s.-]+/).filter(Boolean).filter(w => w[0] === w[0].toUpperCase()).map(w => w[0]).slice(0, 2).join('');
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = list => list[Math.floor(Math.random() * list.length)];
const members = team => ROLES.map(r => team[r.id]).filter(Boolean);
const totalBounty = team => members(team).reduce((sum, c) => sum + (c.bounty || 0), 0);
const fits = (c, roleId) => roleId === 'haki' ? c.conq : roleId === 'fruit' ? Boolean(c.fruit) : c.roles.includes(roleId);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// A picture of the character; falls back to coloured initials if the picture can't load.
function picture(c, className) {
  const box = el('span', `${className} g-${c.group}`, initials(c.name));
  box.setAttribute('aria-hidden', 'true');
  if (c.photo) {
    const img = document.createElement('img');
    img.src = c.photo;
    img.alt = '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('load', () => box.classList.add('has-photo'));
    img.addEventListener('error', () => img.remove());
    box.append(img);
  }
  return box;
}
const badge = c => picture(c, 'badge');

function renderMarquee() {
  const track = $('marquee');
  if (!track) return;
  const cards = shuffle(CHARACTERS).map(c => {
    const card = el('span', 'mini-poster');
    card.append(el('span', 'mini-wanted', 'WANTED'), picture(c, 'mini-photo'), el('span', 'mini-name', c.name), el('span', 'mini-bounty', c.bounty == null ? '—' : berries(c.bounty)));
    return card;
  });
  track.append(...cards, ...cards.map(card => card.cloneNode(true)));
}

/* ---------- Quotes ---------- */
let quoteIndex = Math.floor(Math.random() * QUOTES.length);
function showQuote(step = 0) {
  quoteIndex = (quoteIndex + step + QUOTES.length) % QUOTES.length;
  const [text, who] = QUOTES[quoteIndex];
  $('quote-text').textContent = `“${text}”`;
  $('quote-who').textContent = `— ${who}`;
}

/* ---------- Bonds (synergy) ---------- */
function bonds(team) {
  const counts = {};
  for (const c of members(team)) counts[c.group] = (counts[c.group] || 0) + 1;
  return Object.entries(counts).filter(([, n]) => n >= 3).map(([group, n]) => ({ group, n, bonus: n >= 5 ? 10 : 5 }));
}

/* ---------- Draft: spinning for options ---------- */
function drawOptions(roleId, exclude) {
  const pool = CHARACTERS.filter(c => !exclude.has(c.id));
  const suited = shuffle(pool.filter(c => fits(c, roleId)));
  const wanted = Math.min(suited.length, pick([1, 2, 2, 3, 3]));
  const chosen = suited.slice(0, wanted);
  const rest = shuffle(pool.filter(c => !chosen.includes(c)));
  return shuffle([...chosen, ...rest.slice(0, 3 - chosen.length)]);
}

function spinCost() { return spun.has(activeRole) ? 1 : 0; }

function spin() {
  if (spinning || crew[activeRole]) return;
  const cost = spinCost();
  if (cost > respins) return;
  respins -= cost;
  spun.add(activeRole);
  spinning = true;
  options = [];
  const used = new Set(members(crew).map(c => c.id));
  const result = drawOptions(activeRole, used);
  render();
  const reel = $('reel');
  reel.classList.add('rolling');
  let ticks = REDUCED_MOTION ? 1 : 16;
  const roll = () => {
    reel.textContent = pick(CHARACTERS).name;
    if (--ticks > 0) setTimeout(roll, 55 + (16 - ticks) * 6);
    else {
      reel.classList.remove('rolling');
      reel.textContent = `${ROLE[activeRole].icon} Pick one!`;
      spinning = false;
      options = result;
      render();
      $('options').querySelector('button')?.focus();
    }
  };
  roll();
}

function recruit(c) {
  crew[activeRole] = c;
  options = [];
  const next = ROLES.find(r => !crew[r.id]);
  if (next) activeRole = next.id;
  $('reel').textContent = next ? 'Ready to spin…' : 'Crew complete!';
  render();
}

function quickDraft() {
  const used = new Set(members(crew).map(c => c.id));
  for (const role of ROLES) {
    if (crew[role.id]) continue;
    const c = drawOptions(role.id, used)[0];
    crew[role.id] = c;
    used.add(c.id);
    spun.add(role.id);
  }
  options = [];
  $('reel').textContent = 'Crew complete!';
  render();
}

function startOver() {
  for (const r of ROLES) crew[r.id] = null;
  activeRole = 'captain';
  respins = RESPINS;
  spun = new Set();
  options = [];
  $('reel').textContent = 'Ready to spin…';
  render();
}

/* ---------- Render ---------- */
function tags(c, roleId) {
  const box = el('span', 'tags');
  if (roleId && fits(c, roleId)) box.append(el('span', 'tag fit', `★ Fits ${ROLE[roleId].name}`));
  else if (roleId) box.append(el('span', 'tag off', 'Wildcard: off-role'));
  if (c.conq) box.append(el('span', 'tag haki', '👑 Conqueror’s Haki'));
  if (c.fruit) box.append(el('span', 'tag fruit', `🍈 ${c.fruit}`));
  return box;
}

function renderSlots() {
  const list = $('slots');
  list.replaceChildren();
  for (const role of ROLES) {
    const member = crew[role.id];
    const li = el('li');
    const btn = el('button', 'slot' + (role.id === activeRole ? ' active' : '') + (member ? ' filled' : ''));
    btn.type = 'button';
    btn.disabled = Boolean(member) || spinning || (options.length > 0 && role.id !== activeRole);
    btn.setAttribute('aria-pressed', String(role.id === activeRole));
    btn.append(member ? picture(member, 'slot-icon slot-photo') : el('span', 'slot-icon', role.icon));
    const info = el('span', 'slot-info');
    info.append(el('span', 'slot-role', role.name));
    if (member) {
      const who = el('span', 'slot-who', member.name);
      if (fits(member, role.id)) who.append(el('span', 'fit', ' ★'));
      info.append(who);
    } else info.append(el('span', 'slot-empty', role.id === activeRole ? 'Spin for this role →' : 'Empty'));
    btn.append(info);
    btn.addEventListener('click', () => { activeRole = role.id; options = []; render(); });
    li.append(btn);
    if (member) {
      const remove = el('button', 'remove', '×');
      remove.type = 'button';
      remove.disabled = respins === 0 || spinning || options.length > 0;
      remove.title = respins === 0 ? 'No re-spins left to replace this crewmate' : 'Release and re-spin this role (uses 1 re-spin)';
      remove.setAttribute('aria-label', `Release ${member.name} from ${role.name}`);
      remove.addEventListener('click', () => { crew[role.id] = null; activeRole = role.id; options = []; $('reel').textContent = 'Ready to spin…'; render(); });
      li.append(remove);
    }
    list.append(li);
  }
}

function renderSpinner() {
  const role = ROLE[activeRole];
  const full = members(crew).length === ROLES.length;
  $('spin-role').textContent = full ? 'Every role is filled.' : `Now drafting: ${role.icon} ${role.name}`;
  const cost = spinCost();
  const spinBtn = $('spin');
  spinBtn.disabled = full || spinning || Boolean(crew[activeRole]) || cost > respins;
  spinBtn.textContent = spinning ? 'Spinning…' : cost ? 'Re-spin (uses 1) ⟳' : 'Spin ⟳';
  $('respins').textContent = `${respins} re-spin${respins === 1 ? '' : 's'} left · first spin for each role is free`;
  $('quick-draft').disabled = full || spinning;
  const list = $('options');
  list.replaceChildren();
  for (const c of options) {
    const li = el('li');
    const card = el('button', 'poster' + (fits(c, activeRole) ? ' suits' : ''));
    card.type = 'button';
    card.append(el('span', 'wanted', 'WANTED'), picture(c, 'portrait'), el('span', 'poster-name', c.name), el('span', 'poster-bounty', bountyLabel(c)));
    const meta = el('span', 'poster-meta');
    meta.append(el('span', null, `Power ${c.power}`), el('span', null, GROUPS[c.group]));
    card.append(meta, tags(c, activeRole), el('span', 'recruit', `Recruit as ${role.name}`));
    card.setAttribute('aria-label', `Recruit ${c.name} as ${role.name}. ${bountyLabel(c)}, power ${c.power}.${fits(c, activeRole) ? ' Fits this role.' : ' Off-role wildcard.'}${c.conq ? ' Has Conqueror’s Haki.' : ''}${c.fruit ? ` Ate the ${c.fruit}.` : ''}`);
    card.addEventListener('click', () => recruit(c));
    li.append(card);
    list.append(li);
  }
}

function renderSummary() {
  const count = members(crew).length;
  $('crew-bounty').textContent = berries(totalBounty(crew));
  $('crew-count').textContent = `${count} of ${ROLES.length} roles filled`;
  const ready = count === ROLES.length;
  $('set-sail').disabled = !ready;
  $('sail-hint').textContent = ready ? 'A full crew! The seas tremble.' : 'Fill every role to set sail.';
  const box = $('bonds');
  box.replaceChildren();
  for (const b of bonds(crew)) box.append(el('span', `bond g-${b.group}`, `Crew bond: ${b.n} ${GROUPS[b.group]} (+${b.bonus} power each)`));
}

function render() { renderSlots(); renderSpinner(); renderSummary(); }

/* ---------- Battle ---------- */
// Strength of a character in a role before luck and crew bonds.
function baseScore(c, role) {
  const fit = fits(c, role.id);
  const special = role.id === 'haki' || role.id === 'fruit';
  return role.combat ? c.power + (fit ? 12 : special ? -20 : 0) : c.power * 0.35 + (fit ? 60 : 12);
}

// Fair matchmaking: the rival drafts its roles in a random order, and for each role
// recruits one of the 3 available characters closest in strength to your crewmate.
function makeRival() {
  const taken = new Set(members(crew).map(c => c.id));
  const rival = Object.fromEntries(ROLES.map(r => [r.id, null]));
  for (const role of shuffle(ROLES)) {
    const target = baseScore(crew[role.id], role);
    const closest = shuffle(CHARACTERS.filter(c => !taken.has(c.id)))
      .sort((a, b) => Math.abs(baseScore(a, role) - target) - Math.abs(baseScore(b, role) - target))
      .slice(0, 3);
    const c = pick(closest);
    rival[role.id] = c;
    taken.add(c.id);
  }
  return { name: `${pick(RIVAL_FIRST)} ${pick(RIVAL_LAST)} Pirates`, team: rival };
}

function duelScore(c, role, team) {
  const fit = fits(c, role.id);
  const bond = bonds(team).find(b => b.group === c.group)?.bonus || 0;
  const luck = Math.random() * 28;
  return { total: Math.max(1, Math.round(baseScore(c, role) + bond + luck)), fit, bond };
}

const WIN_LINES = {
  captain: ['stares down the rival captain and wins the clash of wills!', 'lands the final blow in a captain-versus-captain showdown!'],
  fighter: ['cuts through the enemy vanguard!', 'overpowers the opponent in a brutal exchange!'],
  haki: ['unleashes Conqueror’s Haki and the rival crew drops to their knees!', 'wins the clash of wills as the sky splits in two!'],
  fruit: ['turns their Devil Fruit power loose and dominates the fight!', 'outsmarts the opponent with a clever Devil Fruit trick!'],
  navigator: ['reads the wind and steers the ship to safety!', 'spots the incoming storm before anyone else!'],
  cook: ['feeds the crew a feast that restores everyone’s strength!', 'wins the galley cook-off by a mile!'],
  doctor: ['keeps every wounded crewmate on their feet!', 'saves the day with emergency treatment!'],
  sniper: ['hits the target from across the waves!', 'snipes the enemy’s cannon right out of the sky!'],
  shipwright: ['patches the hull before the ship can sink!', 'rebuilds the broken mast mid-battle!'],
  musician: ['plays a song that lifts the whole crew’s spirit!', 'drowns out the rival’s morale with a legendary tune!'],
  archaeologist: ['deciphers the ancient text first!', 'uncovers the secret route hidden in the ruins!'],
};

function startBattle() {
  clearInterval(battleTimer);
  const rival = makeRival();
  const duels = ROLES.map(role => {
    const a = crew[role.id], b = rival.team[role.id];
    const sa = duelScore(a, role, crew), sb = duelScore(b, role, rival.team);
    if (sa.total === sb.total) sa.total += Math.random() < 0.5 ? 1 : -1;
    return { role, a, b, sa, sb, youWin: sa.total > sb.total };
  });
  battleState = { rival, duels, shown: 0, you: 0, them: 0 };

  $('builder').hidden = true;
  $('battle').hidden = false;
  $('you-name').textContent = $('crew-name').value.trim() || 'Nameless Pirates';
  $('you-bounty').textContent = berries(totalBounty(crew));
  $('rival-name').textContent = rival.name;
  $('rival-bounty').textContent = berries(totalBounty(rival.team));
  $('you-score').textContent = '0';
  $('rival-score').textContent = '0';
  $('duels').replaceChildren();
  $('result').hidden = true;
  $('rematch').hidden = true;
  $('edit-crew').hidden = true;
  $('skip').hidden = false;
  $('battle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  battleTimer = setInterval(nextDuel, 1400);
  setTimeout(nextDuel, 500);
}

function fighterBlock(c, score, winner) {
  const box = el('div', 'fighter' + (winner ? ' won' : ''));
  box.append(badge(c));
  const text = el('div');
  text.append(el('strong', null, c.name));
  const notes = [`${score.total} pts`];
  if (score.fit) notes.push('★ fit');
  if (score.bond) notes.push(`bond +${score.bond}`);
  text.append(el('span', 'fighter-note', notes.join(' · ')));
  box.append(text);
  return box;
}

function nextDuel() {
  const s = battleState;
  if (!s || s.shown >= s.duels.length) return;
  const d = s.duels[s.shown++];
  if (d.youWin) s.you += d.role.points; else s.them += d.role.points;
  const li = el('li', 'duel ' + (d.youWin ? 'win' : 'loss'));
  const head = el('p', 'duel-head');
  head.append(el('span', 'duel-icon', d.role.icon), el('span', null, `${d.role.name} · ${d.role.contest}`), el('span', 'duel-pts', d.role.points > 1 ? `worth ${d.role.points} pts` : 'worth 1 pt'));
  const row = el('div', 'duel-row');
  row.append(fighterBlock(d.a, d.sa, d.youWin));
  const bar = el('div', 'tug');
  const fill = el('span');
  fill.style.width = `${Math.round((d.sa.total / (d.sa.total + d.sb.total)) * 100)}%`;
  bar.append(fill);
  row.append(bar, fighterBlock(d.b, d.sb, !d.youWin));
  const winner = d.youWin ? d.a : d.b;
  li.append(head, row, el('p', 'duel-line', `${winner.name} ${pick(WIN_LINES[d.role.id])}`));
  $('duels').append(li);
  $('you-score').textContent = String(s.you);
  $('rival-score').textContent = String(s.them);
  if (s.shown >= s.duels.length) finishBattle();
}

function finishBattle() {
  clearInterval(battleTimer);
  const s = battleState;
  let youWin = s.you > s.them;
  let tiebreak = '';
  if (s.you === s.them) {
    youWin = totalBounty(crew) >= totalBounty(s.rival.team);
    tiebreak = ' It was tied, so the crew with the bigger combined bounty takes it.';
  }
  const box = $('result');
  box.className = 'result ' + (youWin ? 'victory' : 'defeat');
  box.replaceChildren();
  box.append(el('p', 'eyebrow', youWin ? 'VICTORY' : 'DEFEAT'));
  box.append(el('h3', null, youWin ? `The ${s.rival.name} have been sent flying!` : `The ${s.rival.name} won this round…`));
  box.append(el('p', null, `Final score ${s.you} – ${s.them}.${tiebreak} ${youWin ? 'Your crew’s legend grows. Expect your bounties to rise!' : 'Every great crew loses a battle. Spin up a new crew and get back out there.'}`));
  const [text, who] = youWin ? QUOTES[4] : QUOTES[8];
  const q = el('blockquote', null, `“${text}”`);
  q.append(el('cite', null, ` — ${who}`));
  box.append(q);
  box.hidden = false;
  $('rematch').hidden = false;
  $('edit-crew').hidden = false;
  $('skip').hidden = true;
}

function skipBattle() {
  clearInterval(battleTimer);
  while (battleState && battleState.shown < battleState.duels.length) nextDuel();
}

/* ---------- Wire up ---------- */
document.addEventListener('DOMContentLoaded', () => {
  showQuote();
  renderMarquee();
  $('quote-next').addEventListener('click', () => showQuote(1));
  $('spin').addEventListener('click', spin);
  $('quick-draft').addEventListener('click', quickDraft);
  $('clear-crew').addEventListener('click', startOver);
  $('set-sail').addEventListener('click', startBattle);
  $('rematch').addEventListener('click', startBattle);
  $('skip').addEventListener('click', skipBattle);
  $('edit-crew').addEventListener('click', () => {
    clearInterval(battleTimer);
    $('battle').hidden = true;
    $('builder').hidden = false;
    $('builder').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  render();
});
