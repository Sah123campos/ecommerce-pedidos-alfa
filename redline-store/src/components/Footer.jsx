import { CreditCard, Mail, Phone, QrCode, ShieldCheck, Truck, Clock } from 'lucide-react'
import Logo from './Logo.jsx'
import { InstagramIcon, TwitchIcon, XIcon, YoutubeIcon } from './Social.jsx'

export default function Footer({ onNavigate }) {
  const go = (id) => (e) => {
    e.preventDefault()
    onNavigate(id)
  }
  return (
    <footer className="footer">
      <div className="container footer__assurance">
        <div><Truck size={22} /><span><b>Entrega para todo o Brasil</b>Frete grátis acima de R$ 299</span></div>
        <div><ShieldCheck size={22} /><span><b>Compra 100% segura</b>Criptografia SSL de ponta a ponta</span></div>
        <div><CreditCard size={22} /><span><b>Até 10x sem juros</b>Nos principais cartões</span></div>
      </div>

      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo onClick={go('home')} />
          <p>
            Periféricos de alta performance para quem leva o jogo a sério. Teclados, mouses,
            headsets e acessórios selecionados com o padrão REDLINE.
          </p>
          <div className="social">
            <a href="#home" aria-label="Instagram" onClick={(e) => e.preventDefault()}><InstagramIcon /></a>
            <a href="#home" aria-label="YouTube" onClick={(e) => e.preventDefault()}><YoutubeIcon /></a>
            <a href="#home" aria-label="X" onClick={(e) => e.preventDefault()}><XIcon /></a>
            <a href="#home" aria-label="Twitch" onClick={(e) => e.preventDefault()}><TwitchIcon /></a>
          </div>
        </div>

        <div>
          <h4>LOJA</h4>
          <ul>
            <li><a href="#teclados" onClick={go('teclados')}>Teclados</a></li>
            <li><a href="#mouses" onClick={go('mouses')}>Mouses</a></li>
            <li><a href="#headsets" onClick={go('headsets')}>Headsets</a></li>
            <li><a href="#mousepads" onClick={go('mousepads')}>Mousepads</a></li>
            <li><a href="#microfones" onClick={go('microfones')}>Microfones</a></li>
            <li><a href="#promocoes" onClick={go('promocoes')}>Promoções</a></li>
          </ul>
        </div>

        <div>
          <h4>ATENDIMENTO</h4>
          <ul className="footer__contact">
            <li><Phone size={15} /> (11) 4002-8922</li>
            <li><Mail size={15} /> suporte@redline.com.br</li>
            <li><Clock size={15} /> Seg a Sex, 9h às 18h</li>
          </ul>
        </div>

        <div>
          <h4>PAGAMENTO</h4>
          <div className="pay">
            <span><QrCode size={14} /> PIX</span>
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>ELO</span>
            <span>BOLETO</span>
          </div>
          <h4 className="footer__sub">ENTREGA &amp; SEGURANÇA</h4>
          <p className="footer__small">Envio em até 24h úteis, rastreio em tempo real e site protegido contra fraudes.</p>
        </div>
      </div>

      <div className="container footer__legal">
        <span>© {new Date().getFullYear()} REDLINE Periféricos. Projeto demonstrativo com dados fictícios.</span>
        <span>CNPJ 00.000.000/0001-00</span>
      </div>
    </footer>
  )
}
