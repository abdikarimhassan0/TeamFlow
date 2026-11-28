
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import { NAV_ITEMS } from '../../navigation'
import type { Page } from '../../navigation'
import { getFocusableElements } from '../../utils/focus'

/** Matches Tailwind's `lg` breakpoint, where the sidebar becomes permanently visible */
const DESKTOP_QUERY = '(min-width: 1024px)'

interface AppLayoutProps {
  currentPage: Page
  onNavigate: (page: Page) => void
  children: ReactNode
}

export default function AppLayout({ currentPage, onNavigate, children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const previousPage = useRef(currentPage)
  const wasSidebarOpen = useRef(false)
  const menuTrigger = useRef<HTMLElement | null>(null)
  const current = NAV_ITEMS.find((item) => item.id === currentPage) ?? NAV_ITEMS[0]

  const openSidebar = () => {
    menuTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSidebarOpen(true)
  }

  const closeSidebar = () => setSidebarOpen(false)

  // Each page gets its own browser tab title
  useEffect(() => {
    document.title = `${current.label} | TeamFlow`
  }, [current.label])

  // Mobile drawer focus: move focus into it when it opens, back to the menu button when it closes
  useEffect(() => {
    if (sidebarOpen) {
      const sidebar = document.getElementById('app-sidebar')
      if (sidebar) getFocusableElements(sidebar)[0]?.focus()
    } else if (wasSidebarOpen.current) {
      menuTrigger.current?.focus()
    }
    wasSidebarOpen.current = sidebarOpen
  }, [sidebarOpen])

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!sidebarOpen) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  // If the window grows to desktop width while the drawer is open, close it
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setSidebarOpen(false)
    }
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [])

  // After navigating, move focus to the main content so keyboard and screen reader users land on the new page.
  // Declared after the drawer effect so it wins when both run in the same update.
  useEffect(() => {
    if (previousPage.current === currentPage) return
    previousPage.current = currentPage
    mainRef.current?.focus()
  }, [currentPage])

  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-indigo-700 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* While the mobile drawer is open, the page behind it is inert (not focusable or readable) */}
      <div className="lg:pl-64" inert={sidebarOpen}>
        <Header
          title={current.label}
          description={current.description}
          menuExpanded={sidebarOpen}
          onMenuClick={openSidebar}
        />
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8"
        >
          <div key={currentPage} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
