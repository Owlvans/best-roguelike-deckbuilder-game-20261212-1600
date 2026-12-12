// main.js — Emberfall Spire run flow: title → map → combat/reward/shop/rest/event → boss.
import { makeRng, seedFromUrl } from './rng.js';
import { STARTER_DECK, rollCardRewards, cardPrice } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, findNode } from './map-gen.js';
import { rollRelic, rollPotion, RELICS } from './relics.js';
import { startCombat, playCard, endTurn, usePotion, cardView, needsTarget } from './combat.js';
import { sfx, setMuted, isMuted, startAmbient } from './audio.js';
import * as R from './render.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

function newRun(seed) {
  const rng = makeRng(seed);
  const S = {
    seed, rng, screen: 'title', showHowto: false, deckOpen: false, muted: isMuted(),
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['heal'], map: generateMap(rng),
    currentNodeId: null, reachable: [], combat: null, reward: null, shop: null, event: null,
    banner: '', toast: '', fx: [], hitFoe: -1, hitHero: false,
    stats: { kills: 0, cardsPlayed: 0 }, nodeType: 'battle',
  };
  S.reachable = S.map.rows[0].map((n) => n.id);
  return S;
}
let S = newRun(seedFromUrl());

function render() {
  let body = '';
  if (S.screen === 'title') body = R.titleScreen(S);
  else if (S.screen === 'map') body = R.mapScreen(S);
  else if (S.screen === 'combat') body = R.combatScreen(S);
  else if (S.screen === 'reward') body = R.rewardScreen(S);
  else if (S.screen === 'shop') body = R.shopScreen(S);
  else if (S.screen === 'rest') body = R.restScreen(S);
  else if (S.screen === 'event') body = R.eventScreen(S);
  else if (S.screen === 'victory') body = R.endScreen(S, true);
  else if (S.screen === 'defeat') body = R.endScreen(S, false);
  app.innerHTML = R.topbar(S) + body + (S.deckOpen ? R.deckOverlay(S) : '');
  status.textContent = `Emberfall Spire. ${S.screen}. HP ${S.hp} of ${S.maxHp}, floor ${S.floor}.`;
  spawnFloaters();
  S.fx = []; S.hitFoe = -1; S.hitHero = false;
}
function spawnFloaters() {
  for (const f of S.fx) {
    const el = document.createElement('div');
    el.className = 'floatnum ' + f.cls;
    el.textContent = f.text;
    const foeLeft = [58, 76, 40];
    el.style.left = (f.where === 'hero' ? 13 : foeLeft[f.idx] + 5) + '%';
    el.style.top = (30 + Math.random() * 8) + '%';
    app.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}
function toast(msg) { S.toast = msg; setTimeout(() => { if (S.toast === msg) { S.toast = ''; render(); } }, 2600); }

function enterNode(node) {
  S.currentNodeId = node.id;
  S.floor = node.floor + 1;
  S.nodeType = node.type;
  node.done = true;
  S.reachable = node.next;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(S, encounterFor(S.rng, S.floor, node.type));
    S.screen = 'combat';
  } else if (node.type === 'shop') {
    S.shop = { cards: rollCardRewards(S.rng, 4, 0.05), removed: false };
    S.screen = 'shop';
  } else if (node.type === 'rest') S.screen = 'rest';
  else if (node.type === 'treasure') {
    const relic = rollRelic(S.rng, S.relics);
    if (relic) gainRelic(relic);
    S.gold += 60; sfx.gold();
    toast(relic ? `✦ Treasure: ${RELICS[relic].name} + 60 gold!` : '✦ Treasure: 60 gold!');
    S.screen = 'map';
  } else { S.event = rollEvent(); S.screen = 'event'; }
  render();
}
function gainRelic(id) {
  S.relics.push(id);
  if (id === 'ironHeart') { S.maxHp += 12; S.hp += 12; }
}
function afterCombat() {
  const c = S.combat;
  if (!c.won) { S.screen = 'defeat'; sfx.lose(); render(); return; }
  if (S.nodeType === 'boss') { S.screen = 'victory'; sfx.win(); render(); return; }
  if (S.relics.includes('bloodVial')) S.hp = Math.min(S.maxHp, S.hp + 4);
  let gold = S.nodeType === 'elite' ? S.rng.int(45, 70) : S.rng.int(18, 38);
  if (S.relics.includes('coinPurse')) gold = Math.round(gold * 1.25);
  S.gold += gold;
  const potion = S.rng.chance(0.35) && S.potions.length < 3 ? rollPotion(S.rng) : null;
  if (potion) S.potions.push(potion);
  let relic = null;
  if (S.nodeType === 'elite') { relic = rollRelic(S.rng, S.relics); if (relic) gainRelic(relic); }
  S.reward = { gold, potion, relic, cards: rollCardRewards(S.rng, 3, S.nodeType === 'elite' ? 0.15 : 0) };
  S.screen = 'reward';
  sfx.win();
  render();
}
function rollEvent() {
  const events = [
    { icon: '🗿', title: 'THE ASH SHRINE', text: 'A shrine of fused bone and coal hums with stored heat. An offering bowl waits, blackened by a thousand climbs.',
      options: [
        { label: '🔥 Offer 8 HP', hint: 'Gain a random relic.', run: () => { S.hp = Math.max(1, S.hp - 8); const r = rollRelic(S.rng, S.relics); if (r) gainRelic(r); return r ? `The shrine gives: ${RELICS[r].name}!` : 'The shrine is silent.'; } },
        { label: '◉ Pry out the gold', hint: 'Gain 70 gold. Gain a Dread curse.', run: () => { S.gold += 70; S.deck.push({ id: 'dread', up: false }); return '+70 gold, and something follows you (Dread).'; } },
        { label: 'Walk away', hint: 'Nothing happens.', run: () => 'You climb on.' },
      ] },
    { icon: '🧙', title: 'THE CINDER MERCHANT', text: 'A hooded figure tends a brazier of blue flame. "Cards burn brighter when they are fewer, climber."',
      options: [
        { label: '✂ Thin the deck (◉ 40)', hint: 'Remove a random starter card.', run: () => { if (S.gold < 40) return 'Not enough gold.'; S.gold -= 40; const i = S.deck.findIndex((c) => ['strike', 'guard'].includes(c.id)); if (i >= 0) S.deck.splice(i, 1); return 'Your deck feels lighter.'; } },
        { label: '🧪 Buy a tonic (◉ 35)', hint: 'Gain a random potion.', run: () => { if (S.gold < 35) return 'Not enough gold.'; S.gold -= 35; S.potions.push(rollPotion(S.rng)); return 'A warm vial changes hands.'; } },
        { label: 'Walk away', hint: 'Nothing happens.', run: () => 'The blue flame watches you go.' },
      ] },
    { icon: '🌋', title: 'CRACKED FLOOR', text: 'The ledge splits over a river of slag. A narrow bridge of cooled stone arcs across — or you could climb down and see what glitters below.',
      options: [
        { label: '⬇ Climb down', hint: 'Lose 10 HP. Gain a rare card.', run: () => { S.hp = Math.max(1, S.hp - 10); const [id] = rollCardRewards(S.rng, 1, 1); S.deck.push({ id, up: false }); return `Scorched, but you found a rare card!`; } },
        { label: '➡ Cross carefully', hint: 'Heal 8 HP in the cool updraft.', run: () => { S.hp = Math.min(S.maxHp, S.hp + 8); return 'The updraft soothes your burns. +8 HP.'; } },
      ] },
  ];
  return S.rng.pick(events);
}

function tryPlayCard(i) {
  const c = S.combat;
  if (!c || c.over) return;
  const inst = c.hand[i];
  if (!inst) return;
  const card = cardView(inst);
  if (card.unplayable) { toast('☾ That curse is unplayable.'); render(); return; }
  if (card.cost > c.energy) { toast('⚡ Not enough energy!'); render(); return; }
  if (needsTarget(card) && c.enemies.filter((e) => e.hp > 0).length > 1 && c.selected !== i) {
    c.selected = i; toast(`Choose a target for ${card.name} ▸`); render(); return;
  }
  if (playCard(S, i, -1)) { sfx.play(); setTimeout(() => sfx.hit(), 90); }
  render();
  if (S.combat.over) setTimeout(afterCombat, 900);
}
function doEndTurn() {
  if (S.screen !== 'combat' || S.combat.over) return;
  sfx.click();
  endTurn(S);
  if (S.hp < S.maxHp) sfx.hurt();
  render();
  if (S.combat.over) setTimeout(afterCombat, 900);
}

app.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-act],[data-card],[data-foe],[data-node],[data-reward],[data-buy],[data-event],[data-potion]');
  if (!t) return;
  startAmbient();
  if (t.dataset.card !== undefined) return tryPlayCard(+t.dataset.card);
  if (t.dataset.foe !== undefined) {
    const c = S.combat;
    if (c && c.selected >= 0) {
      if (playCard(S, c.selected, +t.dataset.foe)) { sfx.play(); setTimeout(() => sfx.hit(), 90); }
      render();
      if (S.combat.over) setTimeout(afterCombat, 900);
    }
    return;
  }
  if (t.dataset.node) {
    if (!S.reachable.includes(t.dataset.node)) return;
    sfx.click();
    return enterNode(findNode(S.map, t.dataset.node));
  }
  if (t.dataset.reward !== undefined) {
    S.deck.push({ id: S.reward.cards[+t.dataset.reward], up: false });
    sfx.gold(); S.screen = 'map'; return render();
  }
  if (t.dataset.buy !== undefined) {
    const id = S.shop.cards[+t.dataset.buy], price = cardPrice(id);
    if (S.gold >= price) { S.gold -= price; S.deck.push({ id, up: false }); S.shop.cards.splice(+t.dataset.buy, 1); sfx.gold(); }
    return render();
  }
  if (t.dataset.event !== undefined) {
    const msg = S.event.options[+t.dataset.event].run();
    S.screen = 'map'; toast(msg); return render();
  }
  if (t.dataset.potion !== undefined) {
    if (usePotion(S, +t.dataset.potion)) sfx.play();
    render();
    if (S.combat && S.combat.over) setTimeout(afterCombat, 900);
    return;
  }
  const act = t.dataset.act;
  if (act === 'start') { S.screen = 'map'; sfx.click(); }
  else if (act === 'howto') { S.showHowto = !S.showHowto; sfx.click(); }
  else if (act === 'restart') { S = newRun(Math.floor(Math.random() * 1e9)); S.screen = 'map'; }
  else if (act === 'endturn') return doEndTurn();
  else if (act === 'deck') S.deckOpen = true;
  else if (act === 'close-deck') S.deckOpen = false;
  else if (act === 'mute') { S.muted = !S.muted; setMuted(S.muted); }
  else if (act === 'skip-reward' || act === 'leave') { S.screen = 'map'; sfx.click(); }
  else if (act === 'shop-remove' && S.gold >= 75 && !S.shop.removed) {
    S.gold -= 75; S.shop.removed = true;
    const i = S.deck.findIndex((c) => ['strike', 'guard', 'dread', 'wound'].includes(c.id));
    if (i >= 0) S.deck.splice(i, 1);
    toast('✂ A card burns away in the market brazier.');
  } else if (act === 'shop-potion' && S.gold >= 50) {
    S.gold -= 50; S.potions.push(rollPotion(S.rng)); sfx.gold();
  } else if (act === 'rest-heal') {
    S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * 0.3)); S.screen = 'map'; toast('✚ Rested. The climb continues.');
  } else if (act === 'rest-upgrade') {
    const pool = S.deck.filter((c) => !c.up);
    if (pool.length) { const c = S.rng.pick(pool); c.up = true; toast(`⬆ Upgraded: ${cardView(c).name}`); }
    S.screen = 'map';
  }
  render();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { S.deckOpen = false; render(); return; }
  if (ev.key.toLowerCase() === 'd') { S.deckOpen = !S.deckOpen; render(); return; }
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { S.screen = 'map'; render(); return; }
  if (S.screen !== 'combat') return;
  if (ev.key.toLowerCase() === 'e') doEndTurn();
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});

// Screenshot setups (?shot=…): real game states, staged mid-run for the dossier.
function stageShot(name) {
  S = newRun(20261212);
  S.relics = ['emberCore', 'kindling', 'ashCharm'];
  S.potions = ['heal', 'bomb'];
  S.deck.push({ id: 'flare', up: true }, { id: 'detonate', up: false }, { id: 'rain', up: false },
    { id: 'twin', up: false }, { id: 'wall', up: false }, { id: 'might', up: false }, { id: 'expose', up: false });
  if (name === 'combat' || name === 'boss') {
    S.floor = name === 'boss' ? 15 : 7;
    S.nodeType = name === 'boss' ? 'boss' : 'battle';
    S.hp = name === 'boss' ? 54 : 61; S.gold = 187;
    startCombat(S, name === 'boss' ? ['spireHeart'] : ['sootCultist', 'ashHound']);
    const c = S.combat;
    c.turn = 3; c.energy = 3; c.block = 8; c.str = 2;
    c.enemies[0].burn = 6; c.enemies[0].vuln = 2;
    if (c.enemies[1]) { c.enemies[1].burn = 3; c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.62); }
    c.hand = [{ id: 'flare', up: true }, { id: 'detonate', up: false }, { id: 'guard', up: false },
      { id: 'twin', up: false }, { id: 'rain', up: false }];
    c.discard = [{ id: 'strike', up: false }, { id: 'kindle', up: false }, { id: 'cinder', up: false }, { id: 'guard', up: false }];
    S.banner = name === 'boss' ? 'THE SPIRE HEART' : 'TURN 3 — STACK THE BURN';
    S.screen = 'combat';
  } else if (name === 'map') {
    S.floor = 6; S.hp = 58; S.gold = 164;
    const cur = S.map.rows[5][1];
    S.map.rows.slice(0, 5).forEach((row) => row.forEach((n) => { n.done = true; }));
    cur.done = true; S.currentNodeId = cur.id; S.reachable = cur.next;
    S.screen = 'map';
  } else if (name === 'reward') {
    S.floor = 8; S.hp = 49; S.gold = 231;
    S.reward = { gold: 64, potion: 'bomb', relic: 'warDrum', cards: ['inferno', 'detonate', 'aegis'] };
    S.screen = 'reward';
  }
  render();
}
const shot = params.get('shot');
if (shot) stageShot(shot); else render();
window.__emberfall = { get state() { return S; }, stageShot };
