import { useEffect, useState } from 'react'
import { api, MissingStoreApiError } from '../api.js'
import { priceSummary, storeCoupon } from '../data/pricing.js'
import PixDemo from './PixDemo.jsx'
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, CreditCard, MapPin, PackageCheck, QrCode, ShieldCheck, Truck } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { brl } from '../data/products.js'

const initial = { name:'', email:'', cpf:'', phone:'', cep:'', street:'', number:'', complement:'', district:'', city:'', state:'' }
const onlyDigits = (s) => s.replace(/\D/g,'')

export default function Checkout({ onBack, onSuccess }) {
  const { cartItems, clearCart, couponOn, setCouponOn } = useShop()
  const [step,setStep] = useState(1)
  const [data,setData] = useState(initial)
  const [payment,setPayment] = useState('pix')
  const [phoneEnding, setPhoneEnding] = useState('')

  useEffect(() => {
    let active = true
    api('payment-demo').then(({ phoneEnding }) => {
      if (active) setPhoneEnding(phoneEnding)
    }).catch(() => {})
    return () => { active = false }
  }, [])
  const [card,setCard] = useState({ number:'', name:'', expiry:'', cvv:'' })
  const [parcel,setParcel] = useState('1')
  const [coupon,setCoupon] = useState('')
  const [errors,setErrors] = useState({})
  const [status,setStatus] = useState('')
  const [cepLoading,setCepLoading] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [pricing, setPricing] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [retry, setRetry] = useState(0)
  const appliedCoupon = couponOn ? storeCoupon : ''
  const request = JSON.stringify({
    items: cartItems.map(({ id, qty }) => ({ id, qty })),
    coupon: appliedCoupon,
  })
  const estimate = priceSummary(cartItems.map(({ id, qty, product }) => ({
    id, qty, name: product.name, lineCents: Math.round(product.price * 100) * qty,
  })), appliedCoupon)
  const currentPricing = pricing?.request === request ? pricing : null
  const quote = currentPricing?.quote ?? estimate
  const { items } = quote
  const subtotal = quote.subtotalCents / 100
  const shipping = quote.shippingCents / 100
  const discount = quote.discountCents / 100
  const total = quote.totalCents / 100

  useEffect(() => {
    if (confirmation) return
    let active = true
    api('checkout', JSON.parse(request)).then(({ quote }) => {
      if (active) setPricing({ request, quote })
    }).catch(error => {
      if (!active) return
      if (error instanceof MissingStoreApiError && window.location.hostname.endsWith('.github.io')) {
        setPricing({ request, staticDemo: true })
      } else {
        setPricing({ request, error: error.message })
      }
    })
    return () => { active = false }
  }, [request, retry, confirmation])

  const canPay = items.length > 0 && Boolean(currentPricing?.quote || currentPricing?.staticDemo)
  const update = (k,v) => setData(d => ({...d,[k]:v}))
  const demoPersonal = {name:'Cliente Demonstração',email:'cliente@example.com',cpf:'000.000.000-00',phone:'(00) 00000-0000'}
  const demoAddress = {cep:'00000-000',street:'Rua Exemplo',number:'100',complement:'',district:'Bairro Demo',city:'Cidade Exemplo',state:'SP'}
  const submitStep = (e) => {
    e.preventDefault()
    const fields=Object.fromEntries(new FormData(e.currentTarget)); const next={...data,...fields}; setData(next)
    const err={}
    if(step===1){if(next.name.trim().length<=4)err.name='Informe um nome fictício com mais de 4 caracteres.';if(!/\S+@\S+\.\S+/.test(next.email))err.email='Informe um e-mail de exemplo válido.';if(onlyDigits(next.cpf).length!==11)err.cpf='Informe 11 dígitos fictícios.';if(![10,11].includes(onlyDigits(next.phone).length))err.phone='Informe 10 ou 11 dígitos fictícios.'}
    if(step===2){if(onlyDigits(next.cep).length!==8)err.cep='Informe 8 dígitos.';for(const k of ['street','number','district','city','state'])if(!next[k]?.trim())err[k]='Campo obrigatório.';if(next.state.trim().length!==2)err.state='Use a sigla de 2 letras.'}
    setErrors(err);if(!Object.keys(err).length){setStep(step+1);window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})}
  }
  const fieldError=k=>errors[k]&&<small className="field-error" role="alert">{errors[k]}</small>
  const fillDemo=()=>{setData(d=>({...d,...(step===1?demoPersonal:{}),...demoAddress}));setErrors({});setStatus('Dados fictícios preenchidos.')}


  const lookupCep = async () => {
    const cep = onlyDigits(data.cep); if (cep.length !== 8) {setStatus('Informe um CEP de 8 dígitos.');return} if(cep==='00000000'){setData(d=>({...d,...demoAddress}));setStatus('Endereço fictício preenchido.');return}
    setCepLoading(true)
    try { const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`); const j = await r.json(); if(j.erro)setStatus('CEP não encontrado; preencha manualmente.'); else setData(d => ({...d,street:j.logradouro || d.street,district:j.bairro || d.district,city:j.localidade || d.city,state:j.uf || d.state})) } catch { setStatus('Consulta indisponível; preencha manualmente.') }
    setCepLoading(false)
  }
  const validCard = onlyDigits(card.number).length >= 13 && card.name.trim().length > 3 && /^\d{2}\/\d{2}$/.test(card.expiry) && onlyDigits(card.cvv).length >= 3
  async function finish() {
    if (!canPay || confirming) return
    setConfirming(true)
    setStatus('')
    try {
      const result = currentPricing.staticDemo
        ? { quote: estimate, orderId: 'DEMO-' + Date.now() }
        : await api('checkout', { ...JSON.parse(request), confirm: true })
      setConfirmation(result)
      clearCart()
      onSuccess?.()
    } catch (error) {
      setStatus(error.message)
    } finally {
      setConfirming(false)
    }
  }

  if (confirmation) return <main className="checkout-page"><div className="checkout-success"><div className="success-mark"><CheckCircle2 size={54}/></div><span className="eyebrow">SIMULAÇÃO CONCLUÍDA</span><h1>VOCÊ SUBIU DE <span>NÍVEL.</span></h1><p>Esta é uma confirmação demonstrativa. Nenhum pagamento foi processado.</p><div className="success-order"><small>REFERÊNCIA DA SIMULAÇÃO</small><strong>{confirmation.orderId}</strong><span>Total simulado: {brl(confirmation.quote.totalCents / 100)}</span></div><button className="btn" onClick={onBack}>VOLTAR À LOJA</button></div></main>
  return <main className="checkout-page"><div className="container checkout-container">
    <button className="checkout-back" onClick={onBack}><ArrowLeft size={17}/> VOLTAR À LOJA</button>
    <div className="checkout-heading"><div><span className="eyebrow">REDLINE STORE · CHECKOUT DEMONSTRATIVO</span><h1>FINALIZE SEU <span>PEDIDO</span></h1></div><span className="demo-pill"><ShieldCheck size={15}/> AMBIENTE DE TESTE</span></div>
    <div className="checkout-steps">{['Pessoal','Entrega','Pagamento','Revisão'].map((x,i)=><div className={step===i+1?'active':step>i+1?'complete':''} key={x}><b>{step>i+1?'✓':`0${i+1}`}</b><span>{x}</span></div>)}</div>
    {currentPricing?.error && <p className="checkout-status" role="alert">{currentPricing.error} <button className="btn btn--outline btn--sm" onClick={() => { setPricing(null); setRetry(count => count + 1) }}>Tentar novamente</button></p>}
    {!currentPricing && <p className="checkout-status" role="status">Conferindo preços e cupons…</p>}
    {currentPricing?.staticDemo && <p className="checkout-status">Vitrine estática · os valores desta simulação são calculados no navegador.</p>}
    {status&&<p className="checkout-status" role="status">{status}</p>}<div className="checkout-layout"><section className="checkout-panel" key={step}>
      {step===1 && <><h2>Seus dados</h2><p className="checkout-hint">Use somente dados fictícios. Nenhuma compra real será realizada.</p><button className="btn btn--outline btn--sm demo-fill" onClick={fillDemo}>PREENCHER DADOS DE TESTE</button><form noValidate onSubmit={submitStep}><div className="checkout-fields"><label className="wide">Nome completo<input name="name" aria-invalid={Boolean(errors.name)} value={data.name} onChange={e=>update('name',e.target.value)} placeholder="Seu nome"/>{fieldError('name')}</label><label>E-mail<input type="email" name="email" aria-invalid={Boolean(errors.email)} value={data.email} onChange={e=>update('email',e.target.value)} placeholder="voce@email.com"/>{fieldError('email')}</label><label>CPF<input name="cpf" aria-invalid={Boolean(errors.cpf)} value={data.cpf} inputMode="numeric" onChange={e=>update('cpf',onlyDigits(e.target.value).slice(0,11).replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3}\.\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'))} placeholder="000.000.000-00" maxLength="14"/>{fieldError('cpf')}</label><label>Telefone<input name="phone" aria-invalid={Boolean(errors.phone)} value={data.phone} inputMode="tel" onChange={e=>update('phone',onlyDigits(e.target.value).slice(0,11).replace(/^(\d{2})(\d)/,'($1) $2').replace(/(\d{4,5})(\d{4})$/,'$1-$2'))} placeholder="(00) 00000-0000"/>{fieldError('phone')}</label></div><button className="btn checkout-next" type="submit">CONTINUAR <ArrowRight size={17}/></button></form></>}
      {step===2 && <><h2>Endereço de entrega</h2><p className="checkout-hint">O frete é calculado de forma ilustrativa.</p><button className="btn btn--outline btn--sm demo-fill" onClick={fillDemo}>USAR ENDEREÇO FICTÍCIO</button><form noValidate onSubmit={submitStep}><div className="checkout-fields"><label>CEP<div className="cep-field"><input name="cep" aria-invalid={Boolean(errors.cep)} value={data.cep} onChange={e=>update('cep',onlyDigits(e.target.value).slice(0,8).replace(/^(\d{5})(\d)/,'$1-$2'))} placeholder="00000-000" inputMode="numeric" maxLength={9}/><button className="btn btn--sm" type="button" onClick={lookupCep}>{cepLoading?'BUSCANDO':'BUSCAR'}</button></div>{fieldError('cep')}</label><label className="wide">Rua<input name="street" aria-invalid={Boolean(errors.street)} value={data.street} onChange={e=>update('street',e.target.value)} placeholder="Nome da rua"/>{fieldError('street')}</label><label>Número<input name="number" aria-invalid={Boolean(errors.number)} value={data.number} onChange={e=>update('number',e.target.value)} placeholder="123"/>{fieldError('number')}</label><label>Complemento<input name="complement" aria-invalid={Boolean(errors.complement)} value={data.complement} onChange={e=>update('complement',e.target.value)} placeholder="Apartamento, bloco..."/>{fieldError('complement')}</label><label>Bairro<input name="district" aria-invalid={Boolean(errors.district)} value={data.district} onChange={e=>update('district',e.target.value)}/>{fieldError('district')}</label><label>Cidade<input name="city" aria-invalid={Boolean(errors.city)} value={data.city} onChange={e=>update('city',e.target.value)}/>{fieldError('city')}</label><label>Estado<input name="state" aria-invalid={Boolean(errors.state)} value={data.state} onChange={e=>update('state',e.target.value)} maxLength="2"/>{fieldError('state')}</label></div><div className="checkout-nav"><button className="btn btn--outline" type="button" onClick={()=>setStep(1)}>VOLTAR</button><button className="btn" type="submit">CONTINUAR <ArrowRight size={17}/></button></div></form></>}
      {step===3 && <><h2>Forma de pagamento</h2><p className="checkout-hint">Escolha uma opção para simular a finalização.</p><div className="payment-options"><button className={payment==='pix'?'selected':''} onClick={()=>setPayment('pix')}><QrCode/> PIX <small>Confirmação simulada</small></button><button className={payment==='card'?'selected':''} onClick={()=>setPayment('card')}><CreditCard/> Cartão <small>Sem envio de dados</small></button><button className={payment==='boleto'?'selected':''} onClick={()=>setPayment('boleto')}><PackageCheck/> Boleto <small>Emissão fictícia</small></button></div>
      {payment==='card' && <><button className="btn btn--outline btn--sm demo-fill" onClick={()=>setCard({number:'0000 0000 0000 0000',name:'CLIENTE DEMO',expiry:'12/30',cvv:'000'})}>USAR CARTÃO FICTÍCIO</button><div className={`credit-card-preview ${card.cvv?'flipped':''}`}><div><small>REDLINE DEMO CARD</small><strong>{card.number||'•••• •••• •••• ••••'}</strong><span>{card.name||'NOME NO CARTÃO'}</span><b>{card.expiry||'MM/AA'}</b></div><div className="card-back">CVV •••</div></div><div className="checkout-fields"><label className="wide">Número do cartão (fictício)<input value={card.number} onChange={e=>setCard(c=>({...c,number:e.target.value.replace(/[^\d ]/g,'').slice(0,19)}))} placeholder="0000 0000 0000 0000"/></label><label className="wide">Nome impresso<input value={card.name} onChange={e=>setCard(c=>({...c,name:e.target.value.toUpperCase()}))} placeholder="NOME DO TITULAR"/></label><label>Validade<input value={card.expiry} onChange={e=>setCard(c=>({...c,expiry:e.target.value.slice(0,5)}))} placeholder="MM/AA"/></label><label>CVV<input type="password" value={card.cvv} onChange={e=>setCard(c=>({...c,cvv:e.target.value.slice(0,4)}))} placeholder="•••"/></label><label className="wide">Parcelas<select value={parcel} onChange={e=>setParcel(e.target.value)}>{[1,2,3,4,5,6,10].map(n=><option key={n} value={n}>{n}x de {brl(total/n)} {n===1?'à vista':'sem juros'}</option>)}</select></label></div><p className="checkout-hint">Os campos são apenas visuais. Não informe dados reais; nada será enviado ou armazenado.</p></>}
      {payment==='pix' && canPay && <PixDemo total={total} phoneEnding={phoneEnding} />}
      {payment==='boleto' && <div className="fake-payment"><div className="barcode">|||| || ||||| | |||| ||| || ||||| |||</div><div><h3>Boleto demonstrativo</h3><p>Vencimento fictício em 3 dias úteis.</p>{phoneEnding && <p>Telefone de referência •••• {phoneEnding}</p>}<button className="btn btn--sm" onClick={()=>navigator.clipboard?.writeText('23790.00000 00000.000000 00000.000000 0 00000000000000')}>COPIAR LINHA DIGITÁVEL <Copy size={15}/></button></div></div>}
      <div className="checkout-nav"><button className="btn btn--outline" onClick={()=>setStep(2)}>VOLTAR</button><button className="btn" disabled={!canPay || (payment==='card' && !validCard)} onClick={()=>setStep(4)}>REVISAR PEDIDO <ArrowRight size={17}/></button></div></>}
      {step===4 && <><h2>Revise seu pedido</h2><p className="checkout-hint">Confira os itens, entrega e pagamento antes de confirmar.</p><div className="review-list">{items.map(i=><div key={i.id}><span>{i.qty}× {i.name}</span><b>{brl(i.lineCents / 100)}</b></div>)}</div><div className="review-address"><MapPin size={18}/><div><b>{data.name}</b><span>{data.street}, {data.number} · {data.district}</span><span>{data.city} - {data.state}, {data.cep}</span></div></div><div className="review-address"><CreditCard size={18}/><div><b>{payment==='pix'?'PIX':payment==='boleto'?'Boleto bancário':'Cartão de crédito'}</b><span>{payment==='card'?`${parcel}x no cartão demonstrativo`: 'Pagamento simulado, sem cobrança'}</span></div></div><div className="checkout-nav"><button className="btn btn--outline" onClick={()=>setStep(3)}>VOLTAR</button><button className="btn" disabled={!canPay || confirming} onClick={finish}>FINALIZAR PEDIDO <CheckCircle2 size={17}/></button></div></>}
    </section><aside className="checkout-summary"><h3>RESUMO DO PEDIDO</h3><div className="summary-items">{items.map(i=><div key={i.id}><span>{i.qty}× {i.name}</span><b>{brl(i.lineCents / 100)}</b></div>)}</div><div className="coupon-field"><input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Cupom de desconto"/><button disabled={confirming} onClick={() => {
      const code = coupon.trim().toUpperCase()
      setCouponOn(code === storeCoupon)
      setStatus(code && code !== storeCoupon ? 'Cupom inválido.' : '')
    }}>APLICAR</button></div>{couponOn&&<small className="coupon-ok">Cupom REDLINE10 aplicado · 10% OFF</small>}<div className="summary-line"><span>Subtotal</span><b>{brl(subtotal)}</b></div><div className="summary-line"><span><Truck size={15}/> Frete</span><b>{shipping===0?'Grátis':brl(shipping)}</b></div>{discount>0&&<div className="summary-line"><span>Desconto</span><b>-{brl(discount)}</b></div>}<div className="summary-total"><span>Total</span><strong>{brl(total)}</strong></div><small className="secure-note"><ShieldCheck size={14}/> Simulação acadêmica · sem pagamento real</small></aside></div>
  </div></main>
}
