import { useEffect, useRef, useState } from 'react'
import { Heart, ShoppingCart, Check } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { brl, categoryLabel, discountOf } from '../data/products.js'
import ProductImage from './ProductImage.jsx'
import Rating from './Rating.jsx'

const TAG_CLASS = { 'MAIS VENDIDO': 'tag--hot', NOVO: 'tag--new', OFERTA: 'tag--sale' }

export default function ProductCard({ product, style }) {
  const { addToCart, favorites, toggleFavorite, openProduct } = useShop()
  const fav = favorites.includes(product.id)
  const cardRef = useRef(null)
  const [visible,setVisible] = useState(false)
  const [added, setAdded] = useState(false)
  const feedbackTimer = useRef(null)
  useEffect(() => () => clearTimeout(feedbackTimer.current), [])
  const add = () => {
    addToCart(product.id)
    setAdded(true)
    clearTimeout(feedbackTimer.current)
    feedbackTimer.current = setTimeout(() => setAdded(false), 1000)
  }
  useEffect(() => { const el=cardRef.current; if(!el)return; if(!('IntersectionObserver' in window)){setVisible(true);return} const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setVisible(true);observer.disconnect()}},{threshold:.12,rootMargin:'0px 0px -35px 0px'}); observer.observe(el); return ()=>observer.disconnect() }, [])
  const off = discountOf(product)

  return (
    <article ref={cardRef} className={`card ${visible ? 'is-visible' : ''}`} style={style}>
      <div className="card__media">
        {product.tag && <span className={`tag ${TAG_CLASS[product.tag]}`}>{product.tag}</span>}
        <button
          className={`card__fav ${fav ? 'is-on' : ''}`}
          onClick={() => toggleFavorite(product.id)}
          aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          aria-pressed={fav}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <button className="card__view" onClick={() => openProduct(product)} aria-label={`Ver detalhes de ${product.name}`}><ProductImage product={product} /></button>
      </div>
      <div className="card__body">
        <span className="card__cat">{categoryLabel(product.category)}</span>
        <button className="card__name-button" onClick={() => openProduct(product)}><h3 className="card__name">{product.name}</h3></button>
        <Rating value={product.rating} reviews={product.reviews} />
        <div className="card__bottom">
          <div className="price">
            {product.oldPrice && (
              <span className="price__old">
                {brl(product.oldPrice)} <em>-{off}%</em>
              </span>
            )}
            <span className="price__now">{brl(product.price)}</span>
            <span className="price__pix">ou 10x de {brl(product.price / 10)}</span>
          </div>
          <button className={`card__add ${added ? 'is-added' : ''}`} onClick={add} aria-label={`Adicionar ${product.name} ao carrinho`}>
            {added ? <Check size={18} /> : <ShoppingCart size={18} />}
          </button>
        </div>
      </div>
    </article>
  )
}
