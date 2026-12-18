import type { AccountAddress } from '#shared/types/shop'

/** WooCommerce's codes for Indian states and union territories. */
const IN_STATES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar',
  CH: 'Chandigarh', CT: 'Chhattisgarh', DD: 'Daman and Diu', DH: 'Dadra and Nagar Haveli and Daman and Diu',
  DN: 'Dadra and Nagar Haveli', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep',
  MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland',
  OD: 'Odisha', OR: 'Odisha', PB: 'Punjab', PY: 'Puducherry', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu',
  TS: 'Telangana', TR: 'Tripura', UK: 'Uttarakhand', UT: 'Uttarakhand', UP: 'Uttar Pradesh', WB: 'West Bengal',
}

/** The address as display lines: street, street 2, "City 411016", "State, Country". Empty parts are dropped. */
export function addressLines(a: AccountAddress): string[] {
  const state = a.country === 'IN' ? (IN_STATES[a.state] ?? a.state) : a.state
  const country = a.country === 'IN' ? 'India' : a.country
  return [
    a.line1,
    a.line2,
    [a.city, a.postcode].filter(Boolean).join(' '),
    [state, country].filter(Boolean).join(', '),
  ].filter(Boolean)
}
