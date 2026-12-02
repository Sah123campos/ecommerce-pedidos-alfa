import { useState } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { brl } from '../data/products.js'
import { freeShippingCents, priceSummary, storeCoupon } from '../data/pricing.js'
import Drawer from './Drawer.jsx'
import ProductImage from './ProductImage.jsx'

const FREE_SHIPPING = freeShippingCents / 100

export default function CartDrawer({ onCheckout }) {
  const { drawer, closeDrawer, cartItems, cartTotal, cartCount, setQty, removeFromCart, clearCart, notify, couponOn, setCouponOn } = useShop()
  const [coupon,setCoupon] = useState('')
  const { shippingCents, totalCents } = priceSummary(
    cartItems.map(({ qty, product }) => ({ lineCents: Math.round(product.price * 100) * qty })),
    couponOn ? storeCoupon : '',
  )
  const shipping = shippingCents / 100
  const total = totalCents / 100
  const [cep,setCep] = useState('')
  const [freight,setFreight] = useState(null)
  const missing = Math.max(0, FREE_SHIPPING - cartTotal)
  const pct = Math.min(100, (cartTotal / FREE_SHIPPING) * 100)



  return (
    <Drawer
      open={drawer === 'cart'}
      title={`CARRINHO${cartCount ? ` (${cartCount})` : ''}`}
      onClose={closeDrawer}
      footer={
        cartItems.length > 0 && (
          <>
            <div className="cart-freight"><label htmlFor="cart-cep">CALCULAR FRETE POR CEP</label><div><input id="cart-cep" value={cep} onChange={e=>{setCep(e.target.value);setFreight(null)}} placeholder="00000-000" maxLength={9}/><button onClick={()=>setFreight(cep.replace(/\D/g,'').length===8?shipping:null)}>CALCULAR</button></div>{freight!==null&&<small>{shipping===0?'Frete grátis para este pedido':`Frete estimado: ${brl(shipping)}`}</small>}</div>
            <div className="drawer__total"><span>Subtotal</span><strong>{brl(cartTotal)}</strong></div>
            <div className="coupon-field"><input aria-label="Cupom" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Cupom REDLINE10"/><button onClick={()=>{const ok=coupon.trim().toUpperCase()===storeCoupon;setCouponOn(ok);notify(ok?'Cupom aplicado':'Cupom inválido')}}>APLICAR</button></div>
            {couponOn&&<small className="coupon-ok">Desconto de 10% aplicado</small>}
            <div className="drawer__total"><span>Total estimado</span><strong>{brl(total)}</strong></div><small>ou 10x de {brl(total / 10)} sem juros · frete simulado</small>
            <button className="btn btn--block" onClick={onCheckout}>FINALIZAR COMPRA</button>
            <button className="link-btn" onClick={clearCart}>Esvaziar carrinho</button>
          </>
        )
      }
    >
      {cartItems.length === 0 ? (
        <div className="empty empty--drawer">
          <ShoppingBag size={44} />
          <h3>Seu carrinho está vazio</h3>
          <p>Adicione periféricos e suba de nível.</p>
          <button className="btn btn--sm" onClick={closeDrawer}>CONTINUAR COMPRANDO</button>
        </div>
      ) : (
        <>
          <div className="ship">
            <Truck size={16} />
            <span>
              {missing > 0 ? <>Faltam <b>{brl(missing)}</b> para <b>frete grátis</b></> : <b>Você ganhou frete grátis!</b>}
            </span>
            <i><u style={{ width: `${pct}%` }} /></i>
          </div>
          <ul className="lines">
            {cartItems.map(({ id, qty, product }) => (
              <li key={id} className="line">
                <div className="line__img"><ProductImage product={product} /></div>
                <div className="line__info">
                  <strong>{product.name}</strong>
                  <span>{brl(product.price)}</span>
                  <div className="qty">
                    <button onClick={() => setQty(id, qty - 1)} aria-label="Diminuir"><Minus size={14} /></button>
                    <b>{qty}</b>
                    <button onClick={() => setQty(id, qty + 1)} aria-label="Aumentar"><Plus size={14} /></button>
                  </div>
                </div>
                <div className="line__side">
                  <strong>{brl(product.price * qty)}</strong>
                  <button className="icon-btn" onClick={() => removeFromCart(id)} aria-label="Remover"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Drawer>
  )
}
