import { useEffect, useState } from 'react'
import { Flame, ShoppingCart } from 'lucide-react'
import { PRODUCTS, brl, discountOf } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import ProductImage from './ProductImage.jsx'

const pad = (n) => String(n).padStart(2, '0')

function useCountdown() {
  const left = () => {
    const end = new Date()
    end.setHours(23, 59, 59, 999)
    return Math.max(0, end - Date.now())
  }
  const [ms, setMs] = useState(left)
  useEffect(() => {
    const t = setInterval(() => setMs(left()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.floor(ms / 1000)
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
}

export default function Deals() {
  const { addToCart } = useShop()
  const [h, m, s] = useCountdown()
  const deals = PRODUCTS.filter((p) => p.oldPrice)
    .sort((a, b) => b.oldPrice - b.price - (a.oldPrice - a.price))
    .slice(0, 5)

  return (
    <section className="section deals" id="ofertas">
      <div className="container">
        <header className="section__head">
          <div>
            <span className="eyebrow eyebrow--hot"><Flame size={14} /> TEMPO LIMITADO</span>
            <h2 className="section__title">OFERTAS <span>IMPERDÍVEIS</span></h2>
          </div>
          <div className="countdown" aria-label="Tempo restante">
            <span>ENCERRA EM</span>
            <b>{pad(h)}</b>:<b>{pad(m)}</b>:<b>{pad(s)}</b>
          </div>
        </header>

        <div className="deals__grid">
          {deals.map((p, i) => (
            <article key={p.id} className={`deal ${i === 0 ? 'deal--lead' : ''}`}>
              <span className="deal__off">-{discountOf(p)}%</span>
              <div className="deal__media"><ProductImage product={p} /></div>
              <div className="deal__body">
                <h3>{p.name}</h3>
                <div className="deal__prices">
                  <s>{brl(p.oldPrice)}</s>
                  <strong>{brl(p.price)}</strong>
                  <small>Economize {brl(p.oldPrice - p.price)}</small>
                </div>
                <button className="btn btn--sm" onClick={() => addToCart(p.id)}>
                  <ShoppingCart size={16} /> APROVEITAR
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
