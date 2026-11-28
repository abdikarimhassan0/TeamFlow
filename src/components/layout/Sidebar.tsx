
import { Layers, X } from 'lucide-react'
import { NAV_ITEMS } from '../../navigation'
import type { Page } from '../../navigation'
import { ICON_BUTTON_CLASS } from '../ui/buttonStyles'

interface SidebarProps {
  currentPage: Page
  onNavigate: (page: Page) => void
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  const handleNavigate = (page: Page) => {
    onNavigate(page)
    onClose()
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* When closed on mobile the sidebar is `invisible`, which removes it from the tab order and from screen readers */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-[transform,visibility] duration-200 ease-out lg:visible lg:w-64 lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'visible translate-x-0 shadow-xl' : 'invisible -translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm"
              aria-hidden="true"
            >
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">TeamFlow</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`${ICON_BUTTON_CLASS} lg:hidden`}
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === currentPage
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">TeamFlow v1.0</p>
            <p className="mt-0.5 text-xs text-slate-600">Data is saved in your browser.</p>
          </div>
        </div>
      </aside>
    </>
  )
}
