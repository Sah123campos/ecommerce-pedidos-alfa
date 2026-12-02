import { useEffect, useState } from 'react'
import { X, ShoppingCart, Heart, ShieldCheck, Truck, Minus, Plus, Star } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { brl, categoryLabel, HERO_VARIANTS } from '../data/products.js'
import ProductImage from './ProductImage.jsx'

export default function ProductModal() {
  const { detailProduct: selected, openProduct, closeProduct, addToCart, favorites, toggleFavorite } = useShop()
  const [lastProduct, setLastProduct] = useState(selected)
  const p = selected || lastProduct
  useEffect(() => {
    if (selected) { setLastProduct(selected); return }
    const timer = setTimeout(() => setLastProduct(null), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160)
    return () => clearTimeout(timer)
  }, [selected])
  const [qty, setQty] = useState(1)
  useEffect(() => { setQty(1) }, [p?.id])
  useEffect(() => {
    if (!selected) return
    const key = (e) => e.key === 'Escape' && closeProduct()
    document.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [selected, closeProduct])
  if (!p) return null
  return <div className={`product-modal-backdrop ${selected ? '' : 'is-closing'}`} inert={!selected} onMouseDown={(e) => e.target === e.currentTarget && closeProduct()}>
    <section className="product-modal" role="dialog" aria-modal="true" aria-label={p.name}>
      <button aria-label="Fechar detalhes" className="icon-btn product-modal__close" onClick={closeProduct}><X /></button>
      <div className="product-modal__visual"><ProductImage key={p.id} product={p} />{(p.id.startsWith('hero-')||p.id==='kb-magma-65')&&<div className="modal-variants" aria-label="Outros modelos do Magma">{HERO_VARIANTS.map(v=><button key={v.id} className={p.id===v.id?'selected':''} onClick={()=>openProduct(v)} aria-pressed={p.id===v.id}><img src={v.image} alt=""/><span>{v.variant}</span></button>)}</div>}</div>
      <div className="product-modal__info">
        <span className="eyebrow">{categoryLabel(p.category)} · {p.brand || 'REDLINE'}</span>
        <h2>{p.name}</h2>
        <div className="product-modal__rating"><Star size={16} fill="currentColor" /> {p.rating} <span>({p.reviews} avaliações)</span></div>
        <p>{p.description}</p>
        <strong className="product-modal__price">{brl(p.price)}</strong>
        <small>ou 10x de {brl(p.price / 10)} sem juros</small>
        <h3>ESPECIFICAÇÕES</h3>
        <ul>{(p.specs || []).map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="product-modal__actions">
          <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14}/></button><b>{qty}</b><button onClick={() => setQty(Math.min(20, qty + 1))}><Plus size={14}/></button></div>
          <button className="btn" onClick={() => { addToCart(p.id, qty); closeProduct() }}><ShoppingCart size={17}/> ADICIONAR AO CARRINHO</button>
          <button className={`icon-btn ${favorites.includes(p.id) ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(p.id)}><Heart fill={favorites.includes(p.id) ? 'currentColor' : 'none'}/></button>
        </div>
        <div className="product-modal__trust"><span><Truck size={16}/> Frete grátis acima de R$ 299</span><span><ShieldCheck size={16}/> 12 meses de garantia</span></div>
      </div>
    </section>
  </div>
}
