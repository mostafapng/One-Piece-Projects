'use strict';
// Crew Builder: build a crew, see its combined bounty, then battle a random rival crew.

const ROLES = [
  { id: 'captain', name: 'Captain', icon: '☠', combat: true, points: 2, contest: 'Captains’ showdown' },
  { id: 'fighter', name: 'Swordsman / Fighter', icon: '⚔', combat: true, points: 1, contest: 'Clash of the vanguard' },
  { id: 'navigator', name: 'Navigator', icon: '🧭', combat: false, points: 1, contest: 'Steering through the storm' },
  { id: 'cook', name: 'Cook', icon: '🍖', combat: false, points: 1, contest: 'Galley cook-off' },
  { id: 'doctor', name: 'Doctor', icon: '✚', combat: false, points: 1, contest: 'Patching up the wounded' },
  { id: 'sniper', name: 'Sniper', icon: '🎯', combat: true, points: 1, contest: 'Long-range duel' },
  { id: 'shipwright', name: 'Shipwright', icon: '🔨', combat: false, points: 1, contest: 'Repairing the hull under fire' },
  { id: 'musician', name: 'Musician', icon: '♪', combat: false, points: 1, contest: 'Battle of morale' },
  { id: 'archaeologist', name: 'Archaeologist', icon: '📜', combat: false, points: 1, contest: 'Reading the Poneglyph first' },
];

const GROUPS = {
  straw: 'Straw Hats', emperor: 'Emperors & Legends', supernova: 'Worst Generation', warlord: 'Warlords & Rivals', marine: 'Marines', ally: 'Allies & Others',
};

// [name, group, bounty (null = unknown / none), power 1–100, roles they excel at]
const CHARACTERS = [
  ['Monkey D. Luffy', 'straw', 3000000000, 97, ['captain', 'fighter']],
  ['Roronoa Zoro', 'straw', 1111000000, 93, ['fighter']],
  ['Nami', 'straw', 366000000, 55, ['navigator']],
  ['Usopp', 'straw', 500000000, 58, ['sniper', 'shipwright']],
  ['Sanji', 'straw', 1032000000, 90, ['cook', 'fighter']],
  ['Tony Tony Chopper', 'straw', 1000, 57, ['doctor']],
  ['Nico Robin', 'straw', 930000000, 72, ['archaeologist']],
  ['Franky', 'straw', 394000000, 74, ['shipwright']],
  ['Brook', 'straw', 383000000, 70, ['musician', 'fighter']],
  ['Jinbe', 'straw', 1100000000, 86, ['navigator', 'fighter']],
  ['Gol D. Roger', 'emperor', 5564800000, 100, ['captain']],
  ['Edward Newgate', 'emperor', 5046000000, 100, ['captain']],
  ['Kaido', 'emperor', 4611100000, 100, ['captain', 'fighter']],
  ['Charlotte Linlin', 'emperor', 4388000000, 98, ['captain']],
  ['Shanks', 'emperor', 4048900000, 99, ['captain', 'fighter']],
  ['Marshall D. Teach', 'emperor', 3996000000, 98, ['captain']],
  ['Silvers Rayleigh', 'emperor', null, 96, ['fighter', 'shipwright']],
  ['Benn Beckman', 'emperor', null, 91, ['fighter', 'sniper']],
  ['Yasopp', 'emperor', null, 80, ['sniper']],
  ['Marco', 'emperor', 1374000000, 90, ['doctor', 'fighter']],
  ['Charlotte Katakuri', 'emperor', 1057000000, 92, ['fighter']],
  ['Portgas D. Ace', 'emperor', 550000000, 88, ['fighter', 'captain']],
  ['Kozuki Oden', 'emperor', null, 96, ['fighter', 'captain']],
  ['Trafalgar Law', 'supernova', 3000000000, 92, ['captain', 'doctor']],
  ['Eustass Kid', 'supernova', 3000000000, 91, ['captain', 'shipwright']],
  ['Killer', 'supernova', 200000000, 78, ['fighter']],
  ['Jewelry Bonney', 'supernova', 320000000, 72, ['captain']],
  ['Scratchmen Apoo', 'supernova', 350000000, 68, ['musician', 'captain']],
  ['Basil Hawkins', 'supernova', 320000000, 70, ['captain']],
  ['X Drake', 'supernova', 222000000, 76, ['captain', 'fighter']],
  ['Capone Bege', 'supernova', 350000000, 72, ['captain']],
  ['Urouge', 'supernova', 108000000, 70, ['captain']],
  ['Dracule Mihawk', 'warlord', 3590000000, 98, ['fighter']],
  ['Buggy', 'warlord', 3189000000, 45, ['captain']],
  ['Crocodile', 'warlord', 1965000000, 85, ['captain']],
  ['Boa Hancock', 'warlord', 1659000000, 88, ['captain', 'fighter']],
  ['Donquixote Doflamingo', 'warlord', 340000000, 88, ['captain']],
  ['Van Augur', 'warlord', 457000000, 75, ['sniper', 'navigator']],
  ['Monkey D. Garp', 'marine', null, 97, ['fighter', 'captain']],
  ['Sakazuki (Akainu)', 'marine', null, 98, ['captain']],
  ['Smoker', 'marine', null, 80, ['captain', 'fighter']],
  ['Koby', 'marine', null, 76, ['fighter']],
  ['Tashigi', 'marine', null, 65, ['fighter']],
  ['Jaguar D. Saul', 'marine', null, 82, ['archaeologist', 'fighter']],
  ['Sabo', 'ally', 602000000, 89, ['fighter']],
  ['Emporio Ivankov', 'ally', null, 84, ['doctor']],
  ['Dr. Kureha', 'ally', null, 45, ['doctor']],
  ['Red-Leg Zeff', 'ally', null, 72, ['cook', 'fighter']],
  ['Charlotte Pudding', 'ally', null, 40, ['cook']],
  ['Bentham (Mr. 2)', 'ally', 32000000, 62, ['musician', 'fighter']],
  ['Bartolomeo', 'ally', 200000000, 72, ['captain']],
  ['Cavendish', 'ally', 280000000, 77, ['captain', 'fighter']],
  ['Tom', 'ally', null, 62, ['shipwright']],
  ['Iceburg', 'ally', null, 42, ['shipwright']],
  ['Professor Clover', 'ally', null, 30, ['archaeologist']],
  ['Nefertari Vivi', 'ally', null, 38, ['navigator']],
].map(([name, group, bounty, power, roles], i) => ({ id: i, name, group, bounty, power, roles }));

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

const $ = id => document.getElementById(id);
const crew = Object.fromEntries(ROLES.map(r => [r.id, null]));
let activeRole = 'captain';
let filter = 'all';
let battleTimer = null;
let battleState = null;

const berries = n => '฿' + (n || 0).toLocaleString('en-US');
const bountyLabel = c => c.bounty == null ? (c.group === 'marine' ? 'Marine · no bounty' : 'Bounty unknown') : berries(c.bounty);
const initials = name => name.replace(/\(.*\)/, '').split(/[\s.-]+/).filter(Boolean).filter(w => w[0] === w[0].toUpperCase()).map(w => w[0]).slice(0, 2).join('');
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = list => list[Math.floor(Math.random() * list.length)];
const members = team => ROLES.map(r => team[r.id]).filter(Boolean);
const totalBounty = team => members(team).reduce((sum, c) => sum + (c.bounty || 0), 0);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function badge(c) {
  const b = el('span', `badge g-${c.group}`, initials(c.name));
  b.setAttribute('aria-hidden', 'true');
  return b;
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

/* ---------- Builder ---------- */
function renderSlots() {
  const list = $('slots');
  list.replaceChildren();
  for (const role of ROLES) {
    const member = crew[role.id];
    const li = el('li');
    const btn = el('button', 'slot' + (role.id === activeRole ? ' active' : '') + (member ? ' filled' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(role.id === activeRole));
    btn.append(el('span', 'slot-icon', role.icon));
    const info = el('span', 'slot-info');
    info.append(el('span', 'slot-role', role.name));
    if (member) {
      const who = el('span', 'slot-who', member.name);
      if (member.roles.includes(role.id)) who.append(el('span', 'fit', ' ★ perfect fit'));
      info.append(who);
    } else info.append(el('span', 'slot-empty', role.id === activeRole ? 'Pick from the board →' : 'Empty'));
    btn.append(info);
    btn.addEventListener('click', () => { activeRole = role.id; render(); });
    li.append(btn);
    if (member) {
      const remove = el('button', 'remove', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${member.name} from ${role.name}`);
      remove.addEventListener('click', () => { crew[role.id] = null; activeRole = role.id; render(); });
      li.append(remove);
    }
    list.append(li);
  }
}

function renderRoster() {
  const query = $('search').value.trim().toLowerCase();
  const used = new Set(members(crew).map(c => c.id));
  const role = ROLES.find(r => r.id === activeRole);
  const grid = $('roster');
  grid.replaceChildren();
  const shown = CHARACTERS.filter(c => (filter === 'all' || c.group === filter) && c.name.toLowerCase().includes(query));
  for (const c of shown) {
    const li = el('li');
    const card = el('button', 'poster' + (used.has(c.id) ? ' taken' : '') + (c.roles.includes(activeRole) ? ' suits' : ''));
    card.type = 'button';
    card.disabled = used.has(c.id);
    card.append(el('span', 'wanted', used.has(c.id) ? 'ON YOUR CREW' : 'WANTED'), badge(c), el('span', 'poster-name', c.name));
    card.append(el('span', 'poster-bounty', bountyLabel(c)));
    const meta = el('span', 'poster-meta');
    meta.append(el('span', 'power', `Power ${c.power}`), el('span', 'skills', c.roles.map(id => ROLES.find(r => r.id === id).icon).join(' ')));
    card.append(meta);
    card.title = `Best roles: ${c.roles.map(id => ROLES.find(r => r.id === id).name).join(', ')}`;
    card.setAttribute('aria-label', `${c.name}, ${bountyLabel(c)}, power ${c.power}. Best roles: ${c.roles.map(id => ROLES.find(r => r.id === id).name).join(', ')}.${used.has(c.id) ? ' Already on your crew.' : ` Recruit as ${role.name}.`}`);
    card.addEventListener('click', () => recruit(c));
    li.append(card);
    grid.append(li);
  }
  if (!shown.length) grid.append(el('li', 'none', 'No pirates by that name on this board.'));
}

function renderSummary() {
  const count = members(crew).length;
  $('crew-bounty').textContent = berries(totalBounty(crew));
  $('crew-count').textContent = `${count} of ${ROLES.length} roles filled`;
  const role = ROLES.find(r => r.id === activeRole);
  $('slot-hint').textContent = `Recruiting for: ${role.icon} ${role.name}. Pirates who suit this role glow gold on the board.`;
  const ready = crew.captain && count >= 4;
  $('set-sail').disabled = !ready;
  $('sail-hint').textContent = ready ? 'Your crew is ready. Empty roles will be forfeited in battle.' : 'You need a Captain and at least 3 crewmates to set sail.';
  if (count === ROLES.length) $('sail-hint').textContent = 'A full crew! The seas tremble.';
  const box = $('bonds');
  box.replaceChildren();
  for (const b of bonds(crew)) box.append(el('span', `bond g-${b.group}`, `Crew bond: ${b.n} ${GROUPS[b.group]} (+${b.bonus} power each)`));
}

function render() { renderSlots(); renderRoster(); renderSummary(); }

function recruit(c) {
  crew[activeRole] = c;
  const next = ROLES.find(r => !crew[r.id]);
  if (next) activeRole = next.id;
  render();
}

function renderFilters() {
  const box = $('filters');
  for (const [id, label] of [['all', 'Everyone'], ...Object.entries(GROUPS)]) {
    const chip = el('button', 'chip' + (id !== 'all' ? ` g-${id}` : ''), label);
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(id === filter));
    chip.addEventListener('click', () => {
      filter = id;
      for (const other of box.children) other.setAttribute('aria-pressed', String(other === chip));
      renderRoster();
    });
    box.append(chip);
  }
}

function randomFill() {
  const used = new Set(members(crew).map(c => c.id));
  for (const role of ROLES) {
    if (crew[role.id]) continue;
    const options = CHARACTERS.filter(c => !used.has(c.id));
    const suited = options.filter(c => c.roles.includes(role.id));
    const choice = pick(suited.length && Math.random() < 0.6 ? suited : options);
    crew[role.id] = choice;
    used.add(choice.id);
  }
  render();
}

/* ---------- Battle ---------- */
function makeRival() {
  const taken = new Set(members(crew).map(c => c.id));
  const pool = shuffle(CHARACTERS.filter(c => !taken.has(c.id)));
  const rival = Object.fromEntries(ROLES.map(r => [r.id, null]));
  // Random order: the rival fills the same roles you did, with random recruits in random seats.
  ROLES.filter(r => crew[r.id]).forEach((r, i) => { rival[r.id] = pool[i]; });
  const name = `${pick(RIVAL_FIRST)} ${pick(RIVAL_LAST)} Pirates`;
  return { name, team: rival };
}

function duelScore(c, role, team) {
  const fit = c.roles.includes(role.id);
  const bond = bonds(team).find(b => b.group === c.group)?.bonus || 0;
  const luck = Math.random() * 28;
  const base = role.combat ? c.power + (fit ? 12 : 0) : c.power * 0.35 + (fit ? 60 : 12);
  return { total: Math.round(base + bond + luck), fit, bond };
}

const WIN_LINES = {
  captain: ['stares down the rival captain and wins the clash of wills!', 'lands the final blow in a captain-versus-captain showdown!'],
  fighter: ['cuts through the enemy vanguard!', 'overpowers the opponent in a brutal exchange!'],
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
    if (!a || !b) return null;
    const sa = duelScore(a, role, crew), sb = duelScore(b, role, rival.team);
    if (sa.total === sb.total) sa.total += Math.random() < 0.5 ? 1 : -1;
    return { role, a, b, sa, sb, youWin: sa.total > sb.total };
  }).filter(Boolean);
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
  box.append(el('p', null, `Final score ${s.you} – ${s.them}.${tiebreak} ${youWin ? 'Your crew’s legend grows. Expect your bounties to rise!' : 'Every great crew loses a battle. Train up, rethink your roles, and get back out there.'}`));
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
  $('quote-next').addEventListener('click', () => showQuote(1));
  renderFilters();
  $('search').addEventListener('input', renderRoster);
  $('random-fill').addEventListener('click', randomFill);
  $('clear-crew').addEventListener('click', () => { for (const r of ROLES) crew[r.id] = null; activeRole = 'captain'; render(); });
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
