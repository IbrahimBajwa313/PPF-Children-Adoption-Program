export async function fetcher(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, credentials: "include" })
  if (!res.ok) {
    let message = `Request failed: ${res.status}`
    try {
      const j = await res.json()
      message = j.error || message
    } catch {}
    throw new Error(message)
  }
  return res.json()
}
