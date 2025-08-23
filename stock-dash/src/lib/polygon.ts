const API = 'https://api.polygon.io'
const KEY = (import.meta.env.VITE_POLYGON_KEY as string | undefined)?.trim()

function withKey(url: string) {
  const join = url.includes('?') ? '&' : '?'
  return `${url}${join}apiKey=${KEY}`
}

async function j<T>(url: string) {
  const res = await fetch(withKey(url))
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}${text ? ` – ${text.slice(0, 180)}` : ''}`)
  }
  return (await res.json()) as T
}

// ---- EOD rows via aggregates (1 call per symbol) ----
export async function getEodLatestTwo(symbol: string) {
  // large from-date; we'll request last 2 bars only
  const to = new Date().toISOString().slice(0, 10)
  const url = `${API}/v2/aggs/ticker/${symbol}/range/1/day/2000-01-01/${to}?adjusted=true&sort=desc&limit=2`
  const d = await j<{ results?: { t: number; c: number }[] }>(url)
  const [latest, prev] = d.results ?? []
  return {
    latestClose: latest?.c ?? null,
    prevClose: prev?.c ?? null,
    latestTs: latest?.t ?? null,
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// batch helper for a list of tickers (throttled to be gentle)
export async function getEodRows(tickers: string[]) {
  const rows: { symbol: string; price: number | null; changePct: number | null; updated?: number }[] = []
  for (const sym of tickers) {
    const { latestClose, prevClose, latestTs } = await getEodLatestTwo(sym)
    const changePct =
      latestClose != null && prevClose != null
        ? ((latestClose - prevClose) / prevClose) * 100
        : null
    rows.push({
      symbol: sym,
      price: latestClose ?? null,
      changePct,
      updated: latestTs ?? undefined,
    })
    await sleep(150) // small gap to avoid bursts (tune if needed)
  }
  return rows
}

// 30-day chart data (free)
export async function getAggsDaily(symbol: string, from: string, to: string) {
  const url = `${API}/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=120`
  const d = await j<{ results?: { t: number; c: number }[] }>(url)
  return d.results ?? []
}

// search (free)
export async function searchTickers(q: string, limit = 10) {
  const url = `${API}/v3/reference/tickers?market=stocks&active=true&search=${encodeURIComponent(
    q
  )}&limit=${limit}`
  const d = await j<{ results?: { ticker: string; name: string }[] }>(url)
  return d.results ?? []
}
