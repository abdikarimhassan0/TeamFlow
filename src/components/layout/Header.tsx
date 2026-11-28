import { useEffect, useState } from 'react'
import { Menu, User } from 'lucide-react'
import { toDateKey } from '../../utils/dateUtils'

interface HeaderProps {
  title: string
  description: string
  /** True while the mobile navigation drawer is open */
  menuExpanded: boolean
  onMenuClick: () => void
}

export default function Header({ title, description, menuExpanded, onMenuClick }: HeaderProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => window.clearInterval(timer)
  }, [])

  const todayText = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200 lg:hidden"
          aria-label="Open navigation menu"
          aria-expanded={menuExpanded}
          aria-controls="app-sidebar"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold leading-tight text-slate-900">{title}</h1>
          <p className="hidden truncate text-xs text-slate-600 sm:block">{description}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <time dateTime={toDateKey(now)} className="hidden text-sm text-slate-600 md:block">
          {todayText}
        </time>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700"
          aria-hidden="true"
        >
          <User className="h-5 w-5" />
        </div>
      </div>
    </header>
  )
}