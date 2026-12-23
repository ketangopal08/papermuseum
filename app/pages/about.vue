<script setup lang="ts">
const site = useSite()
usePageSeo({
  title: 'Our Story: Indian Stationery Brand, Mumbai',
  description:
    'Paper Museum is a small Indian stationery studio built on one simple belief: slowing down with a pen changes how you see your own life.',
  path: '/about',
})
</script>

<template>
  <article class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">About the Museum</div>
    <h1 class="mt-3 mb-8 text-5xl leading-[1.02] font-bold tracking-[-0.02em]">
      Every page, a <em class="font-medium text-bottle">small exhibit.</em>
    </h1>
    <div class="flex flex-col gap-5 text-body">
      <p>
        Somewhere along the way, we’ve started doing almost everything digitally, including things that deserve a little more of our attention. A screen can
        hold almost anything about your life. <mark class="marker">It can’t make you sit with it the way a pen does—your hand remembers what your eyes just scroll past.</mark>
      </p>
      <p>Paper Museum is a small stationery studio built on one simple belief: slowing down with a pen changes how you see your own life.</p>
      <p>
        <mark class="marker">We started with a memory, not a business plan</mark>. We don’t believe in making things just for the sake of making them. We create paper goods that serve a
        purpose, solve everyday headaches, and find a place in your routine. Things you reach for not because you have to, but because they make life a little
        more intentional.
      </p>

      <h2 class="mt-6 text-[clamp(26px,3vw,32px)] leading-tight font-semibold text-ink">Why Paper Museum?</h2>
      <p>
        We’re still a small studio, and that’s something we hold close. Every page we make carries a little of our individual experiences, a lot of thought
        and, more often than not, many late nights.
      </p>
      <p>
        Every product starts the same way: with a feeling we want you to have at the end of a week, a month, or a year, and a layout built backwards from that
        feeling, not from a template. We’d rather make one page you return to than ten you abandon.
      </p>
      <p>Because <mark class="marker">we think the things we make room for in our lives matter.</mark></p>
      <p>
        A notebook can hold more than words. A journal can build a habit. A simple handwritten entry can make you notice something you might otherwise
        overlook.
      </p>
      <p>
        Paper Museum is just getting started. There are many more ideas waiting to find their way onto paper, and we’re glad you’re here for the journey.
      </p>
      <p><mark class="marker">If something we’ve made finds its way into your own routine, that’s the whole point.</mark></p>
      <p>With love,<br />Team Paper Museum</p>
    </div>
    <NuxtLink :to="`/products/${site.featuredHandle}`" class="mt-10 inline-flex h-[52px] items-center rounded-full bg-ink px-7 text-sm font-medium text-white">
      Meet Rupee Ritual
    </NuxtLink>
  </article>
</template>

<style scoped>
/* Thin mint marker stroke with round ends, behind the lower part of the words (on every wrapped line). */
.marker {
  --stroke: var(--color-mint);
  --h: 0.5em;
  padding: 0 0.15em;
  margin: 0 -0.15em;
  color: inherit;
  background:
    radial-gradient(circle closest-side, var(--stroke) 96%, transparent) 0 82% / var(--h) var(--h) no-repeat,
    radial-gradient(circle closest-side, var(--stroke) 96%, transparent) 100% 82% / var(--h) var(--h) no-repeat,
    linear-gradient(var(--stroke), var(--stroke)) 50% 82% / calc(100% - var(--h)) var(--h) no-repeat;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
</style>
