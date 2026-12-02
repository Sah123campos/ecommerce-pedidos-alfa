import { useEffect, useRef } from 'react'

const maxSourceSize = 10 * 1024 * 1024

export default function ProductPhoto({ photo, onPhoto, onError, busy, onBusy }) {
  const input = useRef(null)
  const importing = useRef(false)
  const active = useRef(false)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  async function choose(file) {
    if (!file || importing.current) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > maxSourceSize) {
      onError('Selecione uma imagem JPG, PNG ou WebP de até 10 MB.')
      return
    }
    importing.current = true
    onBusy(true)
    onError('')
    let bitmap
    try {
      bitmap = await createImageBitmap(file)
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const image = canvas.toDataURL('image/webp', 0.8)
      if (!image.startsWith('data:image/webp;base64,')) throw new Error()
      if (active.current) onPhoto(image)
    } catch {
      if (active.current) onError('Não foi possível ler esta imagem. Escolha outro arquivo.')
    } finally {
      bitmap?.close()
      importing.current = false
      if (active.current) onBusy(false)
    }
  }

  return <div className="wide account-photo">
    <button className="account-photo-picker" type="button" disabled={busy} onClick={() => input.current.click()}
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault()
        if (!busy) choose(event.dataTransfer.files[0])
      }}>
      {photo && <img src={photo} alt="Prévia da imagem do produto" />}
      {busy ? 'Preparando imagem…' : 'Arraste uma imagem ou clique para selecionar'}
      <small>Opcional · JPG, PNG ou WebP até 10 MB</small>
    </button>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden
      onChange={event => {
        const file = event.target.files[0]
        event.target.value = ''
        choose(file)
      }} />
    {photo && <button className="btn btn--outline btn--sm" disabled={busy} type="button" onClick={() => onPhoto('')}>Remover imagem</button>}
  </div>
}
