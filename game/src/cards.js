// cards.js — the Emberfall card pool: strikes, guards, Burn synergy, powers, curses.
// Effect fields read by combat.js: dmg, hits, block, burn, draw, energy, vuln, weak,
// str, aoe, heal, exhaust, retainBlock, burnAll, detonate, blockPerBurn.
export const CARDS = {
  strike:      { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'common', icon: '⚔', dmg: 6, text: 'Deal <b>6</b> damage.' },
  guard:       { name: 'Ash Guard', cost: 1, type: 'Skill', rarity: 'common', icon: '🛡', block: 5, text: 'Gain <b>5 Block</b>.' },
  kindle:      { name: 'Kindle', cost: 1, type: 'Attack', rarity: 'common', icon: '🔥', dmg: 4, burn: 3, text: 'Deal <b>4</b>. Apply <b>3 Burn</b>.' },
  cinder:      { name: 'Cinder Toss', cost: 0, type: 'Attack', rarity: 'common', icon: '✦', dmg: 3, burn: 1, text: 'Deal <b>3</b>. Apply <b>1 Burn</b>.' },
  brace:       { name: 'Brace', cost: 1, type: 'Skill', rarity: 'common', icon: '⛨', block: 8, text: 'Gain <b>8 Block</b>.' },
  sweep:       { name: 'Coal Sweep', cost: 1, type: 'Attack', rarity: 'common', icon: '≋', dmg: 4, aoe: true, text: 'Deal <b>4</b> to <b>ALL</b> enemies.' },
  poke:        { name: 'Spark Jab', cost: 0, type: 'Attack', rarity: 'common', icon: '⚡', dmg: 4, text: 'Deal <b>4</b> damage.' },
  read:        { name: 'Read the Ashes', cost: 1, type: 'Skill', rarity: 'common', icon: '☰', draw: 2, text: 'Draw <b>2</b> cards.' },
  shove:       { name: 'Shove', cost: 1, type: 'Attack', rarity: 'common', icon: '✋', dmg: 5, weak: 1, text: 'Deal <b>5</b>. Apply <b>1 Weak</b>.' },
  expose:      { name: 'Expose', cost: 1, type: 'Skill', rarity: 'common', icon: '◎', vuln: 2, text: 'Apply <b>2 Vulnerable</b>.' },
  flare:       { name: 'Flare Up', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '☀', dmg: 10, burn: 4, text: 'Deal <b>10</b>. Apply <b>4 Burn</b>.' },
  twin:        { name: 'Twin Brands', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '✕', dmg: 4, hits: 2, burn: 1, text: 'Deal <b>4</b> twice. Apply <b>1 Burn</b>.' },
  detonate:    { name: 'Detonate', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '💥', detonate: true, text: 'Deal damage equal to <b>3×</b> target\'s <b>Burn</b>. Remove its Burn.' },
  wall:        { name: 'Basalt Wall', cost: 2, type: 'Skill', rarity: 'uncommon', icon: '▦', block: 14, text: 'Gain <b>14 Block</b>.' },
  stoke:       { name: 'Stoke', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '♨', energy: 1, exhaust: true, text: 'Gain <b>1 Energy</b>. <b>Exhaust</b>.' },
  surge:       { name: 'Second Wind', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '➤', draw: 2, energy: 1, exhaust: true, text: 'Draw <b>2</b>, gain <b>1 Energy</b>. <b>Exhaust</b>.' },
  rain:        { name: 'Ember Rain', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '☂', dmg: 5, aoe: true, burnAll: 2, text: 'Deal <b>5</b> to ALL. Apply <b>2 Burn</b> to ALL.' },
  siphon:      { name: 'Heat Siphon', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '♻', blockPerBurn: 2, text: 'Gain <b>2 Block</b> per <b>Burn</b> on ALL enemies.' },
  might:       { name: 'Forge Might', cost: 1, type: 'Power', rarity: 'uncommon', icon: '⬆', str: 2, exhaust: true, text: 'Gain <b>2 Strength</b>. <b>Exhaust</b>.' },
  veil:        { name: 'Smoke Veil', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '☁', block: 6, draw: 1, text: 'Gain <b>6 Block</b>. Draw <b>1</b>.' },
  mend:        { name: 'Mend', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '✚', heal: 6, exhaust: true, text: 'Heal <b>6 HP</b>. <b>Exhaust</b>.' },
  hexmark:     { name: 'Hexmark', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '☠', vuln: 1, weak: 1, draw: 1, text: '<b>1 Vulnerable</b>, <b>1 Weak</b>. Draw <b>1</b>.' },
  execution:   { name: 'Execution', cost: 2, type: 'Attack', rarity: 'rare', icon: '♛', dmg: 18, text: 'Deal <b>18</b> damage.' },
  inferno:     { name: 'Inferno Heart', cost: 2, type: 'Power', rarity: 'rare', icon: '♥', burnAll: 5, str: 1, exhaust: true, text: 'Apply <b>5 Burn</b> to ALL. Gain <b>1 Strength</b>. <b>Exhaust</b>.' },
  avalanche:   { name: 'Ash Avalanche', cost: 3, type: 'Attack', rarity: 'rare', icon: '▼', dmg: 12, aoe: true, vuln: 1, text: 'Deal <b>12</b> to ALL. Apply <b>1 Vulnerable</b>.' },
  aegis:       { name: 'Ember Aegis', cost: 2, type: 'Power', rarity: 'rare', icon: '♜', block: 10, retainBlock: true, exhaust: true, text: 'Gain <b>10 Block</b>. Your Block <b>does not expire</b>. <b>Exhaust</b>.' },
  phoenix:     { name: 'Phoenix Rising', cost: 2, type: 'Skill', rarity: 'rare', icon: '🕊', heal: 12, draw: 2, exhaust: true, text: 'Heal <b>12</b>. Draw <b>2</b>. <b>Exhaust</b>.' },
  barrage:     { name: 'Cinder Barrage', cost: 2, type: 'Attack', rarity: 'rare', icon: '⁂', dmg: 3, hits: 4, text: 'Deal <b>3</b> damage <b>4 times</b>.' },
  doom:        { name: 'Doom Bell', cost: 1, type: 'Skill', rarity: 'rare', icon: '🔔', burn: 8, exhaust: true, text: 'Apply <b>8 Burn</b>. <b>Exhaust</b>.' },
  dread:       { name: 'Dread', cost: 0, type: 'Curse', rarity: 'curse', icon: '☾', unplayable: true, text: '<b>Unplayable.</b> Clogs your hand.' },
  wound:       { name: 'Wound', cost: 0, type: 'Curse', rarity: 'curse', icon: '✖', unplayable: true, text: '<b>Unplayable.</b> Clogs your hand.' },
};
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindle', 'cinder'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => !['dread', 'wound'].includes(id) && !STARTER_DECK.includes(id));
export function rollCardRewards(rng, count = 3, rareBoost = 0) {
  const out = [];
  while (out.length < count) {
    const roll = rng.next();
    const rarity = roll < 0.10 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(rng.pick(pool));
  }
  return out;
}
export function cardPrice(id) {
  return { common: 45, uncommon: 75, rare: 150, curse: 0 }[CARDS[id].rarity];
}
