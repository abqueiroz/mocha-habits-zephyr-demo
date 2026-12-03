// From Mocha Habits (frontend/src/components/form-dialog.tsx)
import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@mocha/design-system'
import type { LucideIcon } from 'lucide-react'
import { SHEET_HANDLE_CLASS, SHEET_ON_PHONE_CLASS } from './responsive-classes'

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  size?: 'sm' | 'md' | 'lg' | 'xl'
  title: string
  description?: string
  icon?: LucideIcon
  badge?: ReactNode
  children: ReactNode
}

/**
 * Standard modal layout with a pinned header, scrollable body, and pinned footer
 * so tall forms never overflow or clip against the viewport edges. On phones it
 * is a bottom sheet (see SHEET_ON_PHONE_CLASS).
 */
export function FormDialog({
  open,
  onOpenChange,
  size = 'md',
  title,
  description,
  icon: Icon,
  badge,
  children,
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} size={size}>
      <DialogContent
        size={size}
        className={`max-h-[min(90vh,800px)] gap-0 overflow-hidden rounded-2xl border border-outline-1 p-0 shadow-level-2 ${SHEET_ON_PHONE_CLASS}`}
      >
        <span className={SHEET_HANDLE_CLASS} aria-hidden />
        <DialogHeader
          bordered
          className="shrink-0 bg-surface-2/35 px-5 py-4 sm:px-7 sm:py-5"
        >
          <div className="flex items-start gap-3.5 pr-6">
            {Icon && (
              <span
                className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle/30 text-primary-main ring-1 ring-primary-main/15"
                aria-hidden
              >
                <Icon className="size-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle>{title}</DialogTitle>
                {badge}
              </div>
              {description && (
                <DialogDescription className="mt-1">
                  {description}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

export function FormDialogBody({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 ${className}`}
    >
      {children}
    </div>
  )
}

export function FormDialogFooter({
  leading,
  children,
}: {
  leading?: ReactNode
  children: ReactNode
}) {
  return (
    <DialogFooter
      bordered
      className="shrink-0 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-3 bg-surface-2/25 px-5 py-3.5 sm:px-7 sm:py-4 sm:justify-between"
    >
      <div>{leading}</div>
      <div className="flex flex-wrap items-center justify-end gap-3">{children}</div>
    </DialogFooter>
  )
}

