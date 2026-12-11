import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { api } from '../api.js'

export default function DonationSection() {
  const [payment, setPayment] = useState(null)
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    let active = true
    async function loadDonation() {
      try {
        const { pix } = await api('donation')
        const image = pix ? await QRCode.toDataURL(pix, { width: 320, margin: 4 }) : ''
        if (active) setPayment({ pix, image })
      } catch {
        if (active) setPayment({})
      }
    }
    loadDonation()
    return () => { active = false }
  }, [])

  async function copyPix() {
    try {
      await navigator.clipboard.writeText(payment.pix)
      setCopyMessage('Código Pix copiado.')
    } catch {
      setCopyMessage('Selecione e copie o código Pix no campo acima.')
    }
  }

  return <section className="section" id="apoiar">
    <div className="container">
      <header className="section__head">
        <h2 className="section__title">Apoiar <span>o projeto</span></h2>
      </header>
      {!payment && <p role="status">Carregando Pix…</p>}
      {payment && !payment.pix && <p>Contribuições por Pix ainda estão indisponíveis.</p>}
      {payment?.pix && <div className="fake-payment">
        <img className="demo-qr-image" src={payment.image} alt="QR Code Pix para apoiar o projeto" />
        <div>
          <h3>Contribuição voluntária por Pix</h3>
          <p>Escaneie ou copie o código. Confira o recebedor e escolha o valor no aplicativo do seu banco.</p>
          <div className="checkout-fields">
            <label className="wide">Pix copia e cola
              <input readOnly value={payment.pix} onFocus={event => event.target.select()} />
            </label>
          </div>
          <button className="btn btn--sm demo-fill" type="button" onClick={copyPix}>Copiar Pix</button>
          {copyMessage && <p role="status">{copyMessage}</p>}
        </div>
      </div>}
    </div>
  </section>
}
