import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react'
import { formatPhone, phoneDigits } from '../../lib/phone'

interface PhoneInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  /** National digits only. */
  value: string
  onChange: (digits: string) => void
}

/** Formats while typing and keeps the caret where the person is editing. */
export function PhoneInput({ value, onChange, className = '', ...rest }: PhoneInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  /** Digits to the left of the caret after the last edit. */
  const caretDigits = useRef<number | null>(null)
  const formatted = formatPhone(value)

  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || caretDigits.current === null) return
    let position = 0
    for (let seen = 0; position < formatted.length && seen < caretDigits.current; position += 1) {
      if (formatted[position] !== ' ') seen += 1
    }
    input.setSelectionRange(position, position)
    caretDigits.current = null
  })

  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center"
      >
        +998
      </span>
      <input
        {...rest}
        ref={inputRef}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="90 123 45 67"
        value={formatted}
        onChange={(event) => {
          const input = event.target
          const digits = phoneDigits(input.value)
          const before = input.value.slice(0, input.selectionStart ?? input.value.length)
          const pasted = before.replace(/\D/g, '').length
          caretDigits.current = Math.min(pasted, digits.length)
          onChange(digits)
        }}
        className={`field pl-16 ${className}`}
      />
    </div>
  )
}
