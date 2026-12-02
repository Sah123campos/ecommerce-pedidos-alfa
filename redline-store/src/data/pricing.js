export const freeShippingCents = 29900
export const storeCoupon = 'REDLINE10'

export function priceSummary(items, coupon) {
  const subtotalCents = items.reduce((sum, item) => sum + item.lineCents, 0)
  const shippingCents = subtotalCents >= freeShippingCents ? 0 : 1990
  const discountCents = coupon === storeCoupon ? Math.round(subtotalCents / 10) : 0
  return {
    items,
    subtotalCents,
    shippingCents,
    discountCents,
    totalCents: subtotalCents + shippingCents - discountCents,
  }
}
