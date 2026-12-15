<script setup lang="ts">
/**
 * "Coming soon" drawn as a Paper Museum envelope, sealed with the brand logo.
 * Pure CSS, so it is our own artwork and loads instantly. Shown wherever a
 * product photo would be while sales are closed (see DiaryCover).
 * Text scales with the card's width, so it works from a small thumbnail to a
 * full product tile. With `fill` it covers its parent tile instead of keeping
 * its own 4:3 shape.
 */
withDefaults(defineProps<{ label?: string; fill?: boolean }>(), { label: 'Exhibit No. 01 · Rupee Ritual' })
</script>

<template>
  <div
    class="envelope overflow-hidden"
    :class="fill ? 'absolute inset-0' : 'relative aspect-[4/3] rounded-box'"
    role="img"
    :aria-label="`Coming soon: ${label}, by Paper Museum`"
  >
    <!-- Lower folds -->
    <div class="fold fold-left" aria-hidden="true" />
    <div class="fold fold-right" aria-hidden="true" />

    <!-- Top flap, with its own soft shadow -->
    <div class="flap-shadow" aria-hidden="true"><div class="flap" /></div>

    <!-- Words on the flap -->
    <div class="words">
      <div class="font-hand coming">coming soon</div>
      <div class="rule" />
      <div class="label">{{ label }}</div>
    </div>

    <!-- Seal at the flap's tip: the Paper Museum logo (same file as the favicon) -->
    <img class="seal" src="/favicon.svg" alt="" aria-hidden="true" width="64" height="64" />
  </div>
</template>

<style scoped>
.envelope {
  container-type: inline-size;
  background:
    radial-gradient(120% 80% at 20% 10%, rgb(255 255 255 / 0.65), transparent 60%),
    radial-gradient(90% 70% at 85% 95%, rgb(0 0 0 / 0.04), transparent 70%),
    #eeebe3;
}

.flap-shadow {
  position: absolute;
  inset: 0 0 auto 0;
  height: 60%;
  /* On a wrapper, so the shadow is not clipped away with the flap's shape. */
  filter: drop-shadow(0 0.6cqw 0.9cqw rgb(0 0 0 / 0.08));
}

.flap {
  height: 100%;
  background: linear-gradient(180deg, #f5f3ee, #f0ede6);
  clip-path: polygon(0 0, 100% 0, 100% 6%, 55% 96%, 50% 100%, 45% 96%, 0 6%);
}

.fold {
  position: absolute;
  bottom: 0;
  width: 50%;
  height: 46%;
  background: linear-gradient(0deg, rgb(0 0 0 / 0.025), transparent);
}

.fold-left {
  left: 0;
  clip-path: polygon(0 0, 100% 100%, 0 100%);
}

.fold-right {
  right: 0;
  clip-path: polygon(100% 0, 100% 100%, 0 100%);
}

.words {
  position: absolute;
  inset: 22% 0 auto 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: rgb(28 28 26 / 0.85);
}

.coming {
  font-size: 9cqw;
  line-height: 1;
}

.rule {
  margin-top: 1.4cqw;
  width: 44%;
  height: 1px;
  background: currentColor;
  opacity: 0.55;
}

.label {
  margin-top: 1.6cqw;
  font-size: max(7px, 2.1cqw);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  white-space: nowrap;
}

.seal {
  position: absolute;
  left: 50%;
  top: 60%;
  width: 13cqw;
  height: 13cqw;
  transform: translate(-50%, -55%);
  border-radius: 50%;
  box-shadow:
    0 0 0 0.6cqw rgb(5 94 59 / 0.18),
    0 0.6cqw 1.2cqw rgb(0 0 0 / 0.2);
}

/* Tiny tiles (cart, social thumbnails): just the seal. */
@container (max-width: 180px) {
  .words {
    display: none;
  }

  .seal {
    width: 34cqw;
    height: 34cqw;
  }
}
</style>
