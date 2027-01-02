// What is free and what belongs to membership. Every limit of the free version is set here.
// Never put these behind membership: the disclaimer, Too intense, zero, Hands free, and anything that makes the app usable for disabled people.
// TESTING shows a switch in Settings that opens membership without paying. Set it to false before the app goes to a store.
export const TESTING = true;
export const FREE = { systems: ['nervous', 'circulatory', 'respiratory'], bodies: ['physical', 'etheric'], counts: [1], lengths: [5], tunes: ['bach', 'none'] };
export const allows = (member, kind, v) => member || FREE[kind].includes(v);
// The first session is a gift with all five bodies. `taste` is true once it has been used.
export const bodyOpen = (member, taste, l) => member || !taste || FREE.bodies.includes(l);
// An accidental start does not use the gift up: it takes a finished session, or a full minute, with a membership body on.
export const usesTaste = ({ member, tasted, done, spent }) => !member && tasted && (done || spent >= 60);
// Brings a choice back inside the free version. A member's choice is left alone.
export function fitFree(p, member, taste) {
  if (member) return p;
  if (p.system && !FREE.systems.includes(p.system)) Object.assign(p, { system: null, first: null, sub: 'where' });
  p.organ = null; p.count = FREE.counts[0]; p.minutes = FREE.lengths[0];
  p.levels = Object.fromEntries(Object.entries(p.levels).map(([l, v]) => [l, bodyOpen(member, taste, l) ? v : 0]));
  if (!bodyOpen(member, taste, p.layer)) p.layer = FREE.bodies[0];
  return p;
}
