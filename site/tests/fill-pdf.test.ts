// Fill each real carrier PDF (local copies only, never committed) from the sample answers and
// read the values back. Skips a form when its PDF is not present on this machine.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PDFDocument, PDFTextField, PDFDropdown, PDFName, type PDFField } from 'pdf-lib'
import { FORMS, ALL_QUESTIONS, questionById } from '../src/apply/registry'
import { planFills, mappedFieldNames } from '../src/apply/plan'
import { fillPdf, listFieldNames, toWinAnsi } from '../src/apply/fill'
import { identify, sha256Hex } from '../src/apply/recognize'
import { SAMPLE, completeAnswers, flipped, pdfPathFor } from './helpers'

function stateOf(field: PDFField): string {
  const v = field.acroField.dict.lookup(PDFName.of('V'))
  if (v instanceof PDFName) return v.decodeText()
  // Fall back to the widgets' appearance state.
  for (const w of field.acroField.getWidgets()) {
    const as = w.getAppearanceState()
    if (as && as.decodeText() !== 'Off') return as.decodeText()
  }
  return 'Off'
}

const fillable = FORMS.filter(f => f.fillable && f.fills.length)
const base = completeAnswers(SAMPLE, ALL_QUESTIONS, 'yes')

describe.each(fillable.map(f => [f.id, f] as const))('%s', (_id, form) => {
  const path = pdfPathFor(form)
  it.skipIf(!path)('is recognised by hash and by field names', async () => {
    const bytes = readFileSync(path!)
    const names = await listFieldNames(bytes)
    expect(identify(FORMS, await sha256Hex(bytes), names)?.form.id).toBe(form.id)
    expect(identify(FORMS, 'not-a-real-hash', names)?.form.id).toBe(form.id)
  })
  for (const [label, answers] of [['sample answers', base], ['flipped yes/no', flipped(base)]] as const) {
    it.skipIf(!path)(`fills from ${label} and reads back`, async () => {
      const plan = planFills(form, answers, questionById)
      const { bytes, result } = await fillPdf(readFileSync(path!), plan)
      expect(result.problems.filter(p => !p.why.startsWith('cut to')), JSON.stringify(result.problems)).toEqual([])
      const doc = await PDFDocument.load(bytes)
      const pdfForm = doc.getForm()
      for (const a of plan) {
        const field = pdfForm.getField(a.f)
        if (a.kind === 'state') expect(stateOf(field), a.f).toBe(a.value)
        else if (field instanceof PDFTextField) {
          const max = field.getMaxLength()
          const want = toWinAnsi(a.value)
          expect(field.getText(), a.f).toBe(max != null ? want.slice(0, max) : want)
        } else if (field instanceof PDFDropdown) expect(field.getSelected(), a.f).toEqual([toWinAnsi(a.value)])
      }
      if (label === 'sample answers') {
        // With every question answered, nearly every mapped field should be written.
        expect(plan.length / mappedFieldNames(form).length).toBeGreaterThan(0.8)
      }
    })
  }
})
