
import type { ReactNode } from 'react'

interface PageHeadingProps {
  title: string
  description: string
  /** Small secondary line, for example summary counts */
  meta?: string
  /** Buttons shown on the right (below the text on phones) */
  actions?: ReactNode
}

export default function PageHeading({ title, description, meta, actions }: PageHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
        {meta && <p className="mt-0.5 text-xs text-slate-500">{meta}</p>}
      </div>
      {actions && <div className="w-full shrink-0 sm:w-auto">{actions}</div>}
    </div>
  )
}
