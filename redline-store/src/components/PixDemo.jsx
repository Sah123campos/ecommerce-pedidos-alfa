import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy } from 'lucide-react'

export default function PixDemo({ total, phoneEnding = '' }) {
  const code = `REDLINE-DEMO-NAO-PAGAVEL-${total.toFixed(2)}-SIMULACAO${phoneEnding ? `-TEL-${phoneEnding}` : ''}`
  const [image, setImage] = useState(null)
  const [copy, setCopy] = useState('')
  useEffect(() => {
    let active = true
    QRCode.toDataURL(code, { width: 320, margin: 4 }).then(url => {
      if (active) setImage({ url, code })
    }).catch(() => {
      if (active) setImage({ code })
    })
    return () => { active = false }
  }, [code])

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopy('Código copiado.')
    } catch {
      setCopy('Selecione o código para copiar manualmente.')
    }
  }

  return <div className="fake-payment">
    {image?.code === code && (image.url
      ? <img className="demo-qr-image" src={image.url} alt="QR Code do Pix demonstrativo" />
      : <p role="status">QR Code indisponível. Use o código abaixo.</p>)}
    <div>
      <h3>Pix demonstrativo</h3>
      <p>QR Code de teste, sem cobrança.</p>
      {phoneEnding && <p>Telefone de referência •••• {phoneEnding}</p>}
      <div className="copy-code">
        <code>{code}</code>
        <button className="icon-btn" onClick={copyCode} aria-label="Copiar código demonstrativo"><Copy /></button>
      </div>
      {copy && <small role="status">{copy}</small>}
    </div>
  </div>
}
