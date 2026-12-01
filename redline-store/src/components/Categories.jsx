import { ArrowUpRight } from 'lucide-react'
import { CATEGORIES, PRODUCTS } from '../data/products.js'

export default function Categories({ onSelect }) {
  return (
    <section className="section section--alt" id="categorias">
      <div className="container">
        <header className="section__head">
          <div>
            <span className="eyebrow">EXPLORE</span>
            <h2 className="section__title">NAVEGUE POR <span>CATEGORIA</span></h2>
          </div>
        </header>

        <div className="cats">
          {CATEGORIES.map((c) => {
            const count = PRODUCTS.filter((p) => p.category === c.id).length
            return (
              <button key={c.id} className="cat" onClick={() => onSelect(c.id)}>
                <img
                  className={c.blend ? 'is-blend' : c.contain ? 'is-contain' : ''}
                  src={c.image}
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: c.position }}
                />
                <span className="cat__shade" />
                <span className="cat__info">
                  <strong>{c.label}</strong>
                  <small>{count} produtos</small>
                </span>
                <span className="cat__arrow"><ArrowUpRight size={18} /></span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
