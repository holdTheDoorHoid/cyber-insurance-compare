// Work out which carrier form a dropped PDF is. Everything happens locally:
// SHA-256 via the Web Crypto API, field names via pdf-lib.
import type { FormMap } from './types'

export async function sha256Hex(bytes: ArrayBuffer | Uint8Array): Promise<string> {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  const digest = await crypto.subtle.digest('SHA-256', buf as Uint8Array<ArrayBuffer>)
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export type Match = { form: FormMap; how: 'exact' | 'fields'; score: number }

/** Score a list of field names against a form's signature (fraction of signature names present). */
export function signatureScore(form: FormMap, fieldNames: string[]): number {
  const sig = form.recognize.fieldSignature
  if (!sig.length || !fieldNames.length) return 0
  const have = new Set(fieldNames)
  return sig.filter(n => have.has(n)).length / sig.length
}

/**
 * Identify a PDF. Exact hash match wins. Otherwise the form whose signature fields are present
 * (>= minMatch, default 0.8) and whose field count is within 15% of ours. Returns null when
 * nothing fits, so the page can say "not recognised" and fall back to the answer sheet.
 */
export function identify(forms: FormMap[], hash: string, fieldNames: string[]): Match | null {
  for (const form of forms) if (form.recognize.sha256.includes(hash)) return { form, how: 'exact', score: 1 }
  let best: Match | null = null
  for (const form of forms) {
    if (!form.fillable) continue
    const score = signatureScore(form, fieldNames)
    const countOk = Math.abs(fieldNames.length - form.totalFields) <= Math.max(3, form.totalFields * 0.15)
    if (score >= (form.recognize.minMatch ?? 0.8) && countOk && (!best || score > best.score)) best = { form, how: 'fields', score }
  }
  return best
}
