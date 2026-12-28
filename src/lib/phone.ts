/** Uzbek phone numbers, stored as nine national digits. */

export const PHONE_LENGTH = 9

/** Accepts anything typed or pasted: "+998 90 123-45-67", "998901234567", "901234567". */
export function phoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length > PHONE_LENGTH && digits.startsWith('998')) digits = digits.slice(3)
  return digits.slice(0, PHONE_LENGTH)
}

/** "901234567" -> "90 123 45 67". Works on partial input too. */
export function formatPhone(digits: string): string {
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(' ')
}
