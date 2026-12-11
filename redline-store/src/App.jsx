import { useCallback, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import StockList from './components/StockList.jsx'
import ProductsSection from './components/ProductsSection.jsx'
import Categories from './components/Categories.jsx'
import Deals from './components/Deals.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import AccountDrawer from './components/AccountDrawer.jsx'
import FavoritesDrawer from './components/FavoritesDrawer.jsx'
import Toast from './components/Toast.jsx'
import ProductModal from './components/ProductModal.jsx'
import Checkout from './components/Checkout.jsx'
import ExperienceSections from './components/ExperienceSections.jsx'
import DonationSection from './components/DonationSection.jsx'
import Collections from './components/Collections.jsx'
import { useShop } from './context/ShopContext.jsx'

const SECTION_BY_TARGET = { home: 'home', promocoes: 'ofertas', produtos: 'produtos', categorias: 'categorias', estoque: 'estoque', apoiar: 'apoiar' }

export default function App() {
  const [category, setCategory] = useState('todos')
  const [sort, setSort] = useState('relevancia')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('home')
  const [stockRevision, setStockRevision] = useState(0)
  const [checkout, setCheckout] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const transitionTimer = useRef(null)
  useEffect(() => () => clearTimeout(transitionTimer.current), [])
  const changePage = (next) => {
    clearTimeout(transitionTimer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setLeaving(false); setCheckout(next); return }
    setLeaving(true)
    transitionTimer.current = setTimeout(() => { setCheckout(next); setLeaving(false) }, 150)
  }
  const { openDrawer } = useShop()
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[checkout])
  useEffect(()=>{
    if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const nodes=[...document.querySelectorAll('main > section:not(.hero), main > section .section__head')]
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal-in');observer.unobserve(e.target)}}),{threshold:.06})
    nodes.forEach(n=>{n.classList.add('reveal-ready');observer.observe(n)})
    return()=>observer.disconnect()
  },[checkout])

  const scrollTo = (id) => {
    const el = id === 'home' ? document.body : document.getElementById(id)
    if (!el) return
    const top = id === 'home' ? 0 : el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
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
      <div className={`page-shell ${leaving ? 'page-shell--exit' : ''}`} key={checkout ? 'checkout' : 'store'}>
      {!checkout && <Navbar active={active} onNavigate={navigate} query={query} onSearch={(q) => { setQuery(q); if (q) setCategory('todos') }} />}
      {checkout ? <Checkout onBack={() => changePage(false)} /> : <>
        <main>
          <Hero onBrowse={()=>navigate('produtos')} />
          <Categories onSelect={navigate} />
          <ProductsSection category={category} onCategory={setCategory} sort={sort} onSort={setSort} query={query} onSearch={setQuery} />
          {!window.location.hostname.endsWith('.github.io') && <section className="section" id="estoque">
            <div className="container">
              <header className="section__head">
                <h2 className="section__title">Estoque <span>de produtos</span></h2>
              </header>
              <div className="stock-overview">
                <div><h3>Produtos da loja</h3><StockList origem="catalog" revision={stockRevision} /></div>
                <div><h3>Demonstração Java</h3><StockList revision={stockRevision} /></div>
              </div>
            </div>
          </section>}
          <Collections />
          <Deals />
          <ExperienceSections />
          {!window.location.hostname.endsWith('.github.io') && <DonationSection />}
        </main>
        <Footer onNavigate={navigate} />
      </>}
      </div>
      <CartDrawer onCheckout={() => { openDrawer(null); changePage(true) }} />
      <FavoritesDrawer />
      <AccountDrawer onStockChange={() => setStockRevision(revision => revision + 1)} />
      <Toast />
      <ProductModal />
    </>
  )
}
