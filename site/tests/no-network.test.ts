// The Answer-once page must never send anything anywhere (D-3, D-8). This builds the site into a
// scratch folder inside node_modules/.cache and checks:
//  1. the built apply.html carries a CSP with connect-src 'none' and form-action 'none';
//  2. no script the page loads (its entry and every chunk it imports) contains a network API;
//  3. the page has no <form>, external script, stylesheet, image or iframe.
import { describe, it, expect, beforeAll } from 'vitest'
import { build } from 'vite'
import { readFileSync, rmSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'

const SITE = resolve(__dirname, '..')
const OUT = join(SITE, 'node_modules', '.cache', 'no-network-dist')

const NETWORK_APIS: Array<[string, RegExp]> = [
  ['fetch()', /\bfetch\s*\(/],
  ['XMLHttpRequest', /XMLHttpRequest/],
  ['navigator.sendBeacon', /sendBeacon/],
  ['WebSocket', /\bWebSocket\b/],
  ['EventSource', /\bEventSource\b/],
  ['RTCPeerConnection', /RTCPeerConnection/],
  ['import() of a remote URL', /import\(\s*["'`]https?:/],
  ['new Image() beacon', /new\s+Image\s*\(/],
  ['importScripts', /importScripts/],
]

let html = ''
const scripts = new Map<string, string>()

/** Follow static and dynamic imports from the page's entry scripts. */
function collect(file: string): void {
  if (scripts.has(file) || !existsSync(file)) return
  const src = readFileSync(file, 'utf8')
  scripts.set(file, src)
  // Static imports, and dynamic import() calls (the minifier may quote those with backticks).
  const specs = [...src.matchAll(/(?:import|from)\s*\(?\s*["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g)].map(m => m[1])
  for (const s of specs) collect(resolve(dirname(file), s))
}

beforeAll(async () => {
  rmSync(OUT, { recursive: true, force: true })
  await build({ root: SITE, logLevel: 'error', build: { outDir: OUT, emptyOutDir: true } })
  html = readFileSync(join(OUT, 'apply.html'), 'utf8')
  for (const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+\.js)"/g)) collect(resolve(OUT, m[1]))
}, 120_000)

describe('Answer once page sends nothing', () => {
  it('has a CSP that blocks network requests and form posts', () => {
    const m = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)
    expect(m, 'CSP meta tag missing from built apply.html').toBeTruthy()
    const csp = m![1]
    expect(csp).toContain("connect-src 'none'")
    expect(csp).toContain("form-action 'none'")
    expect(csp).toMatch(/script-src 'self'(;|$)/)
    // The CSP must come before any script so it applies to all of them.
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'))
  })

  it('loads scripts only from this site', () => {
    expect(scripts.size).toBeGreaterThan(0)
    // Sanity: the scanned scripts really include the PDF filler (pdf-lib), not just a stub.
    expect([...scripts.values()].some(s => s.includes('AcroForm'))).toBe(true)
    // pdf-lib is loaded on demand: it must not be in the page's first script.
    const entry = [...scripts.entries()].find(([f]) => /\/apply-[^/]+\.js$/.test(f))
    expect(entry, 'apply entry script').toBeTruthy()
    expect(entry![1].includes('AcroForm'), 'pdf-lib bundled into the entry script').toBe(false)
    expect(html).not.toMatch(/<script[^>]+src="(https?:)?\/\//)
    expect(html).not.toMatch(/<link[^>]+href="(https?:)?\/\//)
    expect(html).not.toMatch(/<(form|iframe|img)\b/i)
  })

  it('no script the page loads uses a network API', () => {
    const hits: string[] = []
    for (const [file, src] of scripts) {
      for (const [name, re] of NETWORK_APIS) if (re.test(src)) hits.push(`${file.slice(OUT.length + 1)}: ${name}`)
    }
    expect(hits).toEqual([])
  })
})
