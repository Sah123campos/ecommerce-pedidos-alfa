import { Heart, ShoppingCart, X } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { ALL_PRODUCTS, brl } from '../data/products.js'
import Drawer from './Drawer.jsx'
import ProductImage from './ProductImage.jsx'

export default function FavoritesDrawer() {
  const { drawer, closeDrawer, favorites, toggleFavorite, addToCart } = useShop()
  const items = favorites.map((id) => ALL_PRODUCTS.find((p) => p.id === id)).filter(Boolean)

  return (
    <Drawer open={drawer === 'favorites'} title={`FAVORITOS${items.length ? ` (${items.length})` : ''}`} onClose={closeDrawer}>
      {items.length === 0 ? (
        <div className="empty empty--drawer">
          <Heart size={44} />
          <h3>Nenhum favorito ainda</h3>
          <p>Toque no coração dos produtos para salvá-los aqui.</p>
          <button className="btn btn--sm" onClick={closeDrawer}>EXPLORAR</button>
        </div>
      ) : (
        <ul className="lines">
          {items.map((p) => (
            <li key={p.id} className="line">
              <div className="line__img"><ProductImage product={p} /></div>
              <div className="line__info">
                <strong>{p.name}</strong>
                <span>{brl(p.price)}</span>
                <button className="btn btn--sm btn--outline" onClick={() => addToCart(p.id)}>
                  <ShoppingCart size={14} /> ADICIONAR
                </button>
              </div>
              <div className="line__side">
                <button className="icon-btn" onClick={() => toggleFavorite(p.id)} aria-label="Remover dos favoritos"><X size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}
