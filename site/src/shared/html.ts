// Tiny helpers for building HTML strings safely.

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escape text for use inside HTML element content or a quoted attribute. */
export function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c])
}

/** An external link that opens in a new tab and never sends a referrer. */
export function extLink(url: string, text: string, cls = ''): string {
  const safe = /^https:\/\//i.test(url) ? url : '#'
  return `<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ''}>${esc(text)}<span class="sr-only"> (opens in a new tab)</span></a>`
}

/** Format an ISO date (YYYY-MM-DD) as e.g. "16 Dec 2026" without time-zone drift. */
export function fmtDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`
}

/** Fetch a JSON file that ships in public/ (relative to the page, so it works under any base path). */
export async function loadJson<T>(path: string): Promise<T> {
  const res = await fetch(new URL(path, document.baseURI))
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
  return (await res.json()) as T
}
