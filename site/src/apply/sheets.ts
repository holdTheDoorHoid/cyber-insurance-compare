// Answer sheets (one per form, keyed to the form's own question numbers) and the broker packet
// (every answer, by section). Both are built as plain blocks, then turned into a PDF in memory.
import type { Answers, AnswerValue, FormMap, Question, SheetItem } from './types'
import { formatText, isAnswered } from './plan'
import type { Block } from './textpdf'
import listedRaw from './listed-forms.json'

/** A form from research/forms.json that has no mapping file yet: answer sheet only. */
export interface ListedForm {
  id: string; carrier: string; title: string; formNumber: string; edition: string; kind: string
  sourceUrl: string; sheet: SheetItem[]; unmatched: Array<{ n: string; text: string }>
}
export const LISTED_FORMS: ListedForm[] = listedRaw as ListedForm[]

/** Anything the page lists: a mapped form, or a listed one. */
export type AnyForm = (FormMap & { listed?: false }) | (ListedForm & { listed: true; fillable?: false })

export const TRUTH_SHORT =
  'Every answer must be true and complete. The insurer relies on what you tell it; a wrong or missing answer ' +
  'can lead to a claim being refused or the policy being cancelled. This site does not advise on how to answer. ' +
  'Check every answer against the official form and with your broker before you sign.'

export const KIND_LABEL: Record<string, string> = {
  new_business: 'New application',
  renewal: 'Renewal',
  supplemental_mfa: 'Supplement: multi-factor authentication',
  supplemental_ransomware: 'Supplement: ransomware',
  supplemental_other: 'Supplement',
}

/** An answer in words, for sheets and the packet. */
export function displayAnswer(q: Question | undefined, v: AnswerValue | undefined): string {
  if (!isAnswered(v)) return ''
  if (!q) return formatText(v)
  switch (q.type) {
    case 'yesno': case 'yesno_na': case 'yesno_unknown': return formatText(v, 'yesno')
    case 'choice': case 'multi': return formatText(v, 'label', q)
    case 'currency': return formatText(v, 'currency$')
    case 'number': return formatText(v, 'number')
    case 'percent': return formatText(v, 'percent%')
    case 'date': return formatText(v, 'date')
    default: return formatText(v)
  }
}

function sheetAnswer(item: SheetItem, q: Question | undefined, answers: Answers): string {
  const v = answers[item.q]
  if (!isAnswered(v)) return ''
  if (item.has) {
    const vals = Array.isArray(v) ? v : [v]
    return vals.includes(item.has) ? 'Yes' : 'No'
  }
  return displayAnswer(q, v)
}

function sheetLabel(item: SheetItem, q: Question | undefined): string {
  let label = q?.label ?? item.q
  if (item.has && q?.choices) {
    const c = q.choices.find(x => x.v === item.has)
    if (c) label = `${label}: ${c.label}?`
  }
  return label
}

export function formHeading(f: AnyForm): string {
  return `${f.carrier} - ${f.title}`
}
export function formMeta(f: AnyForm): string {
  return [f.formNumber && `Form ${f.formNumber}`, f.edition && `edition ${f.edition}`, KIND_LABEL[f.kind]].filter(Boolean).join(' · ')
}

/** Count of sheet lines answered / total (unique questions). */
export function sheetProgress(f: AnyForm, answers: Answers): { done: number; total: number } {
  const ids = new Set(f.sheet.map(s => s.q))
  let done = 0
  for (const id of ids) if (isAnswered(answers[id])) done++
  return { done, total: ids.size }
}

export function answerSheetBlocks(f: AnyForm, answers: Answers, byId: (id: string) => Question | undefined, today: string): Block[] {
  const blocks: Block[] = [
    { kind: 'h1', text: `Answer sheet: ${formHeading(f)}` },
    { kind: 'p', text: formMeta(f), muted: true },
    { kind: 'p', text: `Prepared ${today} in your browser. Use it to copy your answers onto the official form, which you can get from ${f.sourceUrl || 'the insurer or your broker'}. The numbers on the left are the form's own question numbers. The wording is ours, shortened; the official form's wording is what counts.`, size: 9.5 },
    { kind: 'box', text: TRUTH_SHORT },
  ]
  const missing = f.sheet.filter(s => !isAnswered(answers[s.q])).length
  if (missing) blocks.push({ kind: 'p', text: `${missing} line(s) below are not answered yet.`, muted: true })
  blocks.push({ kind: 'h2', text: 'Your answers' })
  for (const item of f.sheet) {
    const q = byId(item.q)
    const a = sheetAnswer(item, q, answers)
    blocks.push({ kind: 'row', n: item.n, label: sheetLabel(item, q), answer: a, missing: !a, note: item.note })
  }
  if (f.listed && f.unmatched.length) {
    blocks.push({ kind: 'h2', text: 'Also on this form: answer these directly on the form' })
    blocks.push({ kind: 'p', text: 'This page does not ask these yet. Short descriptions from our research notes:', muted: true, size: 9 })
    for (const u of f.unmatched) blocks.push({ kind: 'row', n: u.n, label: u.text, answer: '(answer on the form)' })
  }
  blocks.push({ kind: 'h2', text: 'Left for you' })
  blocks.push({ kind: 'p', text: 'Signatures, signature dates and any section for the agent or broker are always left for you and them to complete on the official form.', size: 9.5 })
  return blocks
}

export function packetBlocks(
  answers: Answers, sections: Array<{ id: string; title: string }>, questions: Question[],
  forms: AnyForm[], today: string,
): Block[] {
  const name = typeof answers.applicant_name === 'string' && answers.applicant_name.trim() ? answers.applicant_name.trim() : 'the applicant'
  const blocks: Block[] = [
    { kind: 'h1', text: `Cyber insurance answers for ${name}` },
    { kind: 'p', text: `Prepared ${today} by the applicant on the Cyber Cover Compare "Answer once" page, entirely in their own browser. This is not an application and it was not sent to anyone. It collects the applicant's answers in one place for a broker or agent to review.`, size: 9.5 },
    { kind: 'box', text: TRUTH_SHORT },
  ]
  if (forms.length) {
    blocks.push({ kind: 'h2', text: 'Forms the applicant is preparing' })
    for (const f of forms) blocks.push({ kind: 'p', text: `- ${formHeading(f)} (${formMeta(f)})`, size: 9.5 })
  }
  for (const s of sections) {
    const qs = questions.filter(q => q.section === s.id && isAnswered(answers[q.id]))
    if (!qs.length) continue
    blocks.push({ kind: 'h2', text: s.title })
    for (const q of qs) blocks.push({ kind: 'row', n: '', label: q.label, answer: displayAnswer(q, answers[q.id]) })
  }
  return blocks
}
