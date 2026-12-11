import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

export default function StockList({ admin = false, onChange, revision = 0, origem = 'java' }) {
  const [products, setProducts] = useState([])
  const [pending, setPending] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setPending(true)
    setError('')
    try {
      const { produtos } = await api(origem === 'catalog' ? 'stock/catalog' : 'stock')
      setProducts(produtos)
    } catch (err) {
      setProducts([])
      setError(err.message)
    } finally {
      setPending(false)
    }
  }, [origem])

  useEffect(() => { refresh() }, [refresh, revision])

  async function adjust(codigo, delta) {
    setPending(true)
    setError('')
    try {
      const { produto } = await api('stock/adjust', { codigo, delta, origem })
      setProducts(current => current.map(item => item.codigo === codigo ? produto : item))
      onChange?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return <div className="stock-list" aria-busy={pending}>
    <button className="btn btn--outline btn--sm" type="button" onClick={refresh} disabled={pending}>
      Atualizar estoque
    </button>
    {error && <p className="account-alert" role="alert">{error}</p>}
    {pending && products.length === 0 && <p role="status">Consultando estoque…</p>}
    {!pending && !error && products.length === 0 && <p>Nenhum produto cadastrado.</p>}
    {products.length > 0 && <ul aria-label="Estoque de produtos">
      {products.map(({ codigo, nome, estoque }) => <li key={codigo}>
        <div><strong>{nome}</strong><small title={codigo}>{codigo}</small></div>
        <span className="stock-quantity" aria-live="polite">
          {estoque === null ? 'Sem saldo definido' : `${estoque} ${estoque === 1 ? 'unidade' : 'unidades'}`}
        </span>
        {admin && <div className="stock-actions">
          <button className="btn btn--outline btn--sm" type="button" disabled={pending || !estoque}
            aria-label={`Diminuir estoque de ${nome} (${codigo})`} onClick={() => adjust(codigo, -1)}>−</button>
          <button className="btn btn--outline btn--sm" type="button" disabled={pending || estoque === 2147483647}
            aria-label={`Aumentar estoque de ${nome} (${codigo})`} onClick={() => adjust(codigo, 1)}>+</button>
        </div>}
      </li>)}
    </ul>}
  </div>
}
