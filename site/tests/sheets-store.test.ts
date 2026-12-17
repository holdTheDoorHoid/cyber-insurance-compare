// Answer sheets, broker packet and the local answers store.
import { describe, it, expect } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { FORMS, ALL_QUESTIONS, questionById } from '../src/apply/registry'
import { SECTIONS } from '../src/apply/questions'
import { LISTED_FORMS, answerSheetBlocks, packetBlocks, type AnyForm } from '../src/apply/sheets'
import { makeTextPdf } from '../src/apply/textpdf'
import { RENAMED_QUESTIONS, cleanAnswers, effectiveAnswers, exportJson, importJson, parseSaved } from '../src/apply/store'
import { SAMPLE } from './helpers'

const ALL: AnyForm[] = [...FORMS.map(f => ({ ...f, listed: false as const })), ...LISTED_FORMS.map(f => ({ ...f, listed: true as const }))]

describe('answer sheets', () => {
  it('every listed form references only questions we ask', () => {
    for (const f of LISTED_FORMS) for (const s of f.sheet) expect(questionById(s.q), `${f.id} ${s.q}`).toBeTruthy()
  })
  it.each(ALL.map(f => [f.id, f] as const))('%s: sheet PDF builds and has every line', async (_id, f) => {
    const blocks = answerSheetBlocks(f, SAMPLE, questionById, 'December 16, 2026')
    expect(blocks.filter(b => b.kind === 'row').length).toBeGreaterThanOrEqual(f.sheet.length)
    const bytes = await makeTextPdf('t', blocks, 'footer')
    const doc = await PDFDocument.load(bytes)
    expect(doc.getPageCount()).toBeGreaterThan(0)
  })
  it('broker packet lists answered questions', async () => {
    const blocks = packetBlocks(SAMPLE, SECTIONS, ALL_QUESTIONS, ALL.slice(0, 3), 'today')
    const rows = blocks.filter(b => b.kind === 'row')
    expect(rows.length).toBeGreaterThan(20)
    await makeTextPdf('packet', blocks, 'f')
  })
})

describe('answers store', () => {
  it('export then import round-trips', () => {
    const saved = { answers: { applicant_name: 'Acme', tools: ['a', 'b'] }, selected: ['travelers_14103'] }
    expect(importJson(exportJson(saved))).toMatchObject(saved)
  })
  it('moves answers saved under a merged question id to the shared id', () => {
    const file = JSON.stringify({ kind: 'cyber-cover-compare/answers', version: 1, selected: [], answers: { bzl659_user_content: 'na' } })
    const s = importJson(file)
    expect(s.answers.arch_user_content).toBe('na')
    expect(s.answers.bzl659_user_content).toBeUndefined()
    // An answer already under the new id is kept.
    expect(parseSaved({ answers: { bzl659_user_content: 'no', arch_user_content: 'yes' } })!.answers).toEqual({ arch_user_content: 'yes' })
  })
  it('renamed question ids point at questions we still ask, and old ids are gone', () => {
    for (const [oldId, newId] of Object.entries(RENAMED_QUESTIONS)) {
      expect(questionById(newId), newId).toBeTruthy()
      expect(questionById(oldId), oldId).toBeUndefined()
    }
  })
  it('rejects files that are not ours', () => {
    expect(() => importJson('{"answers":{}}')).toThrow()
    expect(() => importJson('not json')).toThrow()
  })
  it('drops odd keys and values', () => {
    expect(cleanAnswers({ ok: 'x', 'Bad Key': 'y', n: 5, arr: ['a', 2], obj: {} })).toEqual({ ok: 'x' })
  })
  it('drops answers to follow-up questions that no longer apply', () => {
    const follow = ALL_QUESTIONS.find(q => q.showIf && 'eq' in q.showIf)!
    const parent = follow.showIf!.q
    const want = (follow.showIf as { eq: string }).eq
    const shown = effectiveAnswers({ [parent]: want, [follow.id]: 'x' }, questionById)
    expect(shown[follow.id]).toBe('x')
    const hidden = effectiveAnswers({ [parent]: want === 'no' ? 'yes' : 'no', [follow.id]: 'x' }, questionById)
    expect(hidden[follow.id]).toBeUndefined()
  })
})
