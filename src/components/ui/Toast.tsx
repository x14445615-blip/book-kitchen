import { useLayoutEffect, useRef } from 'react'
import { useToast } from '../../store/useToast'

/** A popover, because only the browser's top layer can sit above an open dialog. */
export function Toast() {
  const { message, key } = useToast()
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const popover = ref.current
    // Without popover support the element is simply a fixed box: still visible on the page.
    if (!popover?.showPopover) return
    // Re-opening moves it above a dialog that was opened after it.
    if (popover.matches(':popover-open')) popover.hidePopover()
    if (message) popover.showPopover()
  }, [message, key])

  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className="pointer-events-none fixed inset-x-0 top-auto bottom-[calc(6rem+env(safe-area-inset-bottom))] m-0 w-full justify-center border-0 bg-transparent px-4 py-0 xl:bottom-8 [&:popover-open]:flex"
    >
      {message && (
        <p
          key={key}
          className="animate-rise max-w-md rounded-2xl bg-ink px-5 py-3 text-center text-[15px] font-medium text-white shadow-float"
        >
          {message}
        </p>
      )}
    </div>
  )
}
