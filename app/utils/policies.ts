import type { Site } from '~/composables/useSite'

/**
 * Draft policy text. Fill in every [BRACKETED] value, keep the numbers the
 * same as in your Shopify policy settings, and have them reviewed before launch.
 */
/** A paragraph, a numbered list (array of lines), or a bulleted list. */
export type PolicyBlock = string | string[] | { bullets: string[] }

/** The lines of text inside a block. */
export function blockLines(block: PolicyBlock): string[] {
  if (typeof block === 'string') return [block]
  return Array.isArray(block) ? block : block.bullets
}

export interface Policy {
  slug: string
  title: string
  /** Opening text shown above the first heading. */
  intro?: PolicyBlock[]
  summary: string[]
  /** Inside `intro` and `body`: **words** makes them bold, [words](/path) makes a link. */
  sections: { heading: string; body: PolicyBlock[] }[]
}

export function getPolicies(site: Site): Policy[] {
  return [
    {
      slug: 'shipping',
      title: 'Shipping Policy',
      intro: [
        'We know the excitement of waiting for a package to arrive! We put a lot of thought into creating and packaging every Paper Museum product, and we want it to reach you safely. Please bear with us as we’re just getting started with just a two-person team!',
      ],
      summary: [],
      sections: [
        {
          heading: 'Shipping Charges',
          body: [
            {
              bullets: [
                'Any applicable shipping fees will be displayed during checkout.',
                'Free shipping may be offered during limited-time promotions.',
              ],
            },
          ],
        },
        {
          heading: 'Shipping & Delivery',
          body: [
            {
              bullets: [
                'Orders are generally dispatched within 1–3 working days of being placed.',
                'Once dispatched, delivery usually takes 2–5 working days, depending on your location.',
                'You will receive tracking details once your order has been shipped.',
                'Delivery timelines are estimates and may vary depending on your location and courier partner.',
              ],
            },
          ],
        },
        {
          heading: 'Important Information',
          body: [
            {
              bullets: [
                'Working days exclude Sundays and public holidays.',
                'Delivery timelines begin from the date of dispatch, not the date of order placement.',
                'Delays caused by courier partners, weather conditions, or unforeseen circumstances may occasionally occur.',
                'Please ensure your shipping address and contact details are accurate while placing your order.',
              ],
            },
            'For shipping-related queries or delayed deliveries, write to us at [orders@papermuseum.in](mailto:orders@papermuseum.in).',
            'Thank you for shopping with Paper Museum!',
          ],
        },
      ],
    },
    {
      slug: 'refund',
      title: 'Returns, Refunds, & Cancellation Policy',
      intro: [
        'We ensure that all our SKUs pass rigorous quality assurance tests. That includes binding, paper quality, and any stain marks, tears, and folds. We take care of everything from manufacturing and packaging to dispatching with our courier partner.',
      ],
      summary: [],
      sections: [
        {
          heading: 'Returns & Refunds',
          body: [
            'As we’re a small business at the moment and only getting started, we do not have a **‘RETURN FOR REFUND’** policy.',
            'If your product arrives damaged or defective, you may be eligible for an [exchange](/policies/exchange).',
            'Read our exchange policy [here](/policies/exchange).',
            'In certain cases, based on the extent of the damage, we may offer store credit for your next purchase instead of an exchange. You may keep the delivered product without having to return it.',
          ],
        },
        {
          heading: 'Order Cancellation',
          body: [
            'Once an order is placed, it cannot be cancelled or modified. Please double-check your order details before completing your purchase.',
          ],
        },
      ],
    },
    {
      slug: 'exchange',
      title: 'Exchange Policy',
      intro: [
        'Exchanges are accepted only under the following conditions:',
        [
          'The product arrives damaged or defective.',
          'The product is unused and has no visible signs of wear or use.',
          'The issue is reported within 48 hours of delivery.',
        ],
        '**Important:** A clear, continuous unboxing video showing the package and the product is mandatory for exchange requests. Requests without an unboxing video may not be considered.',
        'Discounted products and promotional purchases are not eligible for exchange, except where required by applicable law.',
      ],
      summary: [],
      sections: [
        {
          heading: 'How to Request an Exchange',
          body: [
            [
              'Email us at [contact@papermuseum.in](mailto:contact@papermuseum.in) within 48 hours of delivery.',
              'Include your order number, clear photographs of the issue, and the unboxing video.',
              'Our team will review your request and get back to you.',
              'If approved, we will arrange the exchange.',
            ],
            '**Note:** Replacement of the new product will only be processed/shipped/dispatched once we receive the returned defective product back to us for inspection.',
            'Please allow approximately 1–2 weeks for processing your replacement. You will receive an email notification when your replacement has been processed.',
            'For eligible damaged or defective products, Paper Museum will bear the return pickup and replacement shipping costs.',
            'For any questions, reach out to us at [contact@papermuseum.in](mailto:contact@papermuseum.in).',
          ],
        },
      ],
    },
    {
      slug: 'payment',
      title: 'Payment Policy',
      intro: [
        'All payments on Paper Museum are processed securely through our payment partner, Razorpay.',
        'We accept payments through the available payment methods at checkout, including UPI, debit cards, credit cards, and net banking.',
        'Currently, for orders outside Maharashtra, we only accept UPI and net banking modes (we’re actively working on this).',
      ],
      summary: [],
      sections: [
        {
          heading: 'A few things to know',
          body: [
            {
              bullets: [
                'All orders must be paid for in full at the time of purchase.',
                'We currently do not offer Cash on Delivery (COD).',
                'Orders, once placed, cannot be cancelled.',
                'We do not offer refunds for change of mind or incorrect orders.',
                'Exchanges are accepted only under the conditions mentioned in our [Exchange Policy](/policies/exchange).',
              ],
            },
            'For any payment-related queries, please write to us at [contact@papermuseum.in](mailto:contact@papermuseum.in).',
          ],
        },
      ],
    },
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      intro: [
        'Last updated: 23 December 2026',
        'Nobody enjoys reading these, so we’ve kept ours short and in plain language. Paper Museum is a two-person stationery brand in Mumbai. We ask for what we need to get your order to your door, and we don’t sell your details to anyone.',
      ],
      summary: [],
      sections: [
        {
          heading: 'What you share with us',
          body: [
            '**When you order:** your name, email, phone number and delivery address. Without these, the courier service can’t find you.',
            '**When you make an account:** your email and a password. The password is stored in scrambled form, so we can’t read it. Your past orders are saved there too.',
            '**When you write to us:** whatever is in your message. We use the photos and unboxing videos that you share for an exchange request to look into the problem. We won’t post them anywhere without your consent.',
          ],
        },
        {
          heading: 'Your payment details',
          body: [
            'Payments go through Razorpay. You enter your card, UPI or bank details with them, and we never see your full card number, UPI PIN or bank password. We’re only told whether the payment went through, how it was made, and which order it belongs to.',
          ],
        },
        {
          heading: 'What we use your details for',
          body: [
            'To pack and deliver your order, send you updates about it, answer your questions, sort out replacements, and keep the bills and records the law asks for.',
            'We don’t have a mailing list right now. If we start one, you’ll only hear from us if you sign up, and you can leave whenever you like.',
          ],
        },
        {
          heading: 'Who else sees it',
          body: [
            'We can’t run the shop entirely by ourselves, so a few companies handle some of your details for us:',
            {
              bullets: [
                'Our courier partner gets your name, address and phone number.',
                'Razorpay handles your payment.',
                'WooCommerce, Hostinger and Vercel run our shop, our order records and this website.',
                'Google gives us visitor numbers (more on that below) and the fonts you’re reading.',
              ],
            },
            'Some of them may store information on servers outside India. We’d also have to share details if the law required it. That’s the whole list.',
          ],
        },
        {
          heading: 'Cookies and visitor numbers',
          body: [
            'Cookies are small files a website saves in your browser. One of ours remembers what’s in your cart, and another keeps you logged in. Both last up to 30 days. The items you save with the heart button stay in your own browser and aren’t sent to us.',
            'We also use Google Analytics to see which pages people visit, roughly where they’re visiting from, and how they found us. It sets its own cookies. We don’t give it your name, email or phone number. If you’d rather not be counted, you can block cookies in your browser or install Google’s opt-out add-on from tools.google.com/dlpage/gaoptout.',
          ],
        },
        {
          heading: 'How long we keep it',
          body: [
            'We keep order records for as long as tax and accounting rules ask us to. Your account stays until you ask us to close it. Emails, photos and videos are kept until your question or exchange is settled, and for a reasonable time after that in case it comes up again.',
          ],
        },
        {
          heading: 'Your details, your call',
          body: [
            'You can ask to see what we have about you, correct it, or have it deleted. Email us at [contact@papermuseum.in](mailto:contact@papermuseum.in) from the address you ordered with, so we know it’s you. We may have to hold on to some order records by law, and if that happens we’ll tell you which ones.',
            'We take care with your information, but no website can promise perfect security. If something ever goes wrong and it affects you, we’ll tell you.',
          ],
        },
        {
          heading: 'If you’re under 18',
          body: ['Please ask a parent or guardian to place the order for you.'],
        },
        {
          heading: 'Changes and complaints',
          body: [
            'If we change how we handle your details, we’ll update this page and the date at the top.',
            'Unhappy with something we’ve done with your information? Write to [contact@papermuseum.in](mailto:contact@papermuseum.in) with “Privacy” in the subject line. One of the two of us will read it and reply.',
          ],
        },
      ],
    },
    {
      slug: 'terms',
      title: 'Terms & Conditions',
      summary: [],
      sections: [
        {
          heading: 'About us',
          body: [
            `This website is run by Paper Museum, ${site.address}. Contact: ${site.email}, ${site.phone}.`,
          ],
        },
        {
          heading: 'Orders and prices',
          body: [
            'All prices are in Indian Rupees. An order is confirmed once payment succeeds. We may cancel and fully refund an order if an item is out of stock or a price was shown in error.',
          ],
        },
        {
          heading: 'Products',
          body: [
            'Colours on screen may differ slightly from the printed product. Paper and covers are natural materials and small variations are normal.',
          ],
        },
        { heading: 'Shipping, returns and refunds', body: ['See our Shipping Policy and Refund & Cancellation Policy.'] },
        { heading: 'Governing law', body: [`These terms are governed by the laws of India. Courts in ${site.city} have jurisdiction.`] },
      ],
    },
  ]
}
