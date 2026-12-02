import { db } from './db.js'

const email = process.argv[2]?.trim().toLowerCase()
if (!email || process.argv.length !== 3) {
  console.error('Uso: npm run admin -- email-da-conta')
  process.exit(1)
}
const result = db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email)
if (!result.changes) {
  console.error('Conta não encontrada. Crie a conta na loja primeiro.')
  process.exit(1)
}
console.log('Conta promovida a administradora.')
