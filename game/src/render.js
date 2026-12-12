// render.js — every screen as DOM: combat, map, reward, shop, rest, event, deck.
import { CARDS, cardPrice } from './cards.js';
import { creatureSvg, heroSvg, intentLabel } from './enemies.js';
import { NODE_META, nodePos, allNodes, findNode } from './map-gen.js';
import { RELICS, POTIONS } from './relics.js';
import { cardView } from './combat.js';

export function topbar(S) {
  const relics = S.relics.map((id) => `<div class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].icon}</div>`).join('');
  return `<div class="topbar">
    <span class="brand">🔥 EMBERFALL SPIRE</span>
    <span class="pill">❤ <b>${S.hp}/${S.maxHp}</b></span>
    <span class="pill">◉ <b>${S.gold}</b> gold</span>
    <span class="pill">Floor <b>${S.floor}</b>/15</span>
    <span class="pill">🂠 Deck <b>${S.deck.length}</b></span>
    <div class="relicrow">${relics}</div>
    <button class="iconbtn" data-act="deck">Deck (D)</button>
    <button class="iconbtn" data-act="mute">${S.muted ? '🔇' : '🔊'}</button>
  </div>`;
}
export function cardHtml(inst, attrs = '', extraCls = '', keyHint = '') {
  const c = cardView(inst);
  return `<div class="card r-${c.rarity} ${extraCls}" ${attrs} title="${c.name}">
    <div class="cost">${c.unplayable ? '✖' : c.cost}</div>
    <div class="cname">${c.name}</div>
    <div class="art">${c.icon}</div>
    <div class="ctype">${c.type} · ${c.rarity}</div>
    <div class="ctext">${c.text}</div>
    ${keyHint ? `<div class="keyhint">[${keyHint}]</div>` : ''}
  </div>`;
}
function statusChips(e, isHero, S) {
  const chips = [];
  const block = isHero ? S.combat.block : e.block;
  if (block > 0) chips.push(`<span class="chip block">🛡 Block ${block}</span>`);
  if (!isHero && e.burn > 0) chips.push(`<span class="chip burn">🔥 Burn ${e.burn}</span>`);
  if (!isHero && e.vuln > 0) chips.push(`<span class="chip vuln">◎ Vulnerable ${e.vuln}</span>`);
  if (!isHero && e.weak > 0) chips.push(`<span class="chip weak">Weak ${e.weak}</span>`);
  const str = isHero ? S.combat.str : e.str;
  if (str) chips.push(`<span class="chip str">⬆ Strength ${str > 0 ? '+' : ''}${str}</span>`);
  return `<div class="statusrow">${chips.join('')}</div>`;
}
export function combatScreen(S) {
  const c = S.combat;
  const foeLeft = [58, 76, 40];
  const foes = c.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const it = intentLabel(e.intent, e);
    const size = e.boss ? 230 : e.elite ? 185 : 158;
    return `<div class="foe targetable ${S.hitFoe === i ? 'hit' : ''}" data-foe="${i}" style="left:${foeLeft[i]}%">
      <div class="intent ${it.cls}">${it.icon} ${it.main} <small>${it.sub}</small></div>
      <div>${creatureSvg(e.kind, e.color, size)}</div><div class="shadow"></div>
      <div class="nameplate">${e.name}</div>
      <div class="hpbar"><i style="width:${(e.hp / e.maxHp) * 100}%"></i><span>${e.hp} / ${e.maxHp}</span></div>
      ${statusChips(e, false, S)}
    </div>`;
  }).join('');
  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((inst, i) => {
    const card = cardView(inst);
    const rot = (i - mid) * 4.2, lift = Math.abs(i - mid) * 7;
    const cls = `${card.unplayable || card.cost > c.energy ? 'unplayable' : ''} ${c.selected === i ? 'selected' : ''}`;
    return cardHtml(inst, `data-card="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}"`, cls, i + 1);
  }).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<div class="orb ${i < c.energy ? '' : 'spent'}"></div>`).join('');
  const potions = S.potions.map((id, i) =>
    `<button class="potion" data-potion="${i}" title="${POTIONS[id].name}: ${POTIONS[id].text}">${POTIONS[id].icon}</button>`).join('');
  return `<div class="screen">
    <div class="arena"><div class="floorline"></div>
      ${S.banner ? `<div class="banner">${S.banner}</div>` : ''}
      <div class="hero ${S.hitHero ? 'hit' : ''}">${heroSvg(185)}<div class="shadow"></div>
        <div class="nameplate">THE EMBER KNIGHT</div>
        <div class="hpbar hero-hp"><i style="width:${(S.hp / S.maxHp) * 100}%"></i><span>${S.hp} / ${S.maxHp}</span></div>
        ${statusChips(null, true, S)}
      </div>
      ${foes}
    </div>
    <div class="handzone">
      <div class="energybox"><div class="orbs">${orbs}</div><div class="elabel">⚡ ${c.energy}/${c.maxEnergy} ENERGY</div></div>
      <div class="potions">${potions}</div>
      <div class="pile draw"><div class="stack">🂠</div><div class="plabel">DRAW <b>${c.draw.length}</b></div></div>
      <div class="hand">${hand}</div>
      <button class="endturn" data-act="endturn">END TURN ▸</button>
      <div class="pile discard"><div class="stack">♻</div><div class="plabel">DISCARD <b>${c.discard.length}</b></div></div>
    </div>
    ${S.toast ? `<div class="toast">${S.toast}</div>` : ''}
  </div>`;
}
export function mapScreen(S) {
  const map = S.map;
  const nodes = allNodes(map);
  const lines = nodes.flatMap((n) => n.next.map((id) => {
    const t = findNode(map, id), a = nodePos(n, map.floors), b = nodePos(t, map.floors);
    const hot = S.reachable.includes(id) && (n.id === S.currentNodeId || !S.currentNodeId);
    return `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${hot ? '#ff7a26' : '#8a6f4d88'}" stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="7 6"/>`;
  })).join('');
  const dots = nodes.map((n) => {
    const p = nodePos(n, map.floors), meta = NODE_META[n.type];
    const cls = n.id === S.currentNodeId ? 'current' : S.reachable.includes(n.id) ? 'reachable' : n.done ? 'done' : '';
    const showLabel = cls === 'reachable' || cls === 'current' || n.type === 'boss';
    return `<button class="mapnode ${n.type === 'boss' ? 'boss' : ''} ${cls}" data-node="${n.id}"
      style="left:${p.x}%;top:${p.y}%" title="${meta.label} — floor ${n.floor + 1}">${meta.icon}${showLabel ? `<small>${meta.label}</small>` : ''}</button>`;
  }).join('');
  return `<div class="screen"><div class="mapwrap"><div class="mapbox">
    <h2>🗺 THE SPIRE — CHOOSE YOUR ROAD</h2>
    <div class="sub">Glowing rooms are reachable. The Heart waits at the top — beat it to end the run.</div>
    <div class="maplegend">⚔ Battle &nbsp; 💀 Elite &nbsp; 🔥 Rest &nbsp; ◈ Shop &nbsp; ? Event &nbsp; ✦ Treasure &nbsp; ♛ Boss</div>
    <svg style="position:absolute;inset:116px 0 0 0;width:100%;height:calc(100% - 116px)">${lines}</svg>
    <div style="position:absolute;inset:116px 0 0 0">${dots}</div>
  </div></div></div>`;
}
export function rewardScreen(S) {
  const r = S.reward;
  const cards = r.cards.map((id, i) => `<div>${cardHtml({ id, up: false }, `data-reward="${i}"`)}<div class="price">${CARDS[id].rarity.toUpperCase()}</div></div>`).join('');
  return `<div class="screen"><div class="panelwrap"><div class="panel">
    <h2>⚔ VICTORY!</h2>
    <div class="sub">+${r.gold} gold${r.potion ? ` · found a ${POTIONS[r.potion].name}` : ''}${r.relic ? ` · relic: ${RELICS[r.relic].icon} ${RELICS[r.relic].name}` : ''} — choose 1 card for your deck:</div>
    <div class="choices">${cards}</div>
    <div style="margin-top:24px"><button class="ghostbtn" data-act="skip-reward">Skip card ▸</button></div>
  </div></div></div>`;
}
export function shopScreen(S) {
  const items = S.shop.cards.map((id, i) => {
    const price = cardPrice(id), afford = S.gold >= price;
    return `<div>${cardHtml({ id, up: false }, afford ? `data-buy="${i}"` : '', afford ? '' : 'unplayable')}<div class="price">◉ ${price} gold</div></div>`;
  }).join('');
  return `<div class="screen"><div class="panelwrap"><div class="panel">
    <h2>◈ THE CINDER MARKET</h2>
    <div class="sub">You have ◉ ${S.gold} gold. Click a card to buy it.</div>
    <div class="choices">${items}</div>
    <div style="margin-top:22px">
      <button class="ghostbtn" data-act="shop-remove" ${S.gold >= 75 && !S.shop.removed ? '' : 'disabled style="opacity:.4"'}>Remove a card — ◉ 75</button>
      <button class="ghostbtn" data-act="shop-potion" ${S.gold >= 50 ? '' : 'disabled style="opacity:.4"'}>Random potion — ◉ 50</button>
      <button class="bigbtn" data-act="leave" style="font-size:19px;padding:11px 34px">Leave ▸</button>
    </div>
  </div></div></div>`;
}
export function restScreen(S) {
  return `<div class="screen"><div class="panelwrap"><div class="panel">
    <h2>🔥 REST SITE</h2><div class="sub">A quiet ledge, embers low. HP ${S.hp}/${S.maxHp}.</div>
    <button class="choicebtn" data-act="rest-heal">✚ Rest<small>Heal ${Math.round(S.maxHp * 0.3)} HP (30% of max).</small></button>
    <button class="choicebtn" data-act="rest-upgrade">⬆ Smith<small>Upgrade a random card in your deck (+3 damage / block).</small></button>
  </div></div></div>`;
}
export function eventScreen(S) {
  const ev = S.event;
  const opts = ev.options.map((o, i) => `<button class="choicebtn" data-event="${i}">${o.label}<small>${o.hint}</small></button>`).join('');
  return `<div class="screen"><div class="panelwrap"><div class="panel">
    <h2>${ev.icon} ${ev.title}</h2><div class="sub" style="max-width:640px">${ev.text}</div>${opts}
  </div></div></div>`;
}
export function deckOverlay(S) {
  const cards = S.deck.map((inst) => cardHtml(inst)).join('');
  return `<div class="overlay"><div class="panel" style="max-width:1180px">
    <h2>🂠 YOUR DECK (${S.deck.length})</h2>
    <div class="sub">Relics: ${S.relics.map((id) => `${RELICS[id].icon} ${RELICS[id].name}`).join(' · ') || 'none yet'}</div>
    <div class="deckgrid">${cards}</div>
    <button class="bigbtn" data-act="close-deck" style="font-size:18px;padding:10px 36px;margin-top:14px">Close (Esc)</button>
  </div></div>`;
}
export function titleScreen(S) {
  return `<div class="screen"><div class="titlewrap"><div>
    <div style="font-size:64px">🔥</div>
    <h1 class="game-title">EMBERFALL<br><span>SPIRE</span></h1>
    <div class="tagline">A roguelike deckbuilder — climb 15 floors, stack Burn, read every intent, kill the Heart.</div>
    <button class="bigbtn" data-act="start">▶ BEGIN THE CLIMB</button>
    <button class="ghostbtn" data-act="howto">How to play</button>
    ${S.showHowto ? `<div class="howto">
      <b>Combat:</b> you have ⚡3 Energy and draw 5 cards each turn. Click a card to play it (attack cards then click an enemy, or they hit the first foe). Keys <b>1–9</b> play cards, <b>E</b> ends the turn.<br>
      <b>Intents:</b> the bubble over each enemy shows exactly what it does next — ⚔ attack, 🛡 defend, ⬆ buff, ☠ debuff. Block absorbs damage, then expires.<br>
      <b>Burn 🔥</b> ticks at end of turn, then fades by 1. Stack it, then <b>Detonate</b> for 3×. <b>Vulnerable</b> = +50% damage taken. <b>Weak</b> = −25% damage dealt.<br>
      <b>The run:</b> pick a road up the branching map — battles, elites 💀, rest 🔥, shops ◈, events ?. Win cards, relics and potions; your deck is your build. Beat <b>THE SPIRE HEART</b> on floor 15 to win. Death ends the run.
    </div>` : ''}
  </div></div></div>`;
}
export function endScreen(S, won) {
  const st = S.stats;
  return `<div class="screen"><div class="panelwrap"><div class="panel">
    <div style="font-size:72px">${won ? '♛' : '☠'}</div>
    <h2>${won ? 'THE HEART IS COLD — YOU WIN!' : 'THE SPIRE CLAIMS YOU'}</h2>
    <div class="sub">${won ? 'Emberfall Spire stands silent. The climb is yours.' : `You fell on floor ${S.floor}. The embers remember.`}</div>
    <div class="statsline">Floors climbed <b>${S.floor}/15</b> · Enemies slain <b>${st.kills}</b> · Cards played <b>${st.cardsPlayed}</b><br>
    Deck size <b>${S.deck.length}</b> · Relics <b>${S.relics.length}</b> · Gold <b>◉ ${S.gold}</b> · Seed <b>${S.seed}</b></div>
    <div style="margin-top:26px"><button class="bigbtn" data-act="restart">↻ NEW RUN</button></div>
  </div></div></div>`;
}
