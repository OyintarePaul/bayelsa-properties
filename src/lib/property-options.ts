export const LGA_OPTIONS = [
  { value: 'brass', label: 'Brass' },
  { value: 'ekeremor', label: 'Ekeremor' },
  { value: 'kolokuma-opokuma', label: 'Kolokuma/Opokuma' },
  { value: 'nembe', label: 'Nembe' },
  { value: 'ogbia', label: 'Ogbia' },
  { value: 'sagbama', label: 'Sagbama' },
  { value: 'southern-ijaw', label: 'Southern Ijaw' },
  { value: 'yenagoa', label: 'Yenagoa' },
] as const

export const TYPE_OPTIONS = [
  { value: 'land', label: 'Land' },
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'commercial', label: 'Commercial' },
] as const

export const LISTING_TYPE_OPTIONS = [
  { value: 'sale', label: 'For sale' },
  { value: 'rent', label: 'For rent' },
] as const

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined,
): string {
  return options.find((o) => o.value === value)?.label ?? ''
}

const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

export function formatNaira(amount: number): string {
  return naira.format(amount)
}
