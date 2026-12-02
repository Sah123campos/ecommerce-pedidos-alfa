import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { getProduct } from '../data/products.js'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const [cart, setCart] = useLocalStorage('redline:cart', []) // [{id, qty}]
  const [favorites, setFavorites] = useLocalStorage('redline:favorites', []) // [id]
  const [couponOn,setCouponOn] = useState(false)
  const [drawer, setDrawer] = useState(null) // 'cart' | 'favorites' | null
  const [toast, setToast] = useState(null)
  const [detailProduct, setDetailProduct] = useState(null)

  const notify = useCallback((message) => {
    const id = Date.now()
    setToast({ id, message })
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2600)
  }, [])

  const addToCart = useCallback(
    (id, qty = 1, { open = false } = {}) => {
      setCart((prev) => {
        const found = prev.find((i) => i.id === id)
        if (found) return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, 20) } : i))
        return [...prev, { id, qty }]
      })
      const p = getProduct(id)
      if (open) setDrawer('cart')
      else if (p) notify(`${p.name} adicionado ao carrinho`)
    },
    [setCart, notify]
  )

  const setQty = useCallback(
    (id, qty) =>
      setCart((prev) =>
        qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, 20) } : i))
      ),
    [setCart]
  )

  const removeFromCart = useCallback((id) => setCart((prev) => prev.filter((i) => i.id !== id)), [setCart])
  const clearCart = useCallback(() => {setCart([]);setCouponOn(false)}, [setCart])

  const toggleFavorite = useCallback(
    (id) => {
      setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]))
    },
    [setFavorites]
  )

  const cartItems = useMemo(
    () => cart.map((i) => ({ ...i, product: getProduct(i.id) })).filter((i) => i.product),
    [cart]
  )
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)
  const cartTotal = cartItems.reduce((s, i) => s + i.qty * i.product.price, 0)

  const value = {
    cartItems, cartCount, cartTotal, couponOn, setCouponOn, addToCart, setQty, removeFromCart, clearCart,
    favorites, toggleFavorite,
    drawer, openDrawer: setDrawer, closeDrawer: () => setDrawer(null),
    detailProduct, openProduct: setDetailProduct, closeProduct: () => setDetailProduct(null),
    toast, notify,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)
