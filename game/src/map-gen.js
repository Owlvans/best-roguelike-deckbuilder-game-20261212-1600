// map-gen.js — branching spire map: 14 floors of choices, boss at the top ends the run.
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' },
  shop: { icon: '◈', label: 'Shop' },
  event: { icon: '?', label: 'Event' },
  treasure: { icon: '✦', label: 'Treasure' },
  boss: { icon: '♛', label: 'THE SPIRE HEART' },
};
export function generateMap(rng, floors = 14) {
  const rows = [];
  for (let f = 0; f < floors; f++) {
    const count = f === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      const roll = rng.next();
      if (f === 6) type = i === 1 ? 'treasure' : rng.pick(['battle', 'event', 'shop']);
      else if (f === floors - 1) type = i === 1 ? 'rest' : rng.pick(['battle', 'elite']);
      else if (f >= 2 && roll < 0.16) type = 'elite';
      else if (roll < 0.30) type = 'event';
      else if (roll < 0.42) type = 'shop';
      else if (roll < 0.54 && f >= 3) type = 'rest';
      row.push({ id: `${f}-${i}`, floor: f, col: i, cols: count, type, next: [], done: false });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', floor: floors, col: 0, cols: 1, type: 'boss', next: [], done: false };
  for (let f = 0; f < floors; f++) {
    const cur = rows[f], nxt = f + 1 < floors ? rows[f + 1] : [boss];
    cur.forEach((node, i) => {
      const frac = cur.length === 1 ? 0.5 : i / (cur.length - 1);
      const sorted = [...nxt].sort((a, b) => Math.abs(colFrac(a) - frac) - Math.abs(colFrac(b) - frac));
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    });
    // every next-row node reachable from somewhere
    nxt.forEach((target) => {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(colFrac(a) - colFrac(target)) - Math.abs(colFrac(b) - colFrac(target)))[0];
        nearest.next.push(target.id);
      }
    });
  }
  return { rows, boss, floors };
}
function colFrac(node) { return node.cols === 1 ? 0.5 : node.col / (node.cols - 1); }
export function nodePos(node, floors) {
  const x = 8 + colFrac(node) * 84;
  const y = 95 - (node.floor / floors) * 90;
  return { x, y };
}
export function allNodes(map) { return [...map.rows.flat(), map.boss]; }
export function findNode(map, id) { return allNodes(map).find((n) => n.id === id); }
