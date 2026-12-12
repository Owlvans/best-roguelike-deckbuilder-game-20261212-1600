// enemies.js — drawn-in-code creatures with readable intent patterns.
// Intent kinds: attack (dmg x hits), defend (block), buff (strength), debuff (adds curse / weakens).
export const ENEMIES = {
  cinderImp:  { name: 'Cinder Imp', hp: 28, kind: 'imp', color: '#ff8a5c', pattern: [
    { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'buff', str: 2 }] },
  ashHound:   { name: 'Ash Hound', hp: 34, kind: 'hound', color: '#c9b896', pattern: [
    { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 12 }] },
  sootCultist:{ name: 'Soot Cultist', hp: 40, kind: 'cultist', color: '#b388ff', pattern: [
    { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 8 }, { kind: 'debuff', curse: 'dread' }, { kind: 'attack', dmg: 11 }] },
  basaltGolem:{ name: 'Basalt Golem', hp: 62, kind: 'golem', color: '#9ad1ff', pattern: [
    { kind: 'defend', block: 12 }, { kind: 'attack', dmg: 13 }, { kind: 'attack', dmg: 8, hits: 2 }] },
  emberWraith:{ name: 'Ember Wraith', hp: 38, kind: 'wraith', color: '#4fd1c5', pattern: [
    { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  slagBrute:  { name: 'Slag Brute', hp: 72, kind: 'brute', color: '#e5484d', pattern: [
    { kind: 'attack', dmg: 15 }, { kind: 'defend', block: 10 }, { kind: 'attack', dmg: 9, hits: 2 }] },
  kilnKnight: { name: 'Kiln Knight', hp: 84, kind: 'knight', color: '#ffd166', elite: true, pattern: [
    { kind: 'defend', block: 14 }, { kind: 'attack', dmg: 14 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 8, hits: 3 }] },
  pyreMother: { name: 'Pyre Mother', hp: 96, kind: 'mother', color: '#ff7a26', elite: true, pattern: [
    { kind: 'debuff', curse: 'wound' }, { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'defend', block: 16 }] },
  spireHeart: { name: 'THE SPIRE HEART', hp: 168, kind: 'heart', color: '#ff5252', boss: true, pattern: [
    { kind: 'attack', dmg: 16 }, { kind: 'debuff', curse: 'dread', weak: 1 }, { kind: 'attack', dmg: 9, hits: 3 },
    { kind: 'buff', str: 3 }, { kind: 'defend', block: 20 }, { kind: 'attack', dmg: 22 }] },
};
const EARLY = [['cinderImp'], ['ashHound'], ['cinderImp', 'cinderImp'], ['sootCultist'], ['ashHound', 'cinderImp']];
const MID = [['basaltGolem'], ['emberWraith', 'cinderImp'], ['sootCultist', 'ashHound'], ['slagBrute'], ['emberWraith', 'emberWraith']];
const LATE = [['slagBrute', 'emberWraith'], ['basaltGolem', 'sootCultist'], ['slagBrute', 'ashHound'], ['emberWraith', 'sootCultist', 'cinderImp']];
export function encounterFor(rng, floor, nodeType) {
  if (nodeType === 'boss') return ['spireHeart'];
  if (nodeType === 'elite') return [rng.pick(['kilnKnight', 'pyreMother'])];
  const table = floor <= 4 ? EARLY : floor <= 9 ? MID : LATE;
  return rng.pick(table);
}
export function spawnEnemy(id, rng, floor) {
  const base = ENEMIES[id];
  const scale = base.boss ? 1 : 1 + Math.max(0, floor - 1) * (base.elite ? 0.02 : 0.045);
  const hp = Math.round(base.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    id, name: base.name, kind: base.kind, color: base.color, elite: !!base.elite, boss: !!base.boss,
    hp, maxHp: hp, block: 0, burn: 0, vuln: 0, weak: 0, str: 0,
    pattern: base.pattern, step: rng.int(0, base.pattern.length - 1), intent: null,
  };
}
export function intentLabel(intent, enemy) {
  if (!intent) return '';
  if (intent.kind === 'attack') {
    const dmg = Math.max(0, intent.dmg + enemy.str) * (enemy.weak > 0 ? 0.75 : 1);
    return { icon: '⚔', main: `${Math.floor(dmg)}${intent.hits ? '×' + intent.hits : ''}`, sub: 'attack', cls: '' };
  }
  if (intent.kind === 'defend') return { icon: '🛡', main: `${intent.block}`, sub: 'defend', cls: 'def' };
  if (intent.kind === 'buff') return { icon: '⬆', main: `+${intent.str} STR`, sub: 'buff', cls: 'buff' };
  return { icon: '☠', main: intent.curse ? 'CURSE' : `WEAK ${intent.weak || ''}`, sub: 'debuff', cls: 'debuff' };
}
// Inline SVG creatures — original silhouettes drawn in code, tinted per enemy.
export function creatureSvg(kind, color, size = 150) {
  const eye = '<circle cx="42" cy="46" r="5" fill="#fff3dd"/><circle cx="58" cy="46" r="5" fill="#fff3dd"/><circle cx="42" cy="46" r="2.4" fill="#1a0f05"/><circle cx="58" cy="46" r="2.4" fill="#1a0f05"/>';
  const bodies = {
    imp: `<path d="M50 12 L34 34 Q14 44 20 72 Q24 94 50 96 Q76 94 80 72 Q86 44 66 34 Z" fill="${color}"/><path d="M30 26 L16 6 L38 18 Z M70 26 L84 6 L62 18 Z" fill="#7a2d08"/>${eye}<path d="M38 68 Q50 78 62 68" stroke="#1a0f05" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    hound: `<ellipse cx="50" cy="66" rx="34" ry="24" fill="${color}"/><circle cx="76" cy="42" r="19" fill="${color}"/><path d="M64 28 L58 8 L76 22 Z M86 26 L92 6 L96 26 Z" fill="#5c4a33"/><circle cx="82" cy="40" r="4" fill="#1a0f05"/><path d="M88 54 L98 58 L88 63 Z" fill="#fff3dd"/><path d="M20 58 Q4 44 10 30" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="34" y="82" width="9" height="16" fill="#5c4a33"/><rect x="60" y="82" width="9" height="16" fill="#5c4a33"/>`,
    cultist: `<path d="M50 6 Q78 26 76 62 L84 98 L16 98 L24 62 Q22 26 50 6Z" fill="#3a2a4d"/><path d="M50 16 Q66 30 64 52 Q50 64 36 52 Q34 30 50 16Z" fill="#171021"/><circle cx="43" cy="42" r="4" fill="${color}"/><circle cx="57" cy="42" r="4" fill="${color}"/><path d="M50 62 L50 92" stroke="${color}" stroke-width="4"/><circle cx="50" cy="72" r="6" fill="none" stroke="${color}" stroke-width="3"/>`,
    golem: `<rect x="24" y="30" width="52" height="58" rx="10" fill="#4a4238"/><rect x="34" y="8" width="32" height="28" rx="7" fill="#5c5245"/><rect x="6" y="36" width="18" height="48" rx="8" fill="#4a4238"/><rect x="76" y="36" width="18" height="48" rx="8" fill="#4a4238"/><circle cx="43" cy="22" r="4" fill="${color}"/><circle cx="57" cy="22" r="4" fill="${color}"/><path d="M30 52 L46 62 L38 78 M70 48 L58 66" stroke="#ff7a26" stroke-width="3.5" fill="none"/>`,
    wraith: `<path d="M50 8 Q80 22 78 56 Q84 84 68 74 Q60 92 50 76 Q40 92 32 74 Q16 84 22 56 Q20 22 50 8Z" fill="${color}" opacity="0.88"/><circle cx="41" cy="42" r="5.5" fill="#0c2422"/><circle cx="59" cy="42" r="5.5" fill="#0c2422"/><ellipse cx="50" cy="60" rx="6" ry="9" fill="#0c2422"/>`,
    brute: `<ellipse cx="50" cy="60" rx="36" ry="36" fill="${color}"/><circle cx="50" cy="28" r="19" fill="#8c2b2e"/>${eye.replaceAll('cy="46"', 'cy="27"')}<path d="M36 40 Q50 48 64 40 L60 48 L54 42 L48 49 L42 42 Z" fill="#fff3dd"/><circle cx="18" cy="66" r="13" fill="#8c2b2e"/><circle cx="82" cy="66" r="13" fill="#8c2b2e"/>`,
    knight: `<path d="M28 98 L34 48 Q50 38 66 48 L72 98 Z" fill="#5c4a1e"/><path d="M50 4 L66 22 L62 46 L38 46 L34 22 Z" fill="#8a6f2d"/><rect x="40" y="28" width="20" height="5" fill="#1a0f05"/><path d="M50 4 Q66 -4 76 8 Q62 10 54 16Z" fill="#e5484d"/><path d="M74 44 L92 20 L96 24 L82 56Z" fill="#d9d9d9"/><circle cx="50" cy="66" r="10" fill="none" stroke="${color}" stroke-width="4"/>`,
    mother: `<path d="M50 10 Q84 30 82 68 Q80 96 50 98 Q20 96 18 68 Q16 30 50 10Z" fill="#6e2b0e"/><path d="M50 22 Q68 38 66 60 Q50 74 34 60 Q32 38 50 22Z" fill="#2a1408"/><circle cx="43" cy="46" r="4.5" fill="${color}"/><circle cx="57" cy="46" r="4.5" fill="${color}"/><path d="M30 84 Q50 72 70 84" stroke="${color}" stroke-width="4" fill="none"/><circle cx="26" cy="30" r="7" fill="#ff7a26"/><circle cx="74" cy="30" r="7" fill="#ff7a26"/><circle cx="50" cy="12" r="8" fill="#ffb347"/>`,
    heart: `<path d="M50 92 Q8 62 14 34 Q20 10 42 16 Q50 18 50 30 Q50 18 58 16 Q80 10 86 34 Q92 62 50 92Z" fill="#8c1d22"/><path d="M50 84 Q22 60 26 38 Q30 22 44 27 Q50 30 50 40 Q50 30 56 27 Q70 22 74 38 Q78 60 50 84Z" fill="#c22e35"/><circle cx="50" cy="48" r="11" fill="#ffd166"/><circle cx="50" cy="48" r="5" fill="#1a0f05"/><path d="M18 30 Q6 14 16 4 M82 30 Q94 14 84 4" stroke="#ff7a26" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${bodies[kind] || bodies.imp}</svg>`;
}
export function heroSvg(size = 170) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 4 Q76 20 74 52 L82 98 L18 98 L26 52 Q24 20 50 4Z" fill="#2e3a4a"/>
    <path d="M50 14 Q64 26 62 46 Q50 56 38 46 Q36 26 50 14Z" fill="#141c26"/>
    <circle cx="44" cy="38" r="3.6" fill="#ffb347"/><circle cx="56" cy="38" r="3.6" fill="#ffb347"/>
    <path d="M50 58 L50 94" stroke="#ff7a26" stroke-width="4"/>
    <path d="M72 52 L94 26 L98 30 L80 62Z" fill="#e8e2d2"/>
    <path d="M28 56 Q12 66 16 84 L30 78Z" fill="#8a4a1e"/>
    <circle cx="50" cy="70" r="6" fill="none" stroke="#ffd166" stroke-width="3"/></svg>`;
}
