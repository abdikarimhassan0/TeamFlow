
import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ToastContext } from './ToastContext'
import type { Toast, ToastType } from './ToastContext'
import ToastViewport from '../components/ui/ToastViewport'

// Errors stay longer because they usually need to be read and acted on
const TOAST_DURATION_MS: Record<ToastType, number> = {
  success: 4000,
  info: 6000,
  error: 8000,
}
const MAX_VISIBLE_TOASTS = 4

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = nextId.current
      nextId.current += 1
      setToasts((current) => [...current, { id, type, message }].slice(-MAX_VISIBLE_TOASTS))
      window.setTimeout(() => dismissToast(id), TOAST_DURATION_MS[type])
    },
    [dismissToast],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}
