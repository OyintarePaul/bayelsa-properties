// WhatsApp needs digits only, with the country code. Nigerian numbers that
// start with 0 are converted to 234 (e.g. 0803 123 4567 -> 2348031234567).
export function whatsappHref(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `234${digits.slice(1)}`
  return `https://wa.me/${digits}`
}

export function phoneHref(raw: string): string {
  return `tel:${raw.replace(/[^\d+]/g, '')}`
}
