<script setup lang="ts">
const site = useSite()
// Dispatch days show only once they're set in useSite (not a [PLACEHOLDER]).
const dispatchKnown = !site.dispatchDays.startsWith('[')
const pin = ref('')
const result = ref<{ ok: boolean; text: string } | null>(null)

watch(pin, (v) => {
  const digits = v.replace(/\D/g, '').slice(0, 6)
  if (digits !== v) pin.value = digits
  result.value = null
})

function check() {
  if (!/^[1-9][0-9]{5}$/.test(pin.value)) {
    result.value = { ok: false, text: 'Please enter a valid 6-digit pincode.' }
  } else if (site.pinPrefixes.length === 0) {
    result.value = { ok: true, text: `We deliver within ${site.deliveryState}. Your pincode will be confirmed at checkout.` }
  } else if (site.pinPrefixes.some((p) => pin.value.startsWith(p))) {
    result.value = { ok: true, text: `Yes, we deliver to ${pin.value}.${dispatchKnown ? ` Dispatched in ${site.dispatchDays} working days.` : ''}` }
  } else {
    result.value = { ok: false, text: `Sorry, we only deliver within ${site.deliveryState} for now.` }
  }
}
</script>

<template>
  <form class="flex flex-col gap-2.5 rounded-box bg-soft p-[18px]" @submit.prevent="check">
    <label for="pincode" class="text-[13px] font-semibold">Check delivery</label>
    <div class="flex gap-2">
      <input
        id="pincode"
        v-model="pin"
        inputmode="numeric"
        autocomplete="postal-code"
        maxlength="6"
        placeholder="Enter pincode"
        class="h-11 min-w-0 flex-1 rounded-md border border-field bg-white px-3.5 outline-none focus:border-ink"
      />
      <button type="submit" class="h-11 rounded-md bg-ink px-[18px] text-white">Check</button>
    </div>
    <p aria-live="polite" class="text-xs" :class="result ? (result.ok ? 'text-bottle' : 'text-[#a3341f]') : 'text-muted'">
      {{ result?.text ?? `Delivering within ${site.deliveryState} for now${dispatchKnown ? ` · Dispatched in ${site.dispatchDays} days` : ''}` }}
    </p>
  </form>
</template>
