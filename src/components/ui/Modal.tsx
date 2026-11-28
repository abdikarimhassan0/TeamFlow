
import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { X } from 'lucide-react'
import { getFocusableElements } from '../../utils/focus'
import { ICON_BUTTON_CLASS } from './buttonStyles'

interface ModalProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'sm' | 'md'
  /** Use 'alertdialog' for confirmations that need an immediate answer */
  role?: 'dialog' | 'alertdialog'
  /** id of an element that describes the dialog (read by screen readers) */
  describedBy?: string
}

export default function Modal({
  isOpen,
  title,
  onClose,
  children,
  size = 'md',
  role = 'dialog',
  describedBy,
}: ModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const lastOutsideFocus = useRef<HTMLElement | null>(null)

  // Always call the latest onClose without re-running the effects below
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Remember the last control used OUTSIDE any dialog (by keyboard or pointer),
  // so focus can return to it when the dialog closes.
  useEffect(() => {
    const remember = (target: EventTarget | null) => {
      if (!(target instanceof Element) || target.closest('[data-modal-dialog]')) return
      const control = target.closest<HTMLElement>('button, a[href], input, select, textarea, [tabindex]')
      if (control) lastOutsideFocus.current = control
    }
    const handleFocusIn = (event: FocusEvent) => remember(event.target)
    const handlePointerDown = (event: PointerEvent) => remember(event.target)

    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined

    // Initial focus: the element marked data-autofocus, else the first control in the body.
    // On touch devices focus the dialog itself so the on-screen keyboard doesn't cover the form.
    const dialog = dialogRef.current
    if (dialog && !dialog.contains(document.activeElement)) {
      const isTouch = window.matchMedia('(pointer: coarse)').matches
      const preferred = dialog.querySelector<HTMLElement>('[data-autofocus]')
      const body = dialog.querySelector<HTMLElement>('[data-modal-body]')
      const firstInBody = body ? getFocusableElements(body)[0] : undefined
      const target = isTouch ? dialog : (preferred ?? firstInBody ?? dialog)
      target.focus()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', handleKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow

      // Return focus to where the user was. If that element is gone (for example the
      // task was deleted), fall back to the main content area.
      const returnTarget = lastOutsideFocus.current
      if (returnTarget && returnTarget.isConnected) {
        returnTarget.focus()
      } else {
        document.getElementById('main-content')?.focus()
      }
    }
  }, [isOpen])

  // Keep Tab and Shift+Tab inside the dialog
  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return

    const dialog = event.currentTarget
    const focusable = getFocusableElements(dialog)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (!first || !last) {
      event.preventDefault()
      dialog.focus()
      return
    }

    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // Children are only mounted while the modal is open, so forms start fresh every time.
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        data-modal-dialog
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className={`relative flex max-h-[92dvh] w-full animate-slide-up flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl outline-none sm:rounded-2xl ${
          size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 id={titleId} className="min-w-0 text-base font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={ICON_BUTTON_CLASS}
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div data-modal-body className="overflow-y-auto overscroll-contain p-5">
          {children}
        </div>
      </div>
    </div>
  )
}
