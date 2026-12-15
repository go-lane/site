// The three nested paths form the saguaro in Lane's Home illustration.
// Extend the ribs into a new, wider sequence of desert contours.
const cactus = [
  'C181 59.2 184 59 184 52 V49 Q172.8 49 172.8 38 V33 A3.6 3.6 0 0 1 180 33 V38 Q180 41.8 184 41.8 V25 A6 6 0 0 1 196 25 V36.8 Q200 36.8 200 33 V28 A3.6 3.6 0 0 1 207.2 28 V33 Q207.2 44 196 44 V52 C196 58.2 198 57.4 208 58',
  'C182 62.4 186.4 62 186.4 52 V46.6 Q175.2 46.6 175.2 38 V33 A1.2 1.2 0 0 1 177.6 33 V38 Q177.6 44.2 186.4 44.2 V25 A3.6 3.6 0 0 1 193.6 25 V39.2 Q202.4 39.2 202.4 33 V28 A1.2 1.2 0 0 1 204.8 28 V33 Q204.8 41.6 193.6 41.6 V52 C193.6 61.7 197 60.9 208 61.5',
  'C183 65.5 188.8 65 188.8 52 V25 A1.2 1.2 0 0 1 191.2 25 V52 C191.2 65.2 196 64.3 208 65',
]
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const stars = [
  [319, 124, 5],
  [365, 92, 2],
  [388, 163, 1.6],
  [429, 60, 9],
  [461, 122, 2],
  [265, 109, 1.2],
  [702, 30, 1],
  [401, 148, 1.2],
  [815, 91, 1.2],
  [502, 95, 1.8],
  [550, 34, 1.6],
  [593, 66, 5.5],
  [607, 101, 1.5],
  [686, 41, 2.1],
  [742, 56, 10],
  [765, 85, 2.5],
  [816, 49, 2],
  [832, 142, 7],
  [872, 108, 1.6],
  [303, 194, 1.6],
  [330, 188, 1],
  [394, 211, 2],
  [578, 129, 1.9],
  [702, 79, 1],
  [600, 172, 1.1],
  [792, 171, 1.4],
]
function mountain(n, color, width, path, extra = '') {
  return `<g stroke="${color}" stroke-width="${width}" fill="none" ${extra}>
    <path fill="#090a0c" stroke="none" d="${path(0)} V600 H-50Z"/>
    ${repeat(n, (i) => `<path d="${path(i)}"/>`)}
  </g>`
}
export function landscape() {
  const sky = stars
    .map(([x, y, r], i) =>
      r < 4
        ? `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.5 + 0.15 * (i % 4)}"/>`
        : `<path class="star" style="animation-delay:-${i * 1.1}s" d="M0 -1Q.06 -.06 .84 0Q.06 .06 0 1Q-.06 .06 -.84 0Q-.06 -.06 0 -1" transform="translate(${x} ${y}) scale(${r})"/>`,
    )
    .join('')
  const far = (i) =>
    `M98 ${359 + i * 4} C230 ${361 + i * 3} 291 ${217 + i * 7} 385 ${223 + i * 7} S545 ${321 + i * 6} 658 ${282 + i * 5} S815 ${170 + i * 8} 935 ${176 + i * 8}`
  const ridge = (i) =>
    `M90 ${377 + i * 6} C206 ${369 + i * 4} 284 ${269 + i * 6} 384 ${302 + i * 6} S575 ${381 + i * 5} 728 ${288 + i * 6} Q842 ${218 + i * 7} 936 ${226 + i * 7}`
  // Local coordinate system from web/src/landscape.tsx
  const crest = (
    i,
  ) => `M64 ${93 + i * 0.65} C124 ${99 + i * 0.8} 135 ${74 + i * 2.1} 174.1 ${[61.3, 64.7, 68][i] || 68 + (i - 2) * 2.4}
    ${cactus[i] || `C187 ${68 - 2 * 2.4 + i * 2.4 - 4} 193 ${65 - 2 * 2.4 + i * 2.4 - 1} 208 ${65 + (i - 2) * 2.4}`}
    C240 ${59 + i * 2.6} 245 ${101 + i * 1.35} 305 ${69 + i * 1.5}`
  return `<svg class="landscape" viewBox="0 0 900 466" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" preserveAspectRatio="xMaxYMid meet">
  <defs>
    <linearGradient id="day" x2="0" y2="1"><stop stop-color="#ffe091"/><stop offset=".5" stop-color="#ffd365"/><stop offset="1" stop-color="#f0a93f"/></linearGradient>
    <radialGradient id="light"><stop stop-color="#ffc653" stop-opacity=".11"/><stop offset="1" stop-color="#f5af23" stop-opacity="0"/></radialGradient>
    <clipPath id="bands"><rect x="550" y="81" width="300" height="59"/>${repeat(14, (i) => `<rect x="550" y="${143 + i * 12}" width="300" height="${10 - 0.54 * i}"/>`)}</clipPath>
  </defs>
  <circle fill="url(#light)" cx="678" cy="203" r="231"/>
  <g fill="#ffe8ab">${sky}</g>
  <circle fill="url(#day)" cx="703" cy="195" r="104" clip-path="url(#bands)"/>
  ${mountain(19, '#a67a34', 1.45, far)}
  ${mountain(28, '#dbac52', 1.45, ridge)}
  ${mountain(19, '#ffd365', 0.51, crest, 'transform="translate(-282 51) scale(4.2)" stroke-linecap="round"')}
</svg>`
}
