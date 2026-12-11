import { useEffect, useRef, useState } from 'react'
import { Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import Logo from './Logo.jsx'

const LINKS = [
  { id: 'home', label: 'HOME' },
  { id: 'teclados', label: 'TECLADOS' },
  { id: 'mouses', label: 'MOUSES' },
  { id: 'headsets', label: 'HEADSETS' },
  { id: 'mousepads', label: 'MOUSEPADS' },
  { id: 'microfones', label: 'MICROFONES' },
  { id: 'acessorios', label: 'ACESSÓRIOS' },
  ...(!window.location.hostname.endsWith('.github.io') ? [{ id: 'estoque', label: 'ESTOQUE' }, { id: 'apoiar', label: 'APOIAR' }] : []),
  { id: 'promocoes', label: 'PROMOÇÕES' },
]

export default function Navbar({ active, onNavigate, query, onSearch }) {
  const { cartCount, favorites, openDrawer, catalog } = useShop()
  const [menu, setMenu] = useState(false)
  const [searching, setSearching] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const inputRef = useRef(null)
  const suggestions = query.trim() ? catalog.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())).slice(0,5) : []

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searching) inputRef.current?.focus()
  }, [searching])

  const go = (id) => (e) => {
    e.preventDefault()
    setMenu(false)
    onNavigate(id)
  }

  const submit = (e) => {
    e.preventDefault()
    if (query.trim()) onNavigate('produtos')
    setSearching(false)
  }

  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <div className="container nav__inner">
        <button className="nav__burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Logo onClick={go('home')} />

        <nav className={`nav__links ${menu ? 'is-open' : ''}`} aria-label="Principal">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={go(l.id)}
              className={`${active === l.id ? 'is-active' : ''} ${l.id === 'promocoes' ? 'is-promo' : ''}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button className="icon-btn" onClick={() => setSearching((s) => !s)} aria-label="Pesquisar">
            <Search size={20} />
          </button>
          <button className="icon-btn" onClick={() => openDrawer('favorites')} aria-label={`Favoritos, ${favorites.length} itens`}>
            <Heart key={`favorite-icon-${favorites.length}`} className="nav-feedback" size={20} />
            {favorites.length > 0 && <span className="badge badge--ghost" key={`favorite-count-${favorites.length}`}>{favorites.length}</span>}
          </button>
          <button className="icon-btn" onClick={() => openDrawer('account')} aria-label="Minha conta">
            <User size={20} />
          </button>
          <button className="icon-btn" onClick={() => openDrawer('cart')} aria-label={`Carrinho, ${cartCount} itens`}>
            <ShoppingCart key={`cart-icon-${cartCount}`} className="nav-feedback" size={20} />
            {cartCount > 0 && <span className="badge" key={`cart-count-${cartCount}`}>{cartCount}</span>}
          </button>
        </div>
      </div>

      <div className={`searchbar ${searching ? 'is-open' : ''}`}>
        <form className="container searchbar__form" onSubmit={submit} role="search">
          <Search size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar teclados, mouses, headsets…"
            aria-label="Buscar produtos"
            tabIndex={searching ? 0 : -1}
          />
          {query && (
            <button type="button" className="icon-btn" onClick={() => onSearch('')} aria-label="Limpar busca">
              <X size={18} />
            </button>
          )}
          <button type="submit" className="btn btn--sm" tabIndex={searching ? 0 : -1}>BUSCAR</button>
          {searching && suggestions.length > 0 && <div className="search-suggestions">{suggestions.map(p=><button type="button" key={p.id} onClick={()=>{onSearch(p.name);onNavigate('produtos');setSearching(false)}}><img src={p.image} alt=""/><span>{p.name}</span><small>{p.category}</small></button>)}</div>}
        </form>
      </div>
    </header>
  )
}
