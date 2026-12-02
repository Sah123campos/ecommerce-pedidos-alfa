import { PRODUCTS } from '../data/products.js'
import ProductCard from './ProductCard.jsx'
export default function Collections() {
  const best = PRODUCTS.filter(p=>p.tag==='MAIS VENDIDO').slice(0,4)
  const latest = PRODUCTS.filter(p=>p.tag==='NOVO').slice(0,4)
  return <>
    <section className="section collection-section"><div className="container"><header className="section__head"><div><span className="eyebrow">OS FAVORITOS DA COMUNIDADE</span><h2 className="section__title">MAIS <span>VENDIDOS</span></h2></div></header><div className="grid">{best.map((p,i)=><ProductCard key={p.id} product={p} style={{'--i':i}}/>)}</div></div></section>
    <section className="section collection-section collection-section--alt"><div className="container"><header className="section__head"><div><span className="eyebrow">ACABARAM DE CHEGAR</span><h2 className="section__title">ÚLTIMOS <span>LANÇAMENTOS</span></h2></div></header><div className="grid">{latest.map((p,i)=><ProductCard key={p.id} product={p} style={{'--i':i}}/>)}</div></div></section>
    <section className="section collection-section"><div className="container"><header className="section__head"><div><span className="eyebrow">ESCOLHAS PARA SEU PRÓXIMO UPGRADE</span><h2 className="section__title">RECOMENDADOS <span>PARA VOCÊ</span></h2></div></header><div className="grid">{['kb-nebula-75','ms-hex-wireless','hs-silence','mp-redline-xl'].map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean).map(p=><ProductCard key={p.id} product={p}/>)}</div></div></section>
    <section className="brand-strip"><div className="container"><span className="eyebrow">TECNOLOGIA QUE MOVE SEU JOGO</span><div><b>REDLINE</b><b>VORTEX</b><b>NOVATECH</b><b>HYPERCORE</b><b>PULSE</b></div></div></section>
  </>
}
