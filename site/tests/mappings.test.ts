// Static checks of every form map against the committed field listings (no PDFs needed).
import { describe, expect, it } from 'vitest'
import { FORMS, ALL_QUESTIONS, questionById } from '../src/apply/registry'
import { fillQuestions, mappedFieldNames } from '../src/apply/plan'
import type { Cond, Fill } from '../src/apply/types'
import { listingFor } from './helpers'

const condValues = (c: Cond): string[] => 'eq' in c ? [c.eq] : 'in' in c ? c.in : 'has' in c ? [c.has] : []

describe('question set', () => {
  it('has unique ids', () => {
    const ids = ALL_QUESTIONS.map(q => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('choice questions have choices and showIf points at real questions', () => {
    for (const q of ALL_QUESTIONS) {
      if (q.type === 'choice' || q.type === 'multi') expect(q.choices?.length, q.id).toBeGreaterThan(1)
      if (q.showIf) expect(questionById(q.showIf.q), `${q.id} showIf`).toBeTruthy()
    }
  })
})

describe.each(FORMS.map(f => [f.id, f] as const))('%s', (_id, form) => {
  const listing = listingFor(form)
  it('has a field listing whose hash matches', () => { expect(listing, 'research/pdf-fields listing').toBeTruthy() })
  if (!listing) return
  const fields = new Map(listing.fields.map(f => [f.name, f]))

  it('totalFields matches the PDF', () => {
    expect(form.totalFields).toBe(listing.fields.filter(f => f.type !== 'button' && f.type !== 'signature').length)
  })
  it('is fillable only if the PDF has fields and is not encrypted', () => {
    if (form.fillable) { expect(form.totalFields).toBeGreaterThan(0); expect(listing.encrypted).toBeFalsy() }
    else expect(form.fills.length).toBe(0)
  })
  it('signature fields exist in the PDF', () => {
    for (const n of form.recognize.fieldSignature) expect(fields.has(n), n).toBe(true)
  })
  it('every fill targets a real field with valid states/options', () => {
    for (const fill of form.fills) {
      const info = fields.get(fill.f)
      expect(info, `field "${fill.f}"`).toBeTruthy()
      if (!info) continue
      const states = (): string[] => {
        if (fill.kind === 'state') return [...Object.values(fill.map ?? {}), ...(fill.rules ?? []).map(r => r[1])]
        if (fill.kind === 'check') return [fill.on ?? 'Yes']
        return []
      }
      if (fill.kind === 'state' || fill.kind === 'check') {
        expect(['checkbox', 'radio'], `${fill.f} type`).toContain(info.type)
        for (const st of states()) if (st !== 'Off') expect(info.onValues, `${fill.f} on-state "${st}"`).toContain(st)
      }
      if (fill.kind === 'text' || fill.kind === 'join') expect(['text', 'dropdown'], `${fill.f} type`).toContain(info.type)
      if (fill.kind === 'select') {
        expect(['dropdown', 'optionlist', 'text'], `${fill.f} type`).toContain(info.type)
        const vals = [...Object.values(fill.map ?? {}), ...(fill.rules ?? []).map(r => r[1])]
        if (info.options) for (const v of vals) expect(info.options, `${fill.f} option "${v}"`).toContain(v)
      }
    }
  })
  it('every question referenced exists, and choice values are real', () => {
    const check = (fill: Fill) => {
      for (const q of fillQuestions(fill)) expect(questionById(q), `${form.id}: question "${q}" (field ${fill.f})`).toBeTruthy()
      if (fill.kind === 'state' || fill.kind === 'select' || fill.kind === 'check') {
        const q = questionById(fill.q)
        if (!q?.choices) return
        const valid = new Set(q.choices.map(c => c.v))
        const used = [
          ...('map' in fill && fill.map ? Object.keys(fill.map) : []),
          ...('rules' in fill && fill.rules ? fill.rules.flatMap(r => condValues(r[0])) : []),
          ...(fill.kind === 'check' ? condValues(fill.when) : []),
        ]
        for (const v of used) expect(valid.has(v), `${form.id}: "${v}" is not a choice of ${q.id}`).toBe(true)
      }
    }
    form.fills.forEach(check)
    for (const s of form.sheet) {
      const q = questionById(s.q)
      expect(q, `${form.id}: sheet question "${s.q}"`).toBeTruthy()
      if (s.has) expect(q?.choices?.some(c => c.v === s.has), `${form.id}: sheet has "${s.has}"`).toBe(true)
    }
  })
  it('maps each field at most once per kind of rule', () => {
    // Several 'check' rules may target one field (ticked wins), but two text rules may not.
    const textish = form.fills.filter(f => f.kind === 'text' || f.kind === 'join' || f.kind === 'select' || (f.kind === 'compute' && f.out !== 'state'))
    const names = textish.map(f => f.f)
    expect(names.length, `duplicate text fills in ${form.id}`).toBe(new Set(names).size)
  })
  it('has an answer sheet', () => { expect(form.sheet.length).toBeGreaterThan(0) })
  it('reports mapped fields', () => {
    const n = mappedFieldNames(form).length
    expect(n).toBeLessThanOrEqual(form.totalFields)
    console.log(`${form.id}: fills ${n} of ${form.totalFields} fields; answer sheet ${form.sheet.length} lines`)
  })
})
