import { randomUUID } from 'node:crypto'
import { ALL_PRODUCTS } from '../src/data/products.js'
import { priceSummary, storeCoupon } from '../src/data/pricing.js'
import { db } from './db.js'

const catalog = new Map(ALL_PRODUCTS.map(product => [product.id, product]))
const findProduct = db.prepare('SELECT name, price_cents FROM products WHERE id = ?')

export function checkout(req, res) {
  const { items, coupon, confirm } = req.body ?? {}
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Adicione produtos ao carrinho.' })
  }
  if (coupon !== '' && coupon !== storeCoupon) {
    return res.status(400).json({ error: 'Cupom inválido.' })
  }

  const pricedItems = []
  const seen = new Set()
  for (const item of items) {
    const { id, qty } = item ?? {}
    if (typeof id !== 'string' || seen.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return res.status(400).json({ error: 'Revise as quantidades do carrinho.' })
    }
    seen.add(id)
    const fixed = catalog.get(id)
    const product = fixed
      ? { name: fixed.name, price_cents: Math.round(fixed.price * 100) }
      : findProduct.get(id)
    if (!product) return res.status(400).json({ error: 'Há um produto indisponível no carrinho.' })
    pricedItems.push({ id, qty, name: product.name, lineCents: product.price_cents * qty })
  }

  const quote = priceSummary(pricedItems, coupon)
  if (confirm === true) return res.json({ quote, orderId: `RL-${randomUUID()}` })
  res.json({ quote })
}
