<script setup lang="ts">
import type { PolicyBlock } from '~/utils/policies'

/** One policy paragraph, numbered list or bulleted list. Supports **bold** and [link text](/path). */
const props = defineProps<{ block: PolicyBlock }>()

const tag = computed(() => (typeof props.block === 'string' ? 'div' : Array.isArray(props.block) ? 'ol' : 'ul'))

const lines = computed(() =>
  blockLines(props.block).map((line) =>
    line
      .split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/)
      .filter(Boolean)
      .map((part) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) return { text: link[1]!, to: link[2]!, bold: false }
        const bold = part.match(/^\*\*(.+)\*\*$/)
        return { text: bold?.[1] ?? part, to: '', bold: Boolean(bold) }
      }),
  ),
)
</script>

<template>
  <component :is="tag" class="text-body" :class="tag !== 'div' && ['flex flex-col gap-2.5 pl-5', tag === 'ol' ? 'list-decimal' : 'list-disc']">
    <component :is="tag === 'div' ? 'p' : 'li'" v-for="(parts, i) in lines" :key="i">
      <template v-for="(part, j) in parts" :key="j">
        <NuxtLink v-if="part.to" :to="part.to" class="text-ink underline underline-offset-4">{{ part.text }}</NuxtLink>
        <strong v-else-if="part.bold" class="font-semibold text-ink">{{ part.text }}</strong>
        <template v-else>{{ part.text }}</template>
      </template>
    </component>
  </component>
</template>
