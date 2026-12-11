function readFields(bytes) {
  const fields = new Map()
  for (let offset = 0; offset < bytes.length;) {
    const header = bytes.subarray(offset, offset + 4).toString()
    if (!/^\d{4}$/.test(header)) return null
    const tag = header.slice(0, 2)
    const end = offset + 4 + Number(header.slice(2))
    if (end > bytes.length || fields.has(tag)) return null
    fields.set(tag, bytes.subarray(offset + 4, end))
    offset = end
  }
  return fields
}

export function openAmountPix(value = '') {
  const code = value.trim()
  if (code.length > 512 || !/6304[0-9a-f]{4}$/i.test(code)) return ''
  const bytes = Buffer.from(code, 'utf8')
  const fields = readFields(bytes)
  if (!fields || fields.has('54') || fields.get('00')?.toString() !== '01'
    || fields.get('01')?.toString() === '12' || fields.get('53')?.toString() !== '986'
    || fields.get('58')?.toString() !== 'BR') return ''

  const hasPixKey = [...fields].some(([tag, value]) => {
    if (Number(tag) < 26 || Number(tag) > 51) return false
    const account = readFields(value)
    return account?.get('00')?.toString().toLowerCase() === 'br.gov.bcb.pix'
      && Boolean(account.get('01')?.length)
  })
  if (!hasPixKey) return ''

  let crc = 0xffff
  for (const byte of bytes.subarray(0, -4)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff
    }
  }
  return crc.toString(16).padStart(4, '0').toUpperCase() === code.slice(-4).toUpperCase() ? code : ''
}
