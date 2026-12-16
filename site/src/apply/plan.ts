// Pure logic: answers + a form map -> the value each PDF field should get.
// No DOM, no pdf-lib, so it is easy to unit-test.
import type { Answers, AnswerValue, Cond, Fill, FormMap, Question, TextFmt } from './types'

export type FieldAction =
  | { f: string; kind: 'text'; value: string }
  | { f: string; kind: 'state'; value: string }   // export/appearance state name, or 'Off'
  | { f: string; kind: 'select'; value: string }

export function isAnswered(v: AnswerValue | undefined): v is AnswerValue {
  if (v == null) return false
  if (Array.isArray(v)) return v.length > 0
  return v.trim() !== ''
}

/** Parse a number the visitor typed ("$1,250,000", "40%", "12k" is NOT accepted). */
export function toNumber(v: AnswerValue | undefined): number | null {
  if (!isAnswered(v) || Array.isArray(v)) return null
  const s = v.replace(/[$,%\s]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null
  return Number(s)
}

export function matches(cond: Cond, v: AnswerValue | undefined): boolean {
  if (!isAnswered(v)) return false
  if ('answered' in cond) return true
  if ('eq' in cond) return Array.isArray(v) ? v.includes(cond.eq) : v === cond.eq
  if ('in' in cond) return Array.isArray(v) ? v.some(x => cond.in.includes(x)) : cond.in.includes(v)
  if ('has' in cond) return Array.isArray(v) ? v.includes(cond.has) : v === cond.has
  if ('range' in cond) {
    const n = toNumber(v)
    if (n == null) return false
    const [lo, hi] = cond.range
    return (lo == null || n >= lo) && (hi == null || n <= hi)
  }
  return false
}

const YESNO: Record<string, string> = { yes: 'Yes', no: 'No', na: 'N/A', unknown: 'Unknown' }

function groupThousands(n: number): string {
  const neg = n < 0
  const [i, d] = Math.abs(n).toString().split('.')
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return (neg ? '-' : '') + g + (d ? '.' + d : '')
}

export function formatText(v: AnswerValue, fmt: TextFmt = 'text', q?: Question): string {
  const one = Array.isArray(v) ? v.join(', ') : v.trim()
  switch (fmt) {
    case 'text': return one
    case 'currency': case 'currency$': case 'number': {
      const n = toNumber(v)
      if (n == null) return one
      const s = groupThousands(Math.round(n))
      return fmt === 'currency$' ? '$' + s : s
    }
    case 'int': { const n = toNumber(v); return n == null ? one : String(Math.round(n)) }
    case 'percent': case 'percent%': {
      const n = toNumber(v)
      if (n == null) return one
      return String(n) + (fmt === 'percent%' ? '%' : '')
    }
    case 'date': {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(one)
      return m ? `${m[2]}/${m[3]}/${m[1]}` : one
    }
    case 'year': {
      const m = /^(\d{4})/.exec(one)
      return m ? m[1] : one
    }
    case 'yesno': return YESNO[one] ?? one
    case 'label': {
      const vals = Array.isArray(v) ? v : [v]
      return vals.map(x => q?.choices?.find(c => c.v === x)?.label ?? x).join(', ')
    }
  }
}

function pickState(fill: { map?: Record<string, string>; rules?: Array<[Cond, string]> }, v: AnswerValue): string | null {
  if (fill.map) {
    if (Array.isArray(v)) { for (const x of v) if (fill.map[x] != null) return fill.map[x] }
    else if (fill.map[v] != null) return fill.map[v]
  }
  for (const [c, s] of fill.rules ?? []) if (matches(c, v)) return s
  return null
}

/** Every question id a fill reads. */
export function fillQuestions(fill: Fill): string[] {
  if (fill.kind === 'join') return fill.parts.map(p => typeof p === 'string' ? p : p.q)
  if (fill.kind === 'compute') return [...fill.qs]
  const ids = [fill.q]
  if (fill.kind === 'text' && fill.when) ids.push(fill.when.q)
  return ids
}

/**
 * Work out what to write into each field. Fields whose questions are unanswered are left out
 * (the PDF keeps whatever it had). When several rules hit the same checkbox, a ticked state
 * beats 'Off'.
 */
export function planFills(map: FormMap, answers: Answers, questionById: (id: string) => Question | undefined): FieldAction[] {
  const out = new Map<string, FieldAction>()
  const put = (a: FieldAction) => {
    const prev = out.get(a.f)
    if (prev && prev.kind === 'state' && a.kind === 'state' && a.value === 'Off' && prev.value !== 'Off') return
    out.set(a.f, a)
  }
  for (const fill of map.fills) {
    switch (fill.kind) {
      case 'text': {
        const v = answers[fill.q]
        if (!isAnswered(v)) break
        if (fill.when && !matches(fill.when, answers[fill.when.q])) break
        const s = formatText(v, fill.fmt, questionById(fill.q))
        if (s) put({ f: fill.f, kind: 'text', value: (fill.prefix ?? '') + s + (fill.suffix ?? '') })
        break
      }
      case 'join': {
        const parts: string[] = []
        for (const p of fill.parts) {
          const id = typeof p === 'string' ? p : p.q
          const v = answers[id]
          if (!isAnswered(v)) continue
          parts.push(formatText(v, typeof p === 'string' ? 'text' : p.fmt, questionById(id)))
        }
        if (parts.length) put({ f: fill.f, kind: 'text', value: parts.join(fill.sep) })
        break
      }
      case 'state': {
        const v = answers[fill.q]
        if (!isAnswered(v)) break
        put({ f: fill.f, kind: 'state', value: pickState(fill, v) ?? 'Off' })
        break
      }
      case 'check': {
        const v = answers[fill.q]
        if (!isAnswered(v)) break
        put({ f: fill.f, kind: 'state', value: matches(fill.when, v) ? (fill.on ?? 'Yes') : 'Off' })
        break
      }
      case 'select': {
        const v = answers[fill.q]
        if (!isAnswered(v)) break
        const s = fill.map || fill.rules ? pickState(fill, v) : formatText(v, fill.fmt, questionById(fill.q))
        if (s != null && s !== '') put({ f: fill.f, kind: 'select', value: s })
        break
      }
      case 'compute': {
        const s = fill.fn(id => answers[id])
        if (s == null) break
        if (fill.out === 'text') { if (s !== '') put({ f: fill.f, kind: 'text', value: s }) }
        else put({ f: fill.f, kind: fill.out, value: s })
        break
      }
    }
  }
  return [...out.values()]
}

/** Distinct PDF fields a map can fill. */
export function mappedFieldNames(map: FormMap): string[] {
  return [...new Set(map.fills.map(f => f.f))]
}

/** Distinct question ids a form needs (fills + answer sheet). */
export function formQuestionIds(map: FormMap): string[] {
  const ids = new Set<string>()
  for (const f of map.fills) for (const q of fillQuestions(f)) ids.add(q)
  for (const s of map.sheet) ids.add(s.q)
  return [...ids]
}
