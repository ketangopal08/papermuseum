<script setup lang="ts">
const props = defineProps<{ handle: string; variantId: string; label: string }>()
const { has, toggle } = useWishlist()
const saved = computed(() => has(props.variantId))
</script>

<template>
  <button
    type="button"
    :aria-pressed="saved"
    :aria-label="saved ? `Remove ${label} from saved` : `Save ${label}`"
    class="inline-flex items-center justify-center transition"
    :class="saved ? 'text-[#b4322a]' : 'text-ink hover:text-[#b4322a]'"
    @click.prevent.stop="toggle(handle, variantId)"
  >
    <IconHeart :filled="saved" />
  </button>
</template>
