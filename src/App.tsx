import { lazy, Suspense, useRef, useState } from 'react'
import { CartBar } from './components/cart/CartBar'
import { SideDrawer } from './components/cart/SideDrawer'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Hero } from './components/layout/Hero'
import { LocationDialog } from './components/layout/LocationDialog'
import { CategoryBar, type Filter } from './components/menu/CategoryBar'
import { DishDialog } from './components/menu/DishDialog'
import { Menu } from './components/menu/Menu'
import { Toast } from './components/ui/Toast'
import { useRoute } from './lib/router'

// Customers never download the staff view.
const AdminView = lazy(() => import('./admin/AdminView'))

export function App() {
  const { route } = useRoute()
  if (route.name === 'admin') {
    return (
      <Suspense fallback={<div className="min-h-dvh bg-mist" />}>
        <AdminView />
      </Suspense>
    )
  }
  return <Storefront />
}

function Storefront() {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const menuRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const searching = query.trim() !== ''

  /** The list below the sticky bars changes, so start reading it from the top. */
  function showMenuTop() {
    const menu = menuRef.current
    if (menu && menu.getBoundingClientRect().top < 0) menu.scrollIntoView({ block: 'start' })
  }

  function selectFilter(next: Filter) {
    setQuery('')
    setFilter(next)
    showMenuTop()
  }

  function search(next: string) {
    setQuery(next)
    if (next.trim()) showMenuTop()
  }

  return (
    <>
      <Header query={query} onQuery={search} searchRef={searchRef} />
      <main>
        {!searching && <Hero />}
        {/* Zero-height anchor: stays in the flow while the bar below it is stuck. */}
        <span ref={menuRef} className="block xl:scroll-mt-[4.75rem]" aria-hidden />
        <CategoryBar
          active={searching ? null : filter}
          onSelect={selectFilter}
          onSearchClick={() => {
            window.scrollTo({ top: 0 })
            searchRef.current?.focus({ preventScroll: true })
          }}
        />
        {/* At least a screen tall, so a short category never makes the page jump. */}
        <div className="shell min-h-dvh pt-6 sm:pt-8">
          <Menu filter={filter} query={query} onSelect={selectFilter} onQuery={search} />
        </div>
      </main>
      <Footer />
      <CartBar />
      <DishDialog />
      <LocationDialog />
      <SideDrawer />
      <Toast />
    </>
  )
}
