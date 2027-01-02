// The drawn part of the look: one eight-petal star (ruzha), one thin line with a diamond, ten line marks for the ten systems.
const petal = (r, w, a) => { const p = (x, y) => { const t = a * Math.PI / 180; return `${(24 + x * Math.cos(t) - y * Math.sin(t)).toFixed(1)} ${(24 + x * Math.sin(t) + y * Math.cos(t)).toFixed(1)}`; }; return `M${p(0, -2)}L${p(w, -r * .56)}L${p(0, -r)}L${p(-w, -r * .56)}z`; };
const ruzha = r => [0, 45, 90, 135, 180, 225, 270, 315].map(a => petal(a % 90 ? r * .84 : r, r * .2, a)).join('');
const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const MARK = {
  nervous: 'M24 43V8M24 31L14 21M24 31L34 21M24 23L17 13M24 23L31 13M14 21L7 19M14 21L12 12M34 21L41 19M34 21L36 12M24 43L16 45M24 43L32 45',
  digestive: 'M5 25H43M6 42C14 32 20 28 24 25C28 28 34 32 42 42M16 43C20 35 22 30 24 25C26 30 28 35 32 43M24 43V25M15 25A9 9 0 0 1 33 25M24 7V11M10 12L13 15M38 12L35 15',
  endocrine: ruzha(20),
  circulatory: c(17, 29, 5) + c(28, 27, 5) + c(23, 38, 5) + 'M17 24C18 18 21 14 25 10M28 22C28 18 27 14 25 10M23 33C23 26 24 18 25 10M25 10C29 5 36 5 41 8C37 14 31 15 25 10M25 10L41 8',
  musculoskeletal: 'M24 45V13M24 5C29 5 30 10 28 13C34 11 38 17 32 20C39 20 40 27 33 28C37 32 32 37 24 35C16 37 11 32 15 28C8 27 9 20 16 20C10 17 14 11 20 13C18 10 19 5 24 5M24 20L29 17M24 20L19 17M24 28L31 24M24 28L17 24',
  immune: 'M24 4L44 24L24 44L4 24zM24 14L34 24L24 34L14 24zM24 4V14M24 34V44M4 24H14M34 24H44' + c(24, 24, 2),
  urinary: 'M5 17C10 10 14 10 19 17S28 24 33 17S41 11 43 13M5 26C10 19 14 19 19 26S28 33 33 26S41 20 43 22M5 35C10 28 14 28 19 35S28 42 33 35S41 29 43 31',
  respiratory: 'M24 27C21 18 13 12 4 13C6 18 8 21 11 23C8 24 7 25 6 27C12 32 19 32 24 27zM24 27C27 18 35 12 44 13C42 18 40 21 37 23C40 24 41 25 42 27C36 32 29 32 24 27zM24 27V43M21 31L17 41M27 31L31 41M24 27V20',
  reproductive: 'M24 37C13 36 7 27 8 18C15 19 21 26 24 37C27 26 33 19 40 18C41 27 35 36 24 37M24 37C16 28 16 15 24 6C32 15 32 28 24 37M24 37V44M24 44C20 44 17 42 15 40M24 44C28 44 31 42 33 40',
  skin: 'M4 12H44M4 36H44M11 17L18 24L11 31L4 24zM25 17L32 24L25 31L18 24zM39 17L44 22M39 17L32 24L39 31L44 26' + c(11, 24, 1.4) + c(25, 24, 1.4),
};
export const mark = k => `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path d="${MARK[k]}"/></svg>`;
export const star = (cls = '') => `<svg class="mark ${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="${ruzha(22)}"/></svg>`;
export const line = '<svg class="orn" viewBox="0 0 200 16" aria-hidden="true"><path d="M4 8H78M122 8H196M100 2L106 8L100 14L94 8zM88 8C84 3 80 3 78 8C80 13 84 13 88 8M112 8C116 3 120 3 122 8C120 13 116 13 112 8"/><circle cx="100" cy="8" r="1.5"/></svg>';
// Hairlines round the home star: three diamonds and a fan of rays.
export const halo = `<svg class="halo" viewBox="-100 -100 200 200" aria-hidden="true"><g class="rays"><path d="${Array.from({ length: 72 }, (_, i) => { const a = i * Math.PI / 36, r = i % 9 ? (i % 3 ? 74 : 79) : 90; return `M${(68 * Math.cos(a)).toFixed(1)} ${(68 * Math.sin(a)).toFixed(1)}L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('')}"/></g><path class="d1" d="M0-98L98 0L0 98L-98 0z"/><path class="d2" d="M0-90L90 0L0 90L-90 0z"/><path class="d3" d="M-63-63H63V63H-63z"/>${[[0, -98], [98, 0], [0, 98], [-98, 0]].map(([x, y]) => `<path class="dot" d="M${x} ${y - 3}l3 3l-3 3l-3-3z"/>`).join('')}</svg>`;
export const HOW = ['M21 27V11a3.2 3.2 0 0 1 6.4 0V23M27.400 22a3 3 0 0 1 5.800 0V25M33.200 24a3 3 0 0 1 5.600 1V33C39 40 34 44 28 44C22 44 19 41 16 35L12.500 29.500A3 3 0 0 1 17.500 26L21 30M24.200 3V5M15 7L16.500 8.500M33.400 7L31.900 8.500', 'M14 18A9 9 0 0 1 14 30M20 13A17 17 0 0 1 20 35M26 8A25 25 0 0 1 26 40M36 9L37.500 13L41.500 14.500L37.500 16L36 20L34.500 16L30.500 14.500L34.500 13z', 'M24 7C33 7 36 15 36 24S33 41 24 41S12 33 12 24S15 7 24 7z'].map(d => `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`);
