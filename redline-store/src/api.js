export async function api(path, body) {
  const response = await fetch(`${import.meta.env.BASE_URL}api/${path}`, body === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(result?.error || 'O servidor da loja está indisponível.')
  }
  return result
}
