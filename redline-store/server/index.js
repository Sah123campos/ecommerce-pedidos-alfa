import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { promisify } from 'node:util'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { db, filename } from './db.js'
import { checkout } from './checkout.js'
import { openAmountPix } from './donation.js'

const app = express()
const api = express.Router()
const deriveKey = promisify(scrypt)
const categoryIds = new Set(['teclados', 'mouses', 'headsets', 'mousepads', 'microfones', 'acessorios'])
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const sessionMs = 7 * 24 * 60 * 60 * 1000
const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.REDLINE_SECURE_COOKIE === '1', path: '/' }
const hashToken = token => createHash('sha256').update(token).digest('hex')
const trim = value => typeof value === 'string' ? value.trim() : ''
const sessionToken = req => /(?:^|;\s*)redline_session=([a-f0-9]{64})(?=;|$)/.exec(req.headers.cookie || '')?.[1]
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role })

app.disable('x-powered-by')
api.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (req.method === 'POST' && !req.is('application/json')) {
    return res.status(415).json({ error: 'Envie os dados em JSON.' })
  }
  next()
})
api.post('/checkout', express.json({ limit: '256kb' }), checkout)
api.use(express.json({ limit: '12kb' }))

const limitAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas. Tente novamente em alguns minutos.' },
})

function issueSession(req, res, user) {
  const previous = sessionToken(req)
  if (previous) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(previous))
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  const token = randomBytes(32).toString('hex')
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(hashToken(token), user.id, Date.now() + sessionMs)
  res.cookie('redline_session', token, { ...cookie, maxAge: sessionMs })
}

function getUser(req) {
  const token = sessionToken(req)
  if (!token) return null
  return db.prepare(`
    SELECT users.id, users.name, users.email, users.role
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE token_hash = ? AND expires_at > ?
  `).get(hashToken(token), Date.now()) ?? null
}

const donationPix = openAmountPix(process.env.REDLINE_DONATION_PIX)
api.get('/donation', (_req, res) => res.json({ pix: donationPix }))

api.get('/payment-demo', (_req, res) => {
  const phone = process.env.REDLINE_DEMO_PHONE?.replace(/\D/g, '') ?? ''
  res.json({ phoneEnding: /^(?:55)?\d{11}$/.test(phone) ? phone.slice(-4) : '' })
})

api.get('/session', (req, res) => res.json({ user: getUser(req) }))

api.post('/register', limitAuth, async (req, res) => {
  const name = trim(req.body?.name)
  const email = trim(req.body?.email).toLowerCase()
  const password = req.body?.password
  if (name.length < 2 || name.length > 100 || email.length > 254 || !validEmail.test(email)
    || typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return res.status(400).json({ error: 'Informe nome, e-mail válido e senha de 12 a 128 caracteres.' })
  }

  const salt = randomBytes(16).toString('hex')
  const key = await deriveKey(password, salt, 64)
  const user = db.prepare(`
    INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)
    ON CONFLICT (email) DO NOTHING RETURNING id, name, email, role
  `).get(name, email, `${salt}:${key.toString('hex')}`)
  if (!user) return res.status(409).json({ error: 'Já existe uma conta com esse e-mail.' })
  issueSession(req, res, user)
  res.status(201).json({ user })
})

api.post('/login', limitAuth, async (req, res) => {
  const email = trim(req.body?.email).toLowerCase()
  const password = req.body?.password
  if (email.length > 254 || typeof password !== 'string' || password.length > 128) {
    return res.status(400).json({ error: 'Informe e-mail e senha válidos.' })
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  const [salt, stored] = user?.password_hash.split(':') ?? ['0'.repeat(32), '0'.repeat(128)]
  const key = await deriveKey(password, salt, 64)
  if (!timingSafeEqual(Buffer.from(stored, 'hex'), key) || !user) {
    return res.status(401).json({ error: 'E-mail ou senha incorretos.' })
  }
  issueSession(req, res, user)
  res.json({ user: publicUser(user) })
})

api.post('/logout', (req, res) => {
  const token = sessionToken(req)
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
  res.clearCookie('redline_session', cookie).json({ user: null })
})

const productFields = 'id, name, category, brand, description, image, price_cents / 100.0 AS price'
api.get('/products', (_req, res) => {
  res.json({ products: db.prepare(`SELECT ${productFields} FROM products ORDER BY rowid DESC`).all() })
})

api.post('/products', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Entre na sua conta.' })
  if (user.role !== 'admin') return res.status(403).json({ error: 'Apenas administradores podem cadastrar produtos.' })

  const name = trim(req.body?.name)
  const category = trim(req.body?.category)
  const brand = trim(req.body?.brand)
  const description = trim(req.body?.description)
  const image = trim(req.body?.image)
  const price = trim(req.body?.price).replace(',', '.')
  const priceCents = Math.round(Number(price) * 100)
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(price) || priceCents < 1) {
    return res.status(400).json({ error: 'Informe um preço maior que zero, com até duas casas decimais.' })
  }

  const imageUrl = URL.parse(image)
  if (!name || name.length > 120 || !categoryIds.has(category) || !brand || brand.length > 80
    || description.length > 1000 || image.length > 1000
    || (image && (imageUrl?.protocol !== 'https:' || imageUrl.username || imageUrl.password))) {
    return res.status(400).json({ error: 'Revise nome, marca, categoria, preço e URL HTTPS da imagem.' })
  }

  const product = db.prepare(`
    INSERT INTO products (id, name, category, brand, description, image, price_cents)
    VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ${productFields}
  `).get(randomUUID(), name, category, brand, description, image, priceCents)
  res.status(201).json({ product })
})

const javaPort = Number(process.env.REDLINE_JAVA_PORT || 8080)
if (!Number.isInteger(javaPort) || javaPort < 1 || javaPort > 65535) {
  throw new Error('REDLINE_JAVA_PORT deve ser uma porta válida.')
}
const javaProductsUrl = `http://127.0.0.1:${javaPort}/produtos`

async function consultarEstoque(res, path = '', options = {}) {
  try {
    const upstream = await fetch(javaProductsUrl + path, {
      ...options,
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    })
    if (upstream.status === 400) {
      return res.status(400).json({ error: 'O ajuste deixaria o estoque fora do intervalo permitido.' })
    }
    if (upstream.status === 404) {
      return res.status(404).json({ error: 'Produto não encontrado no estoque.' })
    }
    if (!upstream.ok) throw new Error('Resposta inválida da API Java')
    const dados = await upstream.json()
    return res.json(Array.isArray(dados) ? { produtos: dados } : { produto: dados })
  } catch {
    return res.status(502).json({ error: `Estoque indisponível. Verifique se o servidor Java está rodando na porta ${javaPort}.` })
  }
}

api.get('/stock', (_req, res) => consultarEstoque(res))

api.get('/stock/catalog', (_req, res) => {
  const produtos = db.prepare('SELECT id AS codigo, name AS nome, stock AS estoque FROM products ORDER BY rowid DESC').all()
  res.json({ produtos })
})

api.post('/stock/adjust', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Entre na sua conta.' })
  if (user.role !== 'admin') return res.status(403).json({ error: 'Apenas administradores podem ajustar o estoque.' })

  const { codigo, delta, origem = 'java' } = req.body ?? {}
  if (typeof codigo !== 'string' || !/^[A-Za-z0-9_-]{1,255}$/.test(codigo)
    || ![-1, 1].includes(delta) || !['java', 'catalog'].includes(origem)) {
    return res.status(400).json({ error: 'Informe o produto e um ajuste de uma unidade.' })
  }

  if (origem === 'catalog') {
    const produto = db.prepare(`
      UPDATE products SET stock = COALESCE(stock, 0) + ?
      WHERE id = ? AND COALESCE(stock, 0) + ? BETWEEN 0 AND 2147483647
      RETURNING id AS codigo, name AS nome, stock AS estoque
    `).get(delta, codigo, delta)
    if (produto) return res.json({ produto })
    if (!db.prepare('SELECT 1 FROM products WHERE id = ?').get(codigo)) {
      return res.status(404).json({ error: 'Produto não encontrado no estoque.' })
    }
    return res.status(400).json({ error: 'O ajuste deixaria o estoque fora do intervalo permitido.' })
  }

  return consultarEstoque(res, `/${encodeURIComponent(codigo)}/estoque`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ delta }),
  })
})

api.use((_req, res) => res.status(404).json({ error: 'Recurso não encontrado.' }))
api.use((err, _req, res, _next) => {
  if (err.status === 400 || err.status === 413) {
    return res.status(err.status).json({ error: 'Dados inválidos ou muito grandes.' })
  }
  console.error(err)
  res.status(500).json({ error: 'Não foi possível concluir a operação.' })
})

// Keep serving photos saved by the previous upload form.
app.use('/ecommerce-pedidos-alfa/api/product-images', express.static(resolve(dirname(filename), 'product-images'), {
  immutable: true,
  maxAge: '1y',
  index: false,
  setHeaders: res => res.set('X-Content-Type-Options', 'nosniff'),
}))
app.use('/ecommerce-pedidos-alfa/api', api)
app.use('/ecommerce-pedidos-alfa', express.static(resolve('dist')))
app.get('/', (_req, res) => res.redirect('/ecommerce-pedidos-alfa/'))
const port = Number(process.env.PORT || 3001)
app.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(`Redline Store disponível na porta ${port}.`)
})
