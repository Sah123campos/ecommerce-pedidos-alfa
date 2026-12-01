import { useCallback, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import ProductsSection from './components/ProductsSection.jsx'
import Categories from './components/Categories.jsx'
import Deals from './components/Deals.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import FavoritesDrawer from './components/FavoritesDrawer.jsx'
import Toast from './components/Toast.jsx'
import ProductModal from './components/ProductModal.jsx'
import Checkout from './components/Checkout.jsx'
import ExperienceSections from './components/ExperienceSections.jsx'
import Collections from './components/Collections.jsx'
import { useShop } from './context/ShopContext.jsx'

const SECTION_BY_TARGET = { home: 'home', promocoes: 'ofertas', produtos: 'produtos', categorias: 'categorias' }

export default function App() {
  const [category, setCategory] = useState('todos')
  const [sort, setSort] = useState('relevancia')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('home')
  const [checkout, setCheckout] = useState(false)
  const { openDrawer } = useShop()

  const scrollTo = (id) => {
    const el = id === 'home' ? document.body : document.getElementById(id)
    if (!el) return
    const top = id === 'home' ? 0 : el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const navigate = useCallback((target) => {
    setActive(target)
    if (SECTION_BY_TARGET[target]) {
      if (target === 'produtos') setActive('')
      scrollTo(SECTION_BY_TARGET[target])
      return
    }
    // alvo é uma categoria: filtra e rola até o catálogo
    setCategory(target)
    setQuery('')
    setTimeout(() => scrollTo('produtos'), 30)
  }, [])

  return (
    <>
      {!checkout && <Navbar active={active} onNavigate={navigate} query={query} onSearch={(q) => { setQuery(q); if (q) setCategory('todos') }} />}
      {checkout ? <Checkout onBack={() => setCheckout(false)} /> : <>
        <main>
          <Hero />
          <ProductsSection category={category} onCategory={setCategory} sort={sort} onSort={setSort} query={query} onSearch={setQuery} />
          <Collections />
          <Categories onSelect={navigate} />
          <Deals />
          <ExperienceSections />
        </main>
        <Footer onNavigate={navigate} />
      </>}
      <CartDrawer onCheckout={() => { openDrawer(null); setCheckout(true) }} />
      <FavoritesDrawer />
      <Toast />
      <ProductModal />
    </>
  )
}
