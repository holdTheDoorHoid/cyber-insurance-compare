// Test helpers: field listings, sample answers, synthetic answers for questions the fixture lacks.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Answers, FormMap, Question } from '../src/apply/types'

export const ROOT = join(__dirname, '..', '..')
export const FIELDS_DIR = join(ROOT, 'research', 'pdf-fields')
/** Carrier PDFs for local testing only (git-ignored, never committed). Override with CIC_FORMS_DIR. */
export const FORMS_DIR = process.env.CIC_FORMS_DIR ?? '/home/hoid/Desktop/cyber-insurance-compare/forms-private'

export interface FieldInfo { name: string; type: string; onValues?: (string | null)[]; options?: string[]; maxLength?: number }
export interface Listing { file: string; sha256: string; fields: FieldInfo[]; encrypted?: boolean }

const listings: Listing[] = readdirSync(FIELDS_DIR).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(FIELDS_DIR, f), 'utf8')))

/** Field listing whose hash is in the form's recognition list. */
export function listingFor(form: FormMap): Listing | undefined {
  return listings.find(l => form.recognize.sha256.includes(l.sha256))
}

export function pdfPathFor(form: FormMap): string | null {
  const l = listingFor(form)
  if (!l) return null
  const p = join(FORMS_DIR, l.file)
  return existsSync(p) ? p : null
}

export const SAMPLE: Answers = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'sample-answers.json'), 'utf8'))

/** Fill in a plausible answer for every question the fixture does not cover. */
export function completeAnswers(base: Answers, questions: Question[], flavour: 'yes' | 'no' = 'yes'): Answers {
  const a: Answers = { ...base }
  for (const q of questions) {
    if (a[q.id] !== undefined) continue
    switch (q.type) {
      case 'yesno': case 'yesno_na': case 'yesno_unknown': a[q.id] = flavour; break
      case 'choice': a[q.id] = q.choices![flavour === 'yes' ? 0 : q.choices!.length - 1].v; break
      case 'multi': a[q.id] = flavour === 'yes' ? q.choices!.slice(0, 2).map(c => c.v) : [q.choices![q.choices!.length - 1].v]; break
      case 'number': a[q.id] = '250'; break
      case 'currency': a[q.id] = '50000'; break
      case 'percent': a[q.id] = '10'; break
      case 'date': a[q.id] = '2027-01-15'; break
      case 'year': a[q.id] = '2010'; break
      case 'email': a[q.id] = 'someone@example.com'; break
      case 'tel': a[q.id] = '215-555-0123'; break
      case 'state': a[q.id] = 'PA'; break
      default: a[q.id] = `Sample ${q.id}`
    }
  }
  return a
}

/** The same answers with every yes/no flipped, to exercise "No" states. */
export function flipped(a: Answers): Answers {
  const out: Answers = {}
  for (const [k, v] of Object.entries(a)) out[k] = v === 'yes' ? 'no' : v === 'no' ? 'yes' : v
  return out
}
