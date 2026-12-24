<script setup lang="ts">
// Christmas decoration for the thin green bar at the top: falling snow, a line of settled snow and small red props.
// Purely visual (no text, hidden from screen readers) and it stops showing by itself after 27 December 2026.
// The parent needs `relative isolate`: this then sits above its background and below its text.
const ENDS = Date.parse('2026-12-28T00:00:00+05:30')
// Decided once on the server and reused in the browser, so both always agree.
const show = useState('christmas-bar', () => Date.now() < ENDS)

// Fixed pseudo-random numbers: the server and the browser must draw the same flakes.
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const FLAKES = 64
const flakes = Array.from({ length: FLAKES }, (_, i) => {
  const size = 1.8 + rand(i, 1) * 2.4
  const fall = 8.5 - size + rand(i, 2) * 2.5 // bigger flakes look closer, so they fall faster
  return {
    left: `${(rand(i, 3) * 100).toFixed(2)}%`,
    '--size': `${size.toFixed(1)}px`,
    '--fall': `${fall.toFixed(1)}s`,
    '--delay': `${(-rand(i, 4) * fall).toFixed(1)}s`, // negative: snow is already falling on load
    '--sway': `${(3 + rand(i, 5) * 7).toFixed(0)}px`,
    '--rest': `${(rand(i, 6) * 90).toFixed(0)}%`,
    opacity: (0.45 + rand(i, 7) * 0.5).toFixed(2),
  }
})

// Red props either side of the message. `x` is the distance from the centre of the bar in px.
// Phones only have room for two, in the bottom corners (see the styles).
const props = [
  { name: 'cane', x: -590, tilt: 14 },
  { name: 'gift', x: -470, tilt: -6 },
  { name: 'hat', x: -340, tilt: -8 },
  { name: 'stocking', x: 340, tilt: 8 },
  { name: 'bauble', x: 470, tilt: 0 },
  { name: 'cane', x: 590, tilt: -14 },
]
</script>

<template>
  <div v-if="show" aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <div class="snow absolute inset-0">
      <span v-for="(f, i) in flakes" :key="i" class="flake" :style="f"><i /></span>
    </div>

    <svg
      v-for="p in props"
      :key="p.x"
      class="prop"
      :class="`prop-${p.name}`"
      :style="{ '--x': `${p.x}px`, '--tilt': `${p.tilt}deg` }"
      viewBox="0 0 24 24"
      fill="none"
    >
      <template v-if="p.name === 'hat'">
        <path d="M4 17C5 9 9 3.500 14 4c4 .4 6 4 6.500 8-1.500-2-2.800-2.800-4-2.800 1.500 2.300 2.300 5 2.500 7.800z" fill="#e23a2e" />
        <rect x="2" y="16" width="19" height="5" rx="2.500" fill="#fff" />
        <circle cx="20.500" cy="13" r="2.500" fill="#fff" />
      </template>
      <template v-else-if="p.name === 'cane'">
        <path d="M8 21.500V8.500a4.500 4.500 0 0 1 9 0V10" stroke="#fff" stroke-width="4" stroke-linecap="round" />
        <path d="M8 21.500V8.500a4.500 4.500 0 0 1 9 0V10" stroke="#e23a2e" stroke-width="4" stroke-dasharray="3 3" />
      </template>
      <template v-else-if="p.name === 'gift'">
        <rect x="4" y="11" width="16" height="10.500" rx="1" fill="#c92d22" />
        <rect x="3" y="7.500" width="18" height="4.500" rx="1" fill="#e23a2e" />
        <path d="M12 7.500v14" stroke="#fff" stroke-width="2.500" />
        <path d="M12 7.500C10 2.500 5.500 2.500 6.500 5.500c.5 1.500 3 2 5.500 2zm0 0c2-5 6.500-5 5.500-2-.5 1.500-3 2-5.500 2z" stroke="#fff" stroke-width="1.500" />
      </template>
      <template v-else-if="p.name === 'stocking'">
        <path d="M8 6h8v8.500l3 2.500c2 1.800.5 5-2.500 5-1.500 0-2.500-.5-3.500-1.300L9.500 18C8.500 17.200 8 16.500 8 15z" fill="#e23a2e" />
        <rect x="6.500" y="2.500" width="11" height="4.500" rx="2" fill="#fff" />
      </template>
      <template v-else>
        <path d="M12 0v5" stroke="#fff" stroke-width="1" />
        <rect x="10" y="4.500" width="4" height="3" rx="1" fill="#f6eccb" />
        <circle cx="12" cy="14.500" r="7.500" fill="#e23a2e" />
        <path d="M7.500 12.500a5 5 0 0 1 3-3" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity="0.8" />
      </template>
    </svg>

    <svg class="absolute inset-x-0 -bottom-px h-[7px] w-full" viewBox="0 0 1440 64" preserveAspectRatio="none">
      <path d="M0 30C140 4 270 12 420 32S720 52 880 26s300-20 560 10v28H0z" fill="#fff" opacity="0.55" />
      <path d="M0 46c120-20 250-16 400 0s280 14 440-6 330-22 600 8v16H0z" fill="#f5f3ee" />
    </svg>
  </div>
</template>

<style scoped>
/* Snow is faint behind the message (about 520px, centred) so the small text stays easy to read. */
.snow {
  --faint: rgb(0 0 0 / 0.22);
  mask-image: linear-gradient(90deg, #000 calc(50% - 330px), var(--faint) calc(50% - 270px), var(--faint) calc(50% + 270px), #000 calc(50% + 330px));
}
/* Each flake is a full-height column with the dot at its top, so moving it by 100% crosses the whole bar. */
.flake {
  position: absolute;
  top: 0;
  height: 100%;
  width: var(--size);
  animation: fall var(--fall) linear var(--delay) infinite;
}
.flake i {
  display: block;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 2px rgb(255 255 255 / 0.5);
  animation: sway 5s ease-in-out var(--delay) infinite alternate;
}
.prop {
  position: absolute;
  top: 5px;
  left: calc(50% + var(--x));
  width: 24px;
  height: 24px;
  margin-left: -12px;
  transform: rotate(var(--tilt));
}
@keyframes fall {
  from { transform: translateY(-3%); }
  to { transform: translateY(101%); }
}
@keyframes sway {
  from { transform: translateX(calc(var(--sway) * -1)); }
  to { transform: translateX(var(--sway)); }
}
/* Phones: fewer flakes, and only two props. */
@media (max-width: 767px) {
  .flake:nth-of-type(n + 25) { display: none; }
  .prop { display: none; }
  .prop-hat, .prop-stocking { display: block; top: auto; bottom: 7px; width: 20px; height: 20px; margin: 0; }
  .prop-hat { left: 10px; }
  .prop-stocking { left: auto; right: 10px; }
}
/* Animations switched off: still snow. */
@media (prefers-reduced-motion: reduce) {
  .flake { animation: none; transform: translateY(var(--rest)); }
  .flake i { animation: none; }
}
</style>
