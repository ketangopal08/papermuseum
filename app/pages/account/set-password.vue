<script setup lang="ts">
const site = useSite()
if (!site.salesOpen) throw createError({ statusCode: 404, fatal: true })

usePageSeo({ title: 'Create your password', description: 'Choose a password for your Paper Museum account so you can log in and see your orders.', path: '/account/set-password', noindex: true })

const token = ref('')
const ready = ref(false)
const password = ref('')
const confirm = ref('')
const busy = ref(false)
const error = ref('')
const expired = ref(false)
const done = ref(false)

// The link keeps the token after "#", so it never reaches server logs. Read it, then wipe it from the address bar.
onMounted(() => {
  try {
    token.value = tokenFromHash(location.hash) // malformed link gives '' and shows "expired"
  } finally {
    history.replaceState(history.state, '', location.pathname + location.search)
    expired.value = !token.value
    ready.value = true
  }
})

const message = (e: unknown, fallback = 'Sorry, that didn’t work. Please try again.') => {
  const err = e as { statusCode?: number; statusMessage?: string; data?: { statusMessage?: string } }
  return (err.statusCode === 400 || err.statusCode === 429) && (err.statusMessage || err.data?.statusMessage) ? (err.statusMessage || err.data?.statusMessage)! : fallback
}

async function submit() {
  if (busy.value) return
  error.value = ''
  if (password.value !== confirm.value) {
    error.value = 'The two passwords do not match.'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/account/set-password', { method: 'POST', body: { token: token.value, password: password.value } })
    done.value = true
    await navigateTo('/account')
  } catch (e) {
    const m = message(e)
    if (/expired/i.test(m)) expired.value = true
    else error.value = m
  } finally {
    busy.value = false
  }
}

// "Send a new link" form
const email = ref('')
const website = ref('')
const sent = ref(false)
async function sendLink() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/account/send-link', { method: 'POST', body: { email: email.value, website: website.value } })
    sent.value = true
  } catch (e) {
    error.value = message(e)
  } finally {
    busy.value = false
  }
}

const field = 'h-11 w-full rounded-md border border-black/15 bg-white px-3 text-sm outline-none focus:border-ink'
const primary = 'inline-flex h-11 items-center justify-center rounded-md bg-ink px-6 text-sm font-medium text-white disabled:opacity-60'
</script>

<template>
  <section class="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8">
    <span class="inline-block rounded-full bg-[#e6e3dc] px-3 py-1 text-[11px] font-medium">Account</span>
    <h1 class="mt-3 mb-8 text-[clamp(28px,3.2vw,36px)] font-semibold">/ Create your password</h1>

    <div class="max-w-md rounded-box bg-paper p-8">
      <p v-if="!ready" class="text-sm text-muted">Loading…</p>

      <div v-else-if="expired" class="flex flex-col gap-4">
        <template v-if="sent">
          <h2 class="text-lg font-semibold">Check your email</h2>
          <p class="text-muted">If we can send to <strong class="text-ink">{{ email }}</strong>, a new link is on its way.</p>
        </template>
        <form v-else class="flex flex-col gap-4" @submit.prevent="sendLink">
          <p class="text-muted">This link has expired or was already used. Enter your email and we will send a new one.</p>
          <label class="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input v-model="email" type="email" required autocomplete="email" inputmode="email" :class="field" />
          </label>
          <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />
          <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
          <button type="submit" :disabled="busy" :class="primary">{{ busy ? 'Sending…' : 'Send a new link' }}</button>
        </form>
      </div>

      <form v-else class="flex flex-col gap-4" @submit.prevent="submit">
        <p class="text-muted">Choose a password you will remember. You will use it with your email the next time you log in.</p>
        <label class="flex flex-col gap-1.5 text-sm font-medium">
          New password
          <input v-model="password" type="password" required minlength="8" autocomplete="new-password" :class="field" />
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-medium">
          Confirm password
          <input v-model="confirm" type="password" required minlength="8" autocomplete="new-password" :class="field" />
        </label>
        <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
        <button type="submit" :disabled="busy || done" :class="primary">{{ busy ? 'Saving…' : 'Save password' }}</button>
      </form>
    </div>
  </section>
</template>
