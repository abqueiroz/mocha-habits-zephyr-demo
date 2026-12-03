// From Mocha Habits (frontend/src/components/delete-dialog.tsx)
import type { ReactNode } from 'react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@mocha/design-system'
import { Trash2 } from 'lucide-react'
import { SHEET_HANDLE_CLASS, SHEET_ON_PHONE_CLASS } from './responsive-classes'
import { useT } from '@mocha-demo/messages'

interface DeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** Defaults to a trash can. Pass another icon for actions like leaving. */
  icon?: ReactNode
  loading?: boolean
  onConfirm: () => void
}

/**
 * Asks a person to confirm a destructive action, such as deleting or leaving.
 * While the action runs the dialog stays open, so it can't be dismissed halfway.
 */
export function DeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  icon = <Trash2 className="size-6" aria-hidden />,
  loading = false,
  onConfirm,
}: DeleteDialogProps) {
  const t = useT('components')
  const handleOpenChange = (next: boolean) => {
    if (loading) return
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={`gap-0 overflow-hidden sm:max-w-md ${SHEET_ON_PHONE_CLASS}`}
      >
        <span className={SHEET_HANDLE_CLASS} aria-hidden />
        <div className="flex flex-col items-center gap-4 px-6 pt-6 pb-6 text-center sm:pt-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-error-subtle text-error-main">
            {icon}
          </div>
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-center text-xl leading-tight font-semibold">
              {title}
            </DialogTitle>
            <DialogDescription className="text-center text-sm leading-relaxed">
              {description}
            </DialogDescription>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-outline-1 bg-surface-2 px-6 py-4 sm:flex-row">
          <Button
            type="button"
            variant="outlined-secondary"
            className="w-full sm:flex-1"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel ?? t('deleteDialog.cancel')}
          </Button>
          <Button
            type="button"
            variant="error"
            className="w-full sm:flex-1"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
