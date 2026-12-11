import { useEffect, useState } from 'react'
import { api, MissingStoreApiError } from '../api.js'
import { useShop } from '../context/ShopContext.jsx'
import { CATEGORIES } from '../data/products.js'
import StockList from './StockList.jsx'
import Drawer from './Drawer.jsx'

export default function AccountDrawer({ onStockChange }) {
  const { drawer, closeDrawer, addCatalogProduct } = useShop()
  const open = drawer === 'account'

  return <Drawer open={open} title="MINHA CONTA" onClose={closeDrawer}>
    {open && <AccountPanel onProduct={addCatalogProduct} onStockChange={onStockChange} />}
  </Drawer>
}

function AccountPanel({ onProduct, onStockChange }) {
  const [adminView, setAdminView] = useState('cadastro')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [missingApi, setMissingApi] = useState(false)
  const [pending, setPending] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    api('session').then(({ user }) => {
      if (active) setUser(user)
    }).catch(err => {
      if (active) {
        if (err instanceof MissingStoreApiError) setMissingApi(true)
        else setError(err.message)
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  async function action(callback) {
    setPending(true)
    setError('')
    setNotice('')
    try {
      await callback()
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  function identify(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    action(async () => {
      const result = await api(registering ? 'register' : 'login', values)
      setUser(result.user)
      setRegistering(false)
    })
  }

  function createProduct(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    action(async () => {
      const { product } = await api('products', values)
      onProduct(product)
      onStockChange?.()
      form.reset()
      setNotice('Produto cadastrado e disponível na loja.')
    })
  }

  if (loading) return <p role="status">Carregando sua conta…</p>

  if (missingApi) {
    return <section className="account-panel">
      <h3>Login indisponível nesta versão</h3>
      <p className="account-alert" role="status">
        O GitHub Pages hospeda a vitrine da loja. Para entrar, criar conta ou gerenciar produtos, abra a versão da loja conectada ao servidor Node.js.
      </p>
    </section>
  }

  return <section className="account-panel">
    {user ? <>
      <h3>{user.name}</h3>
      <p>{user.email} · {user.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
      <button className="btn btn--outline btn--sm" disabled={pending} onClick={() => action(async () => {
        await api('logout', {})
        setUser(null)
      })}>SAIR DA CONTA</button>
      {user.role === 'admin' && <>
        <div className="admin-tabs" role="group" aria-label="Área administrativa">
          <button type="button" aria-pressed={adminView === 'cadastro'} onClick={() => setAdminView('cadastro')}>Cadastrar produto</button>
          <button type="button" aria-pressed={adminView === 'estoque'} onClick={() => setAdminView('estoque')}>Estoque</button>
        </div>
        {adminView === 'estoque' && <div className="admin-inventory">
          <section>
            <h3>Produtos da loja</h3>
            <StockList admin origem="catalog" onChange={onStockChange} />
          </section>
          <section>
            <h3>Demonstração Java</h3>
            <StockList admin onChange={onStockChange} />
          </section>
        </div>}
        <form hidden={adminView !== 'cadastro'} className="admin-product-form" onSubmit={createProduct}>
          <h3>Dados do produto</h3>
          <fieldset className="checkout-fields" disabled={pending}>
            <label className="wide">Nome<input name="name" required maxLength={120} /></label>
            <label>Marca<input name="brand" required maxLength={80} /></label>
            <label>Preço (R$)<input name="price" inputMode="decimal" required pattern="(?!0+(?:[.,]0{1,2})?$)[0-9]{1,6}(?:[.,][0-9]{1,2})?" title="Informe um preço maior que zero, com até duas casas decimais." placeholder="149,90" /></label>
            <label className="wide">Categoria<select name="category" required>
              {CATEGORIES.map(category => <option key={category.id} value={category.id}>{category.short}</option>)}
            </select></label>
            <label className="wide">Descrição<input name="description" maxLength={1000} /></label>
            <label className="wide">URL HTTPS da imagem (opcional)<input name="image" type="url" maxLength={1000} /></label>
          </fieldset>
          <button className="btn" disabled={pending}>CADASTRAR PRODUTO</button>
        </form>
      </>}
    </> : <>
      <h3>{registering ? 'Crie sua conta' : 'Entre na sua conta'}</h3>
      <form onSubmit={identify}>
        <fieldset className="checkout-fields" disabled={pending}>
          {registering && <label className="wide">Nome<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>}
          <label className="wide">E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label className="wide">Senha<input name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 12 : undefined} maxLength={128} /></label>
        </fieldset>
        {registering && <p className="checkout-hint">Escolha uma senha exclusiva com pelo menos 12 caracteres.</p>}
        <button className="btn" disabled={pending}>{registering ? 'CRIAR CONTA' : 'ENTRAR'}</button>
      </form>
      <button className="btn btn--outline btn--sm" disabled={pending} onClick={() => {
        setRegistering(!registering)
        setError('')
      }}>{registering ? 'JÁ TENHO CONTA' : 'CRIAR CONTA'}</button>
    </>}
    {error && <p className="account-alert" role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
