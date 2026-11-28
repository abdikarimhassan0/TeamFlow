
import { useId } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from './Modal'
import { DANGER_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './buttonStyles'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const messageId = useId()

  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onCancel}
      size="sm"
      role="alertdialog"
      describedBy={messageId}
    >
      <div className="flex flex-col items-center text-center">
        <div
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600"
          aria-hidden="true"
        >
          <Trash2 className="h-6 w-6" />
        </div>
        <p id={messageId} className="text-sm text-slate-600">
          {message}
        </p>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        {/* Cancel gets the initial focus: the safe choice for a destructive action */}
        <button
          type="button"
          onClick={onCancel}
          data-autofocus
          className={`${SECONDARY_BUTTON_CLASS} flex-1`}
        >
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className={`${DANGER_BUTTON_CLASS} flex-1`}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
