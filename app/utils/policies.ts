import type { Site } from '~/composables/useSite'

/**
 * Draft policy text. Fill in every [BRACKETED] value, keep the numbers the
 * same as in your Shopify policy settings, and have them reviewed before launch.
 */
export interface Policy {
  slug: string
  title: string
  summary: string[]
  sections: { heading: string; body: string[] }[]
}

export function getPolicies(site: Site): Policy[] {
  return [
    {
      slug: 'shipping',
      title: 'Shipping Policy',
      summary: [
        `We deliver within ${site.deliveryState} for now.`,
        `Orders are dispatched in ${site.dispatchDays} working days.`,
        `Delivery takes ${site.deliveryDays} working days after dispatch.`,
        'Shipping is free on every order.',
      ],
      sections: [
        {
          heading: 'Where we deliver',
          body: [`We currently deliver to addresses within ${site.deliveryState}, India. India-wide delivery is coming soon.`],
        },
        {
          heading: 'Dispatch and delivery times',
          body: [
            `Every order is packed by hand and dispatched within ${site.dispatchDays} working days of payment.`,
            `Our courier partners usually deliver within ${site.deliveryDays} working days after dispatch. You will receive tracking details by email and WhatsApp once your order ships.`,
          ],
        },
        {
          heading: 'Shipping charges',
          body: [
            'Shipping is free on every order, with no minimum order value.',
          ],
        },
        { heading: 'Questions', body: [`Write to ${site.email} or message us on Instagram @${site.instagram}.`] },
      ],
    },
    {
      slug: 'refund',
      title: 'Refund & Cancellation Policy',
      summary: [
        `Received a damaged or wrong item? Tell us within ${site.returnDays} days of delivery with a photo.`,
        'We’ll send a replacement or a full refund.',
        `Unused items in original packaging can be returned within ${site.returnDays} days.`,
        `Refunds reach your original payment method in ${site.refundDays} working days.`,
      ],
      sections: [
        {
          heading: 'Damaged or wrong items',
          body: [
            `If your order arrives damaged or you received the wrong item, write to ${site.email} within ${site.returnDays} days of delivery with your order number and a photo. We will send a replacement or a full refund, at your choice.`,
          ],
        },
        {
          heading: 'Returns',
          body: [
            `You can return unused items in their original packaging within ${site.returnDays} days of delivery. Return shipping is [PAID BY CUSTOMER / FREE]. Written-in or personalised items cannot be returned.`,
          ],
        },
        {
          heading: 'Cancellations',
          body: [
            'You can cancel any time before your order is dispatched for a full refund. Once shipped, an order can’t be cancelled, but it can be returned as above.',
          ],
        },
        {
          heading: 'Refunds',
          body: [
            `Approved refunds are sent to your original payment method (UPI, card or net banking) within ${site.refundDays} working days.`,
          ],
        },
      ],
    },
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      summary: [],
      sections: [
        {
          heading: 'What we collect',
          body: [
            'When you place an order we collect your name, email, phone number and delivery address. Payments are processed by Razorpay; we never see or store your card or UPI details.',
            'We use Google Analytics to understand how visitors use this website, such as which pages are viewed and how people find us. It uses cookies and collects anonymous usage data, not your name or contact details. You can opt out with Google’s browser add-on at tools.google.com/dlpage/gaoptout.',
          ],
        },
        {
          heading: 'How we use it',
          body: [
            'We use your details only to deliver your order, send order updates, and answer your questions. If you opt in, we may send you news about new products. We never sell your data.',
          ],
        },
        {
          heading: 'Who we share it with',
          body: [
            'Your details are shared only with the services needed to run the store: WooCommerce (orders), Razorpay (payments) and our courier partner (delivery).',
          ],
        },
        { heading: 'Your choices', body: [`To see, correct or delete your data, write to ${site.email}.`] },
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
