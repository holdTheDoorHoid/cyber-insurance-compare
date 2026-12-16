// Apply a fill plan to a PDF with pdf-lib. Runs the same in the browser and in node tests.
// Nothing here touches the network: pdf-lib embeds its standard Helvetica font from memory.
import {
  PDFDocument, PDFName, PDFTextField, PDFCheckBox, PDFRadioGroup, PDFDropdown, PDFOptionList,
  type PDFField,
} from 'pdf-lib'
import type { FieldAction } from './plan'

export interface FillResult {
  /** Field names we wrote. */
  written: string[]
  /** Field names the plan mentions that this PDF does not have, or values it rejected. */
  problems: Array<{ f: string; why: string }>
}

// Standard PDF fonts only cover Windows-1252. Replace what they cannot draw instead of failing.
const WINANSI_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ')
export function toWinAnsi(s: string): string {
  return s
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-').replace(/…/g, '...')
    .replace(/\r\n?/g, '\n')
    .split('')
    .map(ch => {
      const c = ch.charCodeAt(0)
      if (ch === '\n' || (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WINANSI_EXTRA.has(ch)) return ch
      return '?'
    })
    .join('')
}

/** Set a checkbox or radio by appearance-state name. Works for Travelers-style single
 *  checkbox fields whose widgets carry different on-states (Yes / No / N/A). */
export function setButtonState(field: PDFField, state: string): void {
  const acro = field.acroField
  const widgets = acro.getWidgets()
  const off = PDFName.of('Off')
  if (state === 'Off') {
    for (const w of widgets) w.setAppearanceState(off)
    acro.dict.set(PDFName.of('V'), off)
    return
  }
  const onName = PDFName.of(state)
  let hit = false
  for (const w of widgets) {
    const on = w.getOnValue()
    if (on && on.decodeText() === state) { w.setAppearanceState(onName); hit = true }
    else w.setAppearanceState(off)
  }
  if (!hit) throw new Error(`no widget with state "${state}"`)
  acro.dict.set(PDFName.of('V'), onName)
}

export function applyPlan(doc: PDFDocument, plan: FieldAction[]): FillResult {
  const form = doc.getForm()
  const written: string[] = []
  const problems: FillResult['problems'] = []
  for (const a of plan) {
    let field: PDFField
    try { field = form.getField(a.f) } catch { problems.push({ f: a.f, why: 'field not in this PDF' }); continue }
    try {
      if (a.kind === 'text') {
        if (field instanceof PDFTextField) {
          let v = toWinAnsi(a.value)
          const max = field.getMaxLength()
          if (max != null && v.length > max) { problems.push({ f: a.f, why: `cut to ${max} characters` }); v = v.slice(0, max) }
          field.setText(v)
        } else if (field instanceof PDFDropdown) {
          if (field.getOptions().includes(a.value)) field.select(a.value)
          else if (field.isEditable()) field.select(toWinAnsi(a.value))
          else throw new Error(`"${a.value}" is not one of the choices`)
        } else throw new Error('not a text field')
      } else if (a.kind === 'state') {
        if (!(field instanceof PDFCheckBox || field instanceof PDFRadioGroup)) throw new Error('not a checkbox/radio')
        setButtonState(field, a.value)
      } else {
        if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
          if (!field.getOptions().includes(a.value)) {
            if (field instanceof PDFDropdown && field.isEditable()) { field.select(toWinAnsi(a.value)) }
            else throw new Error(`"${a.value}" is not one of the choices`)
          } else field.select(a.value)
        } else if (field instanceof PDFTextField) field.setText(toWinAnsi(a.value))
        else throw new Error('not a dropdown')
      }
      written.push(a.f)
    } catch (e) {
      problems.push({ f: a.f, why: e instanceof Error ? e.message : String(e) })
    }
  }
  return { written, problems }
}

/** Load, fill, save. Returns the new PDF bytes. */
export async function fillPdf(bytes: Uint8Array | ArrayBuffer, plan: FieldAction[]): Promise<{ bytes: Uint8Array; result: FillResult }> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false })
  const result = applyPlan(doc, plan)
  const out = await doc.save({ updateFieldAppearances: true })
  return { bytes: out, result }
}

/** Field names in a PDF (empty if it has no form or cannot be parsed). */
export async function listFieldNames(bytes: Uint8Array | ArrayBuffer): Promise<string[]> {
  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })
    return doc.getForm().getFields().map(f => f.getName())
  } catch { return [] }
}
