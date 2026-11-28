import { useState } from 'react'
import { ArrowUpRight, Check, Mail, Monitor, Mouse, Keyboard, Headphones } from 'lucide-react'

export default function ExperienceSections() {
  const [email,setEmail] = useState('')
  const [sent,setSent] = useState(false)
  return <>
    <section className="setup-section"><div className="container setup-inner"><div><span className="eyebrow">SEU PRÓXIMO NÍVEL COMEÇA AQUI</span><h2>MONTE SEU <span>SETUP</span></h2><p>Combine precisão, velocidade e conforto. Encontre os periféricos que trabalham em sintonia com seu estilo.</p><div className="setup-tags"><span><Keyboard/> TECLADO</span><span><Mouse/> MOUSE</span><span><Headphones/> HEADSET</span><span><Monitor/> MOUSEPAD</span></div><a href="#produtos" className="btn">EXPLORAR PERIFÉRICOS <ArrowUpRight size={17}/></a></div><div className="setup-visual"><div className="setup-orbit"/><img src="/images/keyboard-magma.jpg" alt="Teclado gamer vermelho"/><span className="setup-float setup-float--one">PRECISÃO <b>ABSOLUTA</b></span><span className="setup-float setup-float--two">DESIGN <b>SEM LIMITES</b></span></div></div></section>
    <section className="reviews-section"><div className="container"><span className="eyebrow">QUEM JOGA, RECOMENDA</span><h2>FEEDBACK DE <span>QUEM ENTENDE</span></h2><div className="review-grid">{[['“Meu setup ganhou outra cara. O teclado é incrível e a entrega foi rápida.”','Lucas M.','Setup competitivo'],['“O mouse é muito leve e preciso. Senti diferença já na primeira partida.”','Marina R.','FPS / Valorant'],['“Atendimento excelente e produtos com acabamento acima da expectativa.”','Pedro A.','Criador de conteúdo']].map(([q,n,t])=><article className="review-card" key={n}><div>★★★★★</div><p>{q}</p><b>{n}</b><small>{t}</small></article>)}</div></div></section>
    <section className="newsletter-section"><div className="container newsletter-inner"><div><span className="eyebrow">REDLINE INSIDER</span><h2>ENTRE NO <span>RADAR.</span></h2><p>Lançamentos, ofertas e novidades direto no seu e-mail.</p></div><form onSubmit={e=>{e.preventDefault();if(email.includes('@'))setSent(true)}}><Mail/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Seu melhor e-mail"/><button className="btn">{sent?<><Check/> CADASTRADO</>:'QUERO RECEBER'}</button></form></div></section>
  </>
}
