import { Check } from 'lucide-react'

export function SelectedMark({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-subtle px-1.5 py-0.5 text-[10px] font-bold text-primary-main">
      <Check className="size-3" aria-hidden />
      {label}
    </span>
  )
}
