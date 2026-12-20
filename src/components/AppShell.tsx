import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Header from './Header'
import { Sidebar } from './Sidebar'
import { MobileNavigation } from './MobileNavigation'
import Footer from './Footer'
import { I18nProvider } from '../i18n/I18nProvider'

export function AppShell({ children, devtools }: { children: ReactNode, devtools?: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [mobile, setMobile] = useState(false)
  const trigger = useRef<HTMLElement | null>(null)
  function toggleSidebar() {
    if (mobile && !sidebarOpen && document.activeElement instanceof HTMLElement) {
      trigger.current = document.activeElement
    }
    setSidebarOpen(v => !v)
  }

  useEffect(() => {
    if (!sidebarOpen && trigger.current) {
      trigger.current.focus({ preventScroll: true })
      trigger.current = null
    }
  }, [sidebarOpen])

  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  // Open the sidebar by default on large screens
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    function apply() {
      setMobile(!mq.matches)
      setSidebarOpen(mq.matches)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  return (
    <I18nProvider>
      <div className="ui-shell min-h-screen">
        {/* Full-width header: logo + menu button stay top-left
            and do not shift into content when the sidebar opens. */}
        <div className="contents" inert={mobile && sidebarOpen}>
          <Header onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} />
        </div>
        <Sidebar open={sidebarOpen} onClose={closeSidebar} />
        <div
          inert={mobile && sidebarOpen}
          className={
            'flex min-h-[calc(100vh-3.5rem)] flex-col transition-[margin] duration-200 ' +
            (sidebarOpen ? 'lg:ml-64' : 'lg:ml-0')
          }
        >
          <div className="flex-1">{children}</div>
          <Footer />
          <MobileNavigation onChannels={toggleSidebar} />
        </div>
        {!mobile && devtools}
      </div>
    </I18nProvider>
  )
}
