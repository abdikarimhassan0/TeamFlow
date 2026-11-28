
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Toast, ToastType } from '../../context/ToastContext'
import { ICON_BUTTON_CLASS } from './buttonStyles'

const TOAST_STYLES: Record<ToastType, { icon: LucideIcon; iconClass: string; borderClass: string }> = {
  success: { icon: CircleCheck, iconClass: 'text-emerald-600', borderClass: 'border-l-emerald-500' },
  error: { icon: CircleAlert, iconClass: 'text-rose-600', borderClass: 'border-l-rose-500' },
  info: { icon: Info, iconClass: 'text-indigo-600', borderClass: 'border-l-indigo-500' },
}

interface ToastViewportProps {
  toasts: Toast[]
  onDismiss: (id: number) => void
}

export default function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  const politeToasts = toasts.filter((toast) => toast.type !== 'error')
  const errorToasts = toasts.filter((toast) => toast.type === 'error')

  const renderToast = (toast: Toast) => {
    const { icon: Icon, iconClass, borderClass } = TOAST_STYLES[toast.type]
    return (
      <div
        key={toast.id}
        className={`pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-lg ${borderClass}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />
        <p className="min-w-0 flex-1 text-sm text-slate-700">{toast.message}</p>
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className={`${ICON_BUTTON_CLASS} -my-1.5 -mr-1.5`}
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    )
  }

  // The live regions are always in the page, so screen readers announce anything added to them.
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4">
      <div role="status" aria-live="polite" aria-atomic="false" className="flex w-full flex-col items-end gap-2">
        {politeToasts.map(renderToast)}
      </div>
      <div role="alert" aria-atomic="false" className="flex w-full flex-col items-end gap-2">
        {errorToasts.map(renderToast)}
      </div>
    </div>
  )
}
