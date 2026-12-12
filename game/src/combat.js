// combat.js — turn engine: energy, hand, Burn/Vulnerable/Weak, enemy intents.
import { CARDS } from './cards.js';
import { spawnEnemy } from './enemies.js';

export function cardView(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  const v = { ...base, id: inst.id, up: true, name: base.name + '+' };
  if (v.dmg) v.dmg += 3;
  if (v.block) v.block += 3;
  if (v.burn) v.burn += 2;
  if (v.heal) v.heal += 4;
  v.text = base.text.replace(/<b>(\d+)<\/b>/g, (m, n) => `<b>${+n + 3}</b>`);
  return v;
}
export function needsTarget(card) {
  return !card.aoe && (card.dmg || card.burn || card.vuln || card.weak || card.detonate);
}
export function startCombat(S, enemyIds) {
  const enemies = enemyIds.map((id) => spawnEnemy(id, S.rng, S.floor));
  enemies.forEach((e) => { e.intent = e.pattern[e.step % e.pattern.length]; });
  S.combat = {
    enemies, hand: [], draw: S.rng.shuffle(S.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [], energy: 3, maxEnergy: 3, turn: 1,
    block: 0, str: S.relics.includes('warDrum') ? 1 : 0,
    retainBlock: false, selected: -1, over: false, won: false,
  };
  if (S.relics.includes('emberCore')) S.combat.energy += 1;
  drawCards(S, 5 + (S.relics.includes('swiftBoots') ? 1 : 0));
  S.banner = enemies.some((e) => e.boss) ? 'THE SPIRE HEART' : enemies.some((e) => e.elite) ? 'ELITE ENEMY' : 'YOUR TURN';
}
export function drawCards(S, n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = S.rng.shuffle(c.discard); c.discard = []; }
    if (!c.draw.length || c.hand.length >= 10) break;
    c.hand.push(c.draw.pop());
  }
}
function fx(S, where, idx, text, cls = '') { S.fx.push({ where, idx, text, cls }); }
export function damageEnemy(S, idx, raw) {
  const e = S.combat.enemies[idx];
  if (!e || e.hp <= 0) return;
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  fx(S, 'foe', idx, blocked && !dmg ? `🛡${blocked}` : `-${dmg}`, blocked && !dmg ? 'blockn' : '');
  S.hitFoe = idx;
  if (e.hp <= 0) { e.hp = 0; S.stats.kills++; }
}
export function damageHero(S, raw) {
  const c = S.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dmg = raw - blocked;
  S.hp -= dmg;
  fx(S, 'hero', 0, dmg ? `-${dmg}` : `🛡${blocked}`, dmg ? 'hurt' : 'blockn');
  S.hitHero = true;
}
function alive(S) { return S.combat.enemies.filter((e) => e.hp > 0); }
export function playCard(S, handIdx, targetIdx) {
  const c = S.combat, inst = c.hand[handIdx];
  if (!inst || c.over) return false;
  const card = cardView(inst);
  if (card.unplayable || card.cost > c.energy) return false;
  const targets = card.aoe || card.burnAll && !card.dmg && !card.burn
    ? c.enemies.map((e, i) => i).filter((i) => c.enemies[i].hp > 0)
    : [targetIdx >= 0 ? targetIdx : c.enemies.findIndex((e) => e.hp > 0)];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) targets.forEach((t) => damageEnemy(S, t, card.dmg + c.str));
  }
  if (card.detonate) targets.forEach((t) => { const e = c.enemies[t]; damageEnemy(S, t, e.burn * 3); e.burn = 0; });
  if (card.burn) targets.forEach((t) => { c.enemies[t].burn += card.burn; fx(S, 'foe', t, `🔥${c.enemies[t].burn}`, ''); });
  if (card.burnAll) c.enemies.forEach((e, i) => { if (e.hp > 0) { e.burn += card.burnAll; fx(S, 'foe', i, `🔥${e.burn}`, ''); } });
  if (card.vuln) targets.forEach((t) => { c.enemies[t].vuln += card.vuln; });
  if (card.weak) targets.forEach((t) => { c.enemies[t].weak += card.weak; });
  if (card.block) { c.block += card.block; fx(S, 'hero', 0, `🛡${c.block}`, 'blockn'); }
  if (card.blockPerBurn) {
    const total = alive(S).reduce((s, e) => s + e.burn, 0);
    c.block += total * card.blockPerBurn; fx(S, 'hero', 0, `🛡${c.block}`, 'blockn');
  }
  if (card.str) c.str += card.str;
  if (card.retainBlock) c.retainBlock = true;
  if (card.heal) { S.hp = Math.min(S.maxHp, S.hp + card.heal); fx(S, 'hero', 0, `+${card.heal}`, 'heal'); }
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(S, card.draw);
  (card.exhaust ? c.exhaust : c.discard).push(inst);
  S.stats.cardsPlayed++;
  checkEnd(S);
  return true;
}
export function usePotion(S, idx) {
  const c = S.combat, id = S.potions[idx];
  if (!id || !c || c.over) return false;
  S.potions.splice(idx, 1);
  if (id === 'heal') { S.hp = Math.min(S.maxHp, S.hp + 14); fx(S, 'hero', 0, '+14', 'heal'); }
  if (id === 'energy') c.energy += 2;
  if (id === 'block') { c.block += 12; fx(S, 'hero', 0, `🛡${c.block}`, 'blockn'); }
  if (id === 'bomb') c.enemies.forEach((e, i) => { if (e.hp > 0) damageEnemy(S, i, 12); });
  checkEnd(S);
  return true;
}
function checkEnd(S) {
  const c = S.combat;
  if (S.hp <= 0) { S.hp = 0; c.over = true; c.won = false; }
  else if (!alive(S).length) { c.over = true; c.won = true; }
}
export function endTurn(S) {
  const c = S.combat;
  if (c.over) return;
  c.discard.push(...c.hand); c.hand = []; c.selected = -1;
  // Burn ticks before enemies act — plans pay off.
  c.enemies.forEach((e, i) => {
    if (e.hp > 0 && e.burn > 0) {
      const tick = e.burn + (S.relics.includes('kindling') ? 1 : 0);
      e.hp -= tick; fx(S, 'foe', i, `🔥-${tick}`, '');
      e.burn = Math.max(0, e.burn - 1);
      if (e.hp <= 0) { e.hp = 0; S.stats.kills++; }
    }
  });
  checkEnd(S);
  if (c.over) return;
  for (const e of c.enemies) {
    if (e.hp <= 0 || S.hp <= 0) continue;
    const it = e.intent;
    if (it.kind === 'attack') {
      const dmg = Math.floor(Math.max(0, it.dmg + e.str) * (e.weak > 0 ? 0.75 : 1));
      for (let h = 0; h < (it.hits || 1); h++) damageHero(S, dmg);
    } else if (it.kind === 'defend') e.block += it.block;
    else if (it.kind === 'buff') e.str += it.str;
    else if (it.kind === 'debuff') {
      if (it.curse) { c.discard.push({ id: it.curse, up: false }); S.toast = `${e.name} shuffles a ${it.curse === 'dread' ? 'Dread' : 'Wound'} into your discard!`; }
      if (it.weak) c.str -= it.weak;
    }
    e.step++; e.intent = e.pattern[e.step % e.pattern.length];
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
  }
  checkEnd(S);
  if (c.over) return;
  c.turn++;
  c.energy = c.maxEnergy;
  if (!c.retainBlock) c.block = 0;
  if (S.relics.includes('ashCharm')) c.block += 4;
  drawCards(S, 5);
  S.banner = `TURN ${c.turn}`;
}
