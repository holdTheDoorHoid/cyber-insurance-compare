// Answers live only in this browser: localStorage (when available) plus a file the visitor can
// export and import. Nothing here touches the network.
import type { Answers, AnswerValue, Question } from './types'
import { isAnswered, matches } from './plan'

const KEY = 'cic-apply-v1'
export const EXPORT_KIND = 'cyber-cover-compare/answers'

export interface Saved {
  answers: Answers
  /** Form ids the visitor chose. */
  selected: string[]
  savedAt?: string
}

export function emptySaved(): Saved { return { answers: {}, selected: [] } }

/** Keep only string / string[] values; drop anything else a hand-edited file might hold. */
export function cleanAnswers(raw: unknown): Answers {
  const out: Answers = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-z0-9_]{1,80}$/.test(k)) continue
    if (typeof v === 'string') { if (v.length <= 20000) out[k] = v }
    else if (Array.isArray(v) && v.every(x => typeof x === 'string')) out[k] = (v as string[]).slice(0, 100)
  }
  return out
}

/** Question ids that were merged into another id. Old saved answers and exported files still use
 *  the old id, so it is moved to the new one when they load (an answer already under the new id
 *  wins). Never remove an entry: an answers file from long ago may still be imported. */
export const RENAMED_QUESTIONS: Readonly<Record<string, string>> = {
  bzl659_user_content: 'arch_user_content',
}

export function migrateAnswers(a: Answers): Answers {
  const out: Answers = { ...a }
  for (const [oldId, newId] of Object.entries(RENAMED_QUESTIONS)) {
    if (!(oldId in out)) continue
    if (out[newId] === undefined) out[newId] = out[oldId]
    delete out[oldId]
  }
  return out
}

export function parseSaved(raw: unknown): Saved | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const answers = migrateAnswers(cleanAnswers(o.answers))
  const selected = Array.isArray(o.selected) ? o.selected.filter((x): x is string => typeof x === 'string').slice(0, 200) : []
  return { answers, selected, savedAt: typeof o.savedAt === 'string' ? o.savedAt : undefined }
}

/** Load what this browser saved. Returns empty state when storage is blocked or the data is bad. */
export function loadLocal(): { saved: Saved; storageOk: boolean } {
  try {
    const s = localStorage.getItem(KEY)
    if (!s) return { saved: emptySaved(), storageOk: true }
    return { saved: parseSaved(JSON.parse(s)) ?? emptySaved(), storageOk: true }
  } catch {
    return { saved: emptySaved(), storageOk: false }
  }
}

export function saveLocal(saved: Saved): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...saved, savedAt: new Date().toISOString() }))
    return true
  } catch { return false }
}

export function clearLocal(): void {
  try { localStorage.removeItem(KEY) } catch { /* storage blocked: nothing saved anyway */ }
}

/** The file the visitor downloads to keep their answers. */
export function exportJson(saved: Saved): string {
  return JSON.stringify({
    kind: EXPORT_KIND, version: 1, exportedAt: new Date().toISOString(),
    note: 'Your cyber insurance application answers. Keep this file private. Import it on the Answer once page to continue.',
    selected: saved.selected, answers: saved.answers,
  }, null, 2)
}

export function importJson(text: string): Saved {
  let raw: unknown
  try { raw = JSON.parse(text) } catch { throw new Error('This file is not an answers file (it is not valid JSON).') }
  const o = raw as Record<string, unknown> | null
  if (!o || o.kind !== EXPORT_KIND) throw new Error('This file was not exported from this page.')
  const s = parseSaved(o)
  if (!s) throw new Error('This answers file could not be read.')
  return s
}

/** Is the question shown, given the answers? Follows showIf chains (a question whose parent is
 *  hidden is hidden too). */
export function isShown(q: Question, answers: Answers, byId: (id: string) => Question | undefined, depth = 0): boolean {
  if (!q.showIf) return true
  if (depth > 10) return false
  const parent = byId(q.showIf.q)
  if (parent && !isShown(parent, answers, byId, depth + 1)) return false
  return matches(q.showIf, answers[q.showIf.q])
}

/** Answers with anything belonging to a hidden follow-up question removed, so a stale answer to
 *  a question that no longer applies never reaches a form. */
export function effectiveAnswers(answers: Answers, byId: (id: string) => Question | undefined): Answers {
  const out: Answers = {}
  for (const [k, v] of Object.entries(answers)) {
    if (!isAnswered(v as AnswerValue | undefined)) continue
    const q = byId(k)
    if (q && !isShown(q, answers, byId)) continue
    out[k] = v
  }
  return out
}
