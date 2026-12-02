import { useMemo, useState } from 'react'
import { SearchX, SlidersHorizontal, X } from 'lucide-react'
import { CATEGORIES } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import ProductCard from './ProductCard.jsx'

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function ProductsSection({ category, onCategory, sort, onSort, query, onSearch }) {
  const { catalog } = useShop()
  const brands = [...new Set(catalog.map(product => product.brand))].sort()
  const [brand,setBrand] = useState('todas')
  const [minPrice,setMinPrice] = useState('0')
  const [visibleCount,setVisibleCount] = useState(12)
  const [maxPrice,setMaxPrice] = useState('todos')
  const [minRating,setMinRating] = useState('todas')
  const list = useMemo(() => {
    let items = catalog.filter((p) => !p.hidden)
    if (category !== 'todos') items = items.filter((p) => p.category === category)
    if (brand !== 'todas') items = items.filter((p) => p.brand === brand)
    items = items.filter(p => p.price >= Number(minPrice))
    if (maxPrice !== 'todos') items = items.filter((p) => p.price <= Number(maxPrice))
    if (minRating !== 'todas') items = items.filter((p) => p.rating >= Number(minRating))
    if (query.trim()) {
      const q = norm(query.trim())
      items = items.filter((p) =>
        norm(`${p.name} ${p.category} ${CATEGORIES.find((c) => c.id === p.category)?.label ?? ''} ${p.tag ?? ''}`).includes(q)
      )
    }
    const sorted = [...items]
    if (sort === 'menor') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'maior') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'vendidos') sorted.sort((a,b) => b.reviews-a.reviews)
    if (sort === 'avaliacao') sorted.sort((a, b) => b.rating - a.rating)
    return sorted
  }, [category, sort, query, brand, maxPrice, minRating, minPrice, catalog])

  return (
    <section className="section" id="produtos">
      <div className="container">
        <header className="section__head">
          <div>
            <span className="eyebrow">SELEÇÃO REDLINE</span>
            <h2 className="section__title">DESTAQUES DA <span>SEMANA</span></h2>
          </div>
          <label className="select">
            <SlidersHorizontal size={16} />
            <span className="sr-only">Ordenar por</span>
            <select value={sort} onChange={(e) => onSort(e.target.value)}>
              <option value="relevancia">Relevância</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
              <option value="vendidos">Mais vendidos (popularidade)</option>
              <option value="avaliacao">Melhor avaliação</option>
            </select>
          </label>
        </header>

        <div className="chips" role="tablist" aria-label="Filtrar por categoria">
          {[{ id: 'todos', short: 'Todos' }, ...CATEGORIES].map((c) => (
            <button key={c.id} role="tab" aria-selected={category === c.id} className={`chip ${category === c.id ? 'is-active' : ''}`} onClick={() => onCategory(c.id)}>
              {c.short}
            </button>
          ))}
        </div>

        <div className="catalog-filters">
          <label>MARCA<select value={brand} onChange={e=>setBrand(e.target.value)}><option value="todas">Todas as marcas</option>{brands.map(value => <option key={value}>{value}</option>)}</select></label>
          <label>PREÇO MÍNIMO<select value={minPrice} onChange={e=>setMinPrice(e.target.value)}><option value="0">Qualquer preço</option><option value="100">R$ 100</option><option value="300">R$ 300</option><option value="500">R$ 500</option></select></label><label>PREÇO MÁXIMO<select value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}><option value="todos">Qualquer preço</option><option value="200">Até R$ 200</option><option value="400">Até R$ 400</option><option value="700">Até R$ 700</option><option value="1000">Até R$ 1.000</option></select></label>
          <label>AVALIAÇÃO<select value={minRating} onChange={e=>setMinRating(e.target.value)}><option value="todas">Todas</option><option value="4.5">4,5 estrelas ou mais</option><option value="4.8">4,8 estrelas ou mais</option></select></label>
        <button className="link-btn" onClick={()=>{setBrand('todas');setMinPrice('0');setMaxPrice('todos');setMinRating('todas');onSearch('');onCategory('todos');onSort('relevancia');setVisibleCount(12)}}>Limpar filtros</button></div>
        <p className="catalog-count" aria-live="polite">{list.length} produtos encontrados</p>

        {query.trim() && (
          <p className="results-note">
            {list.length} resultado(s) para <b>“{query}”</b>
            <button onClick={() => onSearch('')}><X size={14} /> limpar</button>
          </p>
        )}

        {list.length ? (
          <div className="grid catalog-grid" key={JSON.stringify([category, sort, query, brand, maxPrice, minRating, minPrice, catalog])}>
            {list.slice(0,visibleCount).map((p, i) => (
              <ProductCard key={p.id} product={p} style={{ '--i': i % 8 }} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <SearchX size={40} />
            <h3>Nenhum produto encontrado</h3>
            <p>Tente outro termo ou escolha outra categoria.</p>
            <button className="btn btn--sm" onClick={() => { onSearch(''); onCategory('todos') }}>VER TODOS</button>
          </div>
        )}
        {list.length>visibleCount&&<div className="catalog-more"><button className="btn btn--outline" onClick={()=>setVisibleCount(v=>v+12)}>VER MAIS PRODUTOS · {list.length-visibleCount} restantes</button></div>}
      </div>
    </section>
  )
}
