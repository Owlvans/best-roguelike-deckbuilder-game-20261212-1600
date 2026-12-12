// relics.js — passive relics and potions that bend a run's rules.
export const RELICS = {
  emberCore: { name: 'Ember Core', icon: '♥', text: 'Start each combat with +1 Energy on turn 1.' },
  ashCharm: { name: 'Ash Charm', icon: '✦', text: 'Gain 4 Block at the start of each turn.' },
  kindling: { name: 'Kindling Box', icon: '🔥', text: 'Your Burn deals +1 damage each tick.' },
  bloodVial: { name: 'Blood Vial', icon: '🩸', text: 'Heal 4 HP after each combat.' },
  coinPurse: { name: 'Coin Purse', icon: '◉', text: 'Gain 25% more gold.' },
  warDrum: { name: 'War Drum', icon: '⬆', text: 'Start each combat with 1 Strength.' },
  swiftBoots: { name: 'Swift Boots', icon: '➤', text: 'Draw 1 extra card on turn 1.' },
  ironHeart: { name: 'Iron Heart', icon: '♜', text: '+12 Max HP. Heal 12 now.' },
};
export const POTIONS = {
  heal: { name: 'Ember Tonic', icon: '🧪', text: 'Heal 14 HP.' },
  energy: { name: 'Spark Draught', icon: '⚡', text: 'Gain 2 Energy.' },
  bomb: { name: 'Cinder Bomb', icon: '💣', text: 'Deal 12 damage to ALL enemies.' },
  block: { name: 'Stone Skin', icon: '🛡', text: 'Gain 12 Block.' },
};
export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export function rollPotion(rng) { return rng.pick(Object.keys(POTIONS)); }
