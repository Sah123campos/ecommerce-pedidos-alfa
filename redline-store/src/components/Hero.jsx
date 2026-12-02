import { useEffect, useState } from 'react'
import { ShoppingCart, Zap, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { HERO_VARIANTS, PRODUCTS, brl, discountOf } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import Rating from './Rating.jsx'

const SLIDES = [...HERO_VARIANTS, PRODUCTS.find(p=>p.id==='ms-viper-x'), PRODUCTS.find(p=>p.id==='hs-pro-x')].filter(Boolean)

export default function Hero({onBrowse}) {
  const { addToCart } = useShop()
  const [idx, setIdx] = useState(0)
  const [paused,setPaused] = useState(false)
  const v = SLIDES[idx]
  const keyboard = v.category==='teclados'
  const move = n=>setIdx(i=>(i+n+SLIDES.length)%SLIDES.length)
  useEffect(() => { if(paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return; const t = setInterval(() => setIdx(i => (i + 1) % SLIDES.length), 8500); return () => clearInterval(t) }, [paused])

  return (
    <section className="hero" id="home">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__glow" />
        <span className="hero__grid" />
        <span className="hero__ring hero__ring--1" />
        <span className="hero__ring hero__ring--2" />
        <span className="hero__word">REDLINE</span>
      </div>

      <div className="container hero__inner">
        <div className="hero__copy" key={v.id}>
          <span className="eyebrow"><Zap size={14} /> {keyboard?'NOVA COLEÇÃO · SÉRIE MAGMA':'DESTAQUE · PERFORMANCE'}</span>
          <h1 className="hero__title">
            {keyboard?'ELEVE SEU':v.category==='mouses'?'DOMINE O':'OUÇA CADA'}<br /><span>{keyboard?'SETUP.':v.category==='mouses'?'JOGO.':'DETALHE.'}</span>
          </h1>
          <p className="hero__lead">
            <strong>{v.name}</strong> — {keyboard?'teclado mecânico 65% hot-swap, keycaps PBT e resposta em 1 ms.':v.description} Tecnologia para seu desempenho.
          </p>

          <div className="hero__price" key={v.id}>
            {v.oldPrice&&<span className="hero__old">{brl(v.oldPrice)}</span>}
            <span className="hero__now">{brl(v.price)}</span>
            {v.oldPrice&&<span className="hero__off">-{discountOf(v)}%</span>}
          </div>
          <button className="link-btn hero-browse" onClick={onBrowse}>Explorar catálogo →</button>
          <Rating value={v.rating} reviews={v.reviews} />

          {keyboard&&<div className="hero__variants" role="radiogroup" aria-label="Modelo">
            <span className="hero__variants-label">MODELO</span>
            {HERO_VARIANTS.map((o, i) => (
              <button
                key={o.id}
                role="radio"
                aria-checked={i === idx}
                className={`swatch ${i === idx ? 'is-active' : ''}`}
                onClick={() => setIdx(i)}
                title={o.variant}
              >
                <i style={{ background: o.swatch }} />
                {o.variant}
              </button>
            ))}
          </div>}

          <div className="hero__cta">
            <button className="btn" onClick={() => addToCart(v.id)}>
              <ShoppingCart size={18} /> ADICIONAR AO CARRINHO
            </button>
            <button className="btn btn--outline" onClick={() => addToCart(v.id, 1, { open: true })}>
              COMPRAR AGORA
            </button>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__product" key={v.id}>
            <img src={v.image} alt={v.name} style={{ filter: v.filter !== 'none' ? v.filter : undefined }} />
          </div>
          {keyboard&&<><span className="hero__chip hero__chip--a">Hot-swap<br /><b>5 pinos</b></span>
          <span className="hero__chip hero__chip--b">Polling<br /><b>1000 Hz</b></span>
          <span className="hero__chip hero__chip--c">Keycaps<br /><b>PBT</b></span></>}
          <div className="hero__dots" aria-label="Navegação do banner">{SLIDES.map((item,i)=><button key={item.id} className={i===idx?'active':''} onClick={()=>setIdx(i)} aria-label={`Banner ${i+1}`} aria-current={i===idx}/>)}</div><div className="hero-controls"><button className="icon-btn" onClick={()=>move(-1)} aria-label="Banner anterior"><ChevronLeft/></button><button className="icon-btn" onClick={()=>setPaused(p=>!p)} aria-label={paused?'Reproduzir carrossel':'Pausar carrossel'}>{paused?<Play size={18}/>:<Pause size={18}/>}</button><button className="icon-btn" onClick={()=>move(1)} aria-label="Próximo banner"><ChevronRight/></button></div>
        </div>
      </div>

      <div className="container hero__perks">
        <div><b>Frete grátis</b> acima de R$ 299</div>
        <div><b>10x sem juros</b> no cartão</div>
        <div><b>12 meses</b> de garantia</div>
        <div><b>7 dias</b> para trocar</div>
      </div>
    </section>
  )
}
