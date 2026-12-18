# Before launch: Paper Museum checklist

The site at **papermuseum.in** is in **coming-soon mode**. Visitors see the brand and a "coming soon" envelope, but no price, cart, colours, photos or specs. Google indexes only the Home and About pages.

Work through this list before you announce Rupee Ritual. You don't have to do it all at once: anything you haven't filled in stays hidden, so nothing half-finished ever shows. Two things matter in particular:

- **Step 2 (store):** until real prices come from WooCommerce, the cart still runs on sample data.
- **Step 3 (testing):** it tells you whether everything is ready.

---

## 1. Fill in your details

Each item stays hidden on the site (and from Google) until you fill it in.

| What | Where to change it | Shows up on |
|---|---|---|
| **Dispatch days** (e.g. `2`) | `app/composables/useSite.ts` → `dispatchDays` | Product page delivery line, Shipping policy, Google product data |
| **Delivery days** (e.g. `3–7`) | `useSite.ts` → `deliveryDays` | Shipping policy, Google product data |
| **Return window, in days** (e.g. `7`) | `useSite.ts` → `returnDays` | Refund policy, product page policy cards |
| **Refund time, in days** | `useSite.ts` → `refundDays` | Refund policy |
| **Who pays return shipping** | `app/utils/policies.ts` → replace `[PAID BY CUSTOMER / FREE]` | Refund policy |
| **Email** | `useSite.ts` → `email` | Contact page, policies, Google business data |
| **Phone / WhatsApp number** | `useSite.ts` → `phone` | Contact page, policies |
| **WhatsApp link** (e.g. `https://wa.me/91XXXXXXXXXX`) | `useSite.ts` → `whatsappUrl` (currently `#`) | Footer "WhatsApp Us" + icon |
| **Registered business address** | `useSite.ts` → `address` | Footer, Contact page, Terms |
| **Your story** | `app/pages/about.vue`: replace the `TODO before launch` comment with your text | About page (Google indexes it already) |

**The policy pages:** Shipping, Refund, Privacy and Terms all show "We're finishing this page" until every `[…]` in them is filled. Razorpay and other payment gateways usually check these pages before approving your account, so fill them early.

## 2. Product decisions

These are still open:

- [ ] **Final price.** It's set in WooCommerce, not in the code. (The ₹899 in `server/commerce/mock.ts` is sample data only.)
- [ ] **Colours.** Only Bottle green and Cream are in the sample data. Final colours are set in WooCommerce too.
- [ ] **Product photos:** cover, inside pages, in hand, binding, on desk. Upload them in WooCommerce. Use photos at least 1200 px wide, and give each one alt text, e.g. *"Rupee Ritual money diary in bottle green, open on the monthly budget page"*.
- [ ] **Specs:** size, pages, paper GSM, binding. The current values are A5, 110–112, 100 gsm, Hardbound.
- [ ] **"What's inside" list:** check the wording in `app/pages/products/[handle].vue` (written from your brief).
- [ ] **Launch offer.** The top banner currently shows code `NEWYEAR27` for ₹699 (was ₹899), as sample data. Change it in `useSite.ts` → `promo`, or remove it.
- [ ] **Shipping area.** Free shipping is promised in **Maharashtra only** (home description + Google product data). To ship across India later: change `deliveryState` / `NUXT_PUBLIC_DELIVERY_STATE`, set `deliveryRegionCode` to `''` in `useSite.ts`, and update the footer/product "Delivering within Maharashtra" line. Then update the Maharashtra test in `tests/seo.test.mjs`.

## 3. Connect the store (developer step)

- [ ] **WooCommerce API keys:** in WordPress go to WooCommerce → Settings → Advanced → REST API → Add key, with Read/Write permission. Keep the Consumer key and Consumer secret private. Don't paste them in chat or commit them.
- [ ] **WooCommerce provider:** it is built. Switch it on with `COMMERCE_PROVIDER=woocommerce`.
- [ ] **Vercel environment variables:** add `COMMERCE_PROVIDER=woocommerce` and the WooCommerce URL and keys.
- [ ] **Payment and shipping:** set up Razorpay and Shiprocket plugins in WooCommerce, and order emails (WP Mail SMTP + DNS records for your email).

## Accounts (login + My orders)

Customers can log in with their email and see their orders. This stays hidden on the site until `NUXT_PUBLIC_SALES_OPEN=true`.

- [ ] **1. Create an API user.** In WordPress go to Users → Add New. Username `storefront-api`, role **Shop Manager**. Then go to WooCommerce → Settings → Advanced → REST API → Add key. Choose that user, permission **Read/Write**. Copy the key and secret into your own `.env` file and into Vercel (`WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`). Never paste them in chat or the repo.
- [ ] **Switch `COMMERCE_PROVIDER` to `woocommerce`** before (or together with) `NUXT_PUBLIC_SALES_OPEN=true`. Accounts refuse to run on sample data in production.
- [ ] **2. Turn off WooCommerce's own welcome email.** Go to WooCommerce → Settings → Emails → "New account" and switch it off. Our site sends its own "Create your password" email.
- [ ] **3. Add these in Vercel (Production).** Go to your project → Settings → Environment Variables:
  - `COMMERCE_PROVIDER` = `woocommerce`
  - `WOOCOMMERCE_CONSUMER_KEY` and `WOOCOMMERCE_CONSUMER_SECRET` (from step 1)
  - `SMTP_HOST` = `smtp.hostinger.com`
  - `SMTP_PORT` = `465`
  - `SMTP_USER` = `shop@papermuseum.in`
  - `SMTP_PASS` = the password of that mailbox
  - `ACCOUNT_SECRET` = a long random string. Make one by running `openssl rand -base64 48` in Terminal. If you change it later, everyone is logged out.
- [ ] **4. Check the email arrives.** On your computer, log in with a Gmail address. Confirm the "Create your password" email lands in the inbox, not spam. If it goes to spam, turn on DKIM in Hostinger hPanel → Emails → DNS settings.
- [ ] **5. Abuse protection (must do before launch).** Anyone can make the shop send "create your password" emails to addresses that have no account, with no limit. In Vercel, add a Firewall rate-limit rule covering all of `/api/account/*`, including login, for example about 10 requests per minute per IP, if your plan allows it. If it doesn't, check Hostinger's daily sending limit for `shop@papermuseum.in` and watch it closely in the first weeks.
- [ ] **6. Clean out test data.** Delete the test customers and test orders made while building (WooCommerce → Customers, and WooCommerce → Orders), so My orders starts clean.
- [ ] **7. Privacy policy.** Approve the account paragraph and add it to the Privacy policy (`app/utils/policies.ts`).

## 4. Test before switching on

On your computer, in the project folder:

```bash
bash tests/run-seo-tests.sh
```

It builds the site and checks it twice: as it is now, and as it will be after launch.

**What it checks:**
- Every link works.
- No `[placeholder]` is visible.
- Titles and descriptions are the right length.
- Google tags, sitemap and robots.txt are correct.
- After launch, the product shows its ₹ price to Google.

**Only launch when both runs say `fail 0`.**

Also open the site with sales switched on and look at every page yourself, on a phone too:

```bash
NUXT_PUBLIC_SALES_OPEN=true npm run dev
```

## 5. Launch day

1. In **Vercel → Settings → Environment Variables**, add `NUXT_PUBLIC_SALES_OPEN` = `true` (Production).
2. Redeploy, either from Vercel → Deployments → Redeploy or with the next push.
3. Check the live site:
   - the product page shows the price and Add to cart
   - a test order goes through
   - `https://papermuseum.in/sitemap.xml` now lists `/products/rupee-ritual`
4. In **Google Search Console**:
   - **URL Inspection** → `https://papermuseum.in/products/rupee-ritual` → **Request indexing**
   - Resubmit the sitemap.

## 6. After launch: keep SEO healthy

- **Changing text, photos, prices or colours is safe.** Google picks up changes on its next visit.
- **Don't change a page's address** (e.g. `/products/rupee-ritual`) once it's in Google. If you must, add a redirect from the old address.
- Keep **WordPress hidden from Google:** WordPress → Settings → Reading → "Discourage search engines" stays ticked.
- Run `bash tests/run-seo-tests.sh` after big changes.
- Check Search Console every week or two, under Pages, Enhancements and Performance.

## One-time setup still open

- [ ] **Google Search Console:**
  - Add `papermuseum.in` as a **Domain** property.
  - Add the TXT record Google gives you in Hostinger → DNS.
  - Submit `https://papermuseum.in/sitemap.xml`.
  - Do this right after the SEO update goes live, so Home and About start getting indexed.
- [ ] **Google Analytics** (property created, ID `G-3PPJYVB6FZ`):
  - Vercel → Settings → Environment Variables: `NUXT_PUBLIC_SCRIPTS_GOOGLE_ANALYTICS_ID` = `G-3PPJYVB6FZ`, **Production only**. Redeploy.
  - Open papermuseum.in, click between a few pages, then check GA → Reports → **Realtime**: each page should appear.
  - GA → Admin → Search Console links: connect it once Search Console is verified.
  - At launch: add e-commerce events (view_item, add_to_cart, begin_checkout, purchase).
- [ ] **Optional:** purge the Hostinger cache for admin.papermuseum.in (hPanel → Cache) so WordPress's "noindex" applies immediately.

## Temporary photos (replace with your own)

These photos stand in until your own are ready.

| File | Shows | Source / licence |
|---|---|---|
| `public/images/hero-notebooks-spread.jpg` | A hand writing a note inside a book (home hero + share image) | Provided by you: **add its source link** (e.g. Pexels) |
| `public/images/banner-tea-by-the-water.jpg` | Tea and a book by the water ("As Seen on Social") | Pexels: **add the Pexels link** |
| `public/images/banner-journal-and-print.jpg` | Open journal and framed print (social + banner above the footer) | Pexels: **add the Pexels link** |
| `public/images/habit-tracker.jpg` | Habit tracker on a desk (social) | Pexels: **add the Pexels link** (736 px, may have come via Pinterest; check) |
| `public/images/hero-notebooks.jpg` | Two "NOTES" notebooks (social) | Pexels: **add the Pexels link**. It shows another stationery brand's product, so replace it first. |

The Pexels licence allows free commercial use with no credit needed. Keep each photo's Pexels page link here as proof of where it came from.

To replace a photo:
1. Save your photo under the same file name (the same shape works best).
2. Update its `alt` text in `app/pages/index.vue`.
3. If it's the hero, regenerate `og-paper-museum.jpg`.
