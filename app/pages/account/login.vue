<script setup lang="ts">
const site = useSite()
if (!site.salesOpen) throw createError({ statusCode: 404, fatal: true })

usePageSeo({ title: 'Log in', description: 'Log in to Paper Museum to see your orders. New here? Create an account with your email.', path: '/account/login', noindex: true })

const route = useRoute()
/** login: email + password. link: create account or reset password (email only). sent: check your email. */
type Mode = 'login' | 'link' | 'sent'
const mode = ref<Mode>('login')
const linkKind = ref<'create' | 'reset'>('create')
const email = ref('')
const password = ref('')
const website = ref('') // honeypot: real people leave this empty
const busy = ref(false)
const error = ref('')
const wait = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const message = (e: unknown, fallback = 'Sorry, that didn’t work. Please try again.') => {
  const err = e as { statusCode?: number; statusMessage?: string; data?: { statusMessage?: string } }
  return (err.statusCode === 400 || err.statusCode === 429) && (err.statusMessage || err.data?.statusMessage) ? (err.statusMessage || err.data?.statusMessage)! : fallback
}

function startCountdown() {
  wait.value = 60
  clearInterval(timer)
  timer = setInterval(() => {
    wait.value -= 1
    if (wait.value <= 0) clearInterval(timer)
  }, 1000)
}
onBeforeUnmount(() => clearInterval(timer))

async function logIn() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/account/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await navigateTo(safeNext(route.query.next))
  } catch (e) {
    error.value = message(e)
  } finally {
    busy.value = false
  }
}

async function sendLink() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/account/send-link', { method: 'POST', body: { email: email.value, website: website.value } })
    mode.value = 'sent'
    startCountdown()
  } catch (e) {
    error.value = message(e)
  } finally {
    busy.value = false
  }
}

function show(next: Mode, kind?: 'create' | 'reset') {
  if (kind) linkKind.value = kind
  mode.value = next
  password.value = ''
  error.value = ''
}

const heading = computed(() => {
  if (mode.value === 'sent') return 'Check your email'
  if (mode.value === 'link') return linkKind.value === 'create' ? 'Create account' : 'Reset password'
  return 'Log in'
})

const field = 'h-12 w-full border border-black/20 bg-white px-4 text-sm outline-none placeholder:text-ash focus:border-ink'
const primary = 'inline-flex h-12 w-full items-center justify-center bg-ink text-sm font-medium tracking-[0.08em] text-white uppercase disabled:opacity-60'
const textLink = 'text-sm text-ink underline underline-offset-4 decoration-black/30 hover:decoration-ink disabled:no-underline disabled:opacity-60'
</script>

<template>
  <section class="mx-auto max-w-[1100px] px-5 pt-10 pb-16 sm:px-8">
    <div class="grid overflow-hidden rounded-box border border-black/5 bg-white md:grid-cols-2">
      <!-- Brand panel: the Paper Museum emblem, never a photo we don't own -->
      <div class="flex flex-col items-center justify-center gap-5 bg-cream px-8 py-10 text-center md:py-16">
        <img src="/favicon.svg" alt="Paper Museum" width="120" height="120" class="h-20 w-20 md:h-32 md:w-32" />
        <p class="font-hand text-3xl text-bottle-dark md:text-4xl">Diaries for everyday rituals.</p>
        <p class="hidden max-w-xs text-sm text-body md:block">Log in to see your orders and where each one is.</p>
      </div>

      <div class="flex flex-col justify-center px-6 py-10 sm:px-12 md:py-16">
        <h1 class="text-center text-[clamp(30px,3.6vw,40px)] font-semibold">{{ heading }}</h1>

        <!-- Log in -->
        <form v-if="mode === 'login'" class="mt-8 flex flex-col gap-3" @submit.prevent="logIn">
          <p class="mb-3 text-center text-muted">Welcome back!</p>
          <label class="sr-only" for="login-email">Email</label>
          <input id="login-email" v-model="email" type="email" required autocomplete="email" inputmode="email" placeholder="Email" :class="field" />
          <label class="sr-only" for="login-password">Password</label>
          <input id="login-password" v-model="password" type="password" required autocomplete="current-password" placeholder="Password" :class="field" />
          <div class="flex justify-end">
            <button type="button" :class="textLink" @click="show('link', 'reset')">Reset password</button>
          </div>
          <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
          <button type="submit" :disabled="busy" :class="primary" class="mt-2">{{ busy ? 'Logging in…' : 'Log in' }}</button>
          <div class="mt-4 text-center">
            <button type="button" :class="textLink" @click="show('link', 'create')">Create account</button>
          </div>
          <p class="mt-4 text-center text-xs text-muted">Bought from us before? Click <strong class="font-medium text-ink">Create account</strong> to set your password.</p>
        </form>

        <!-- Create account / reset password: email only, we send a link -->
        <form v-else-if="mode === 'link'" class="mt-8 flex flex-col gap-3" @submit.prevent="sendLink">
          <p class="mb-3 text-center text-muted">
            {{ linkKind === 'create' ? 'Enter your email and we will send you a link to create your password.' : 'Enter your email and we will send you a link to choose a new password.' }}
          </p>
          <label class="sr-only" for="link-email">Email</label>
          <input id="link-email" v-model="email" type="email" required autocomplete="email" inputmode="email" placeholder="Email" :class="field" />
          <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />
          <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
          <button type="submit" :disabled="busy" :class="primary" class="mt-2">{{ busy ? 'Sending…' : 'Email me a link' }}</button>
          <div class="mt-4 text-center">
            <button type="button" :class="textLink" @click="show('login')">Back to log in</button>
          </div>
        </form>

        <!-- Link sent -->
        <div v-else class="mt-8 flex flex-col gap-4 text-center" aria-live="polite">
          <p class="text-muted">If we can send to <strong class="text-ink">{{ email }}</strong>, a link is on its way. It may take a minute, and do look in spam.</p>
          <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
          <div class="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2">
            <button type="button" :disabled="busy || wait > 0" :class="textLink" @click="sendLink">{{ wait > 0 ? `Resend in ${wait}s` : 'Resend the email' }}</button>
            <button type="button" :class="textLink" @click="show('login')">Back to log in</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
