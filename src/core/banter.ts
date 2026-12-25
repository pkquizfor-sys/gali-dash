export const BANTER = {
  clean: [
    'Ek number!',
    'Smoooth cut!',
    'Mast line!',
    'Pro scooty energy!',
    'Zero scratch!',
    'Seedha clear!',
  ],
  nearMiss: [
    'Bach gaye!',
    'Oye! Inches away!',
    'Dil garden-garden!',
    'Mirror saved!',
    'Arre baap re, close!',
  ],
  horn: [
    'Peep peep, side please!',
    'Rasta do uncle!',
    'VIP horn power!',
    'Clear the gali!',
    'Beep beep, coming through!',
  ],
  bump: [
    'Arre bhai dekh ke!',
    'Brake kahan tha?',
    'Oops, chai spilled!',
    'Chappal alert!',
    'Horn dabana tha na!',
  ],
  start: [
    'Helmet on? Chalo!',
    'Full speed, full horn!',
    'Morning bazaar rush!',
  ],
  edge: [
    'Wall hai bhai!',
    'No footpath riding!',
  ],
} as const;

export type BanterCategory = keyof typeof BANTER;

export function pickBanter(category: BanterCategory, seed: number): string {
  const pool = BANTER[category];
  const idx = Math.abs(Math.floor(seed)) % pool.length;
  return pool[idx];
}
