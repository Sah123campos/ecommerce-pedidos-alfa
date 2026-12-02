import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { promisify } from 'node:util'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import sharp from 'sharp'
import { db, filename } from './db.js'

const basePath = '/ecommerce-pedidos-alfa'
const imageDir = resolve(dirname(filename), 'product-images')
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
const standardJson = express.json({ limit: '12kb' })
const productJson = express.json({ limit: '2mb' })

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

api.get('/session', (req, res) => res.json({ user: getUser(req) }))

api.post('/register', limitAuth, standardJson, async (req, res) => {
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

api.post('/login', limitAuth, standardJson, async (req, res) => {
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

api.post('/logout', standardJson, (req, res) => {
  const token = sessionToken(req)
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
  res.clearCookie('redline_session', cookie).json({ user: null })
})

const productFields = 'id, name, category, brand, description, image, price_cents / 100.0 AS price'
api.get('/products', (_req, res) => {
  res.json({ products: db.prepare(`SELECT ${productFields} FROM products ORDER BY rowid DESC`).all() })
})

api.post('/products', (req, res, next) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Entre na sua conta.' })
  if (user.role !== 'admin') return res.status(403).json({ error: 'Apenas administradores podem cadastrar produtos.' })

  next()
}, productJson, async (req, res) => {
  const name = trim(req.body?.name)
  const category = trim(req.body?.category)
  const brand = trim(req.body?.brand)
  const description = trim(req.body?.description)
  let image = trim(req.body?.image)
  const photo = req.body?.photo
  const price = trim(req.body?.price).replace(',', '.')
  const imageUrl = URL.parse(image)
  if (!name || name.length > 120 || !categoryIds.has(category) || !brand || brand.length > 80
    || description.length > 1000 || image.length > 1000
    || (image && (imageUrl?.protocol !== 'https:' || imageUrl.username || imageUrl.password))
    || !/^\d{1,6}(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0) {
    return res.status(400).json({ error: 'Revise nome, marca, categoria, preço e URL HTTPS da imagem.' })
  }

  const id = randomUUID()
  let file
  if (photo !== undefined && photo !== '') {
    const encoded = typeof photo === 'string' && /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo)
    if (!encoded || image) return res.status(400).json({ error: 'Selecione uma única imagem válida.' })

    let optimized
    try {
      const source = sharp(Buffer.from(encoded[1], 'base64'), { limitInputPixels: 1200 * 1200 })
      if ((await source.metadata()).format !== 'webp') throw new Error()
      optimized = await source.resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
    } catch {
      return res.status(400).json({ error: 'Não foi possível processar a imagem enviada.' })
    }
    await mkdir(imageDir, { recursive: true })
    file = resolve(imageDir, `${id}.webp`)
    await writeFile(file, optimized, { flag: 'wx' })
    image = `${basePath}/api/product-images/${id}.webp`
  }

  let product
  try {
    product = db.prepare(`
    INSERT INTO products (id, name, category, brand, description, image, price_cents)
    VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ${productFields}
    `).get(id, name, category, brand, description, image, Math.round(Number(price) * 100))
  } catch (error) {
    if (file) await unlink(file).catch(cleanupError => console.error(cleanupError))
    throw error
  }
  res.status(201).json({ product })
})

api.use((_req, res) => res.status(404).json({ error: 'Recurso não encontrado.' }))
api.use((err, _req, res, _next) => {
  if (err.status === 400 || err.status === 413) {
    return res.status(err.status).json({ error: 'Dados inválidos ou muito grandes.' })
  }
  console.error(err)
  res.status(500).json({ error: 'Não foi possível concluir a operação.' })
})

app.use(`${basePath}/api/product-images`, express.static(imageDir, {
  immutable: true,
  maxAge: '1y',
  index: false,
  setHeaders: res => res.set('X-Content-Type-Options', 'nosniff'),
}))
app.use(`${basePath}/api`, api)
app.use(basePath, express.static(resolve('dist')))
app.get('/', (_req, res) => res.redirect('/ecommerce-pedidos-alfa/'))
const port = Number(process.env.PORT || 3001)
app.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(`Redline Store disponível na porta ${port}.`)
})
