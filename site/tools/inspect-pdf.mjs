#!/usr/bin/env node
// List a PDF's AcroForm fields and its SHA-256, using pdf-lib.
//
// Usage:
//   node tools/inspect-pdf.mjs <file.pdf> [...more.pdf]          print JSON to stdout
//   node tools/inspect-pdf.mjs --out <dir> <file.pdf> [...]      write <dir>/<basename>.json
//
// The output contains only field names, field types, export/option values, page numbers,
// widget rectangles and the file hash. It never contains the form's printed text, so it is safe
// to commit even though the carrier PDFs themselves are copyrighted and must never be committed.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { basename, join } from 'node:path'
import {
  PDFDocument, PDFTextField, PDFCheckBox, PDFRadioGroup, PDFDropdown, PDFOptionList,
  PDFButton, PDFSignature, PDFName, PDFDict, PDFArray,
} from 'pdf-lib'

function fieldType(f) {
  if (f instanceof PDFTextField) return 'text'
  if (f instanceof PDFCheckBox) return 'checkbox'
  if (f instanceof PDFRadioGroup) return 'radio'
  if (f instanceof PDFDropdown) return 'dropdown'
  if (f instanceof PDFOptionList) return 'optionlist'
  if (f instanceof PDFButton) return 'button'
  if (f instanceof PDFSignature) return 'signature'
  return 'unknown'
}

// Export ("on") values of each widget of a checkbox / radio, read from the appearance dict.
function onValues(field) {
  const out = []
  for (const w of field.acroField.getWidgets()) {
    const ap = w.dict.lookup(PDFName.of('AP'))
    let v = null
    if (ap instanceof PDFDict) {
      const n = ap.lookup(PDFName.of('N'))
      if (n instanceof PDFDict) {
        for (const k of n.keys()) {
          const s = k.decodeText()
          if (s !== 'Off') { v = s; break }
        }
      }
    }
    out.push(v)
  }
  return out
}

// True when the trailer names an /Encrypt dictionary. pdf-lib cannot decrypt, so encrypted forms
// (Beazley F00863) cannot be filled in the browser; we record the flag so the page can say so.
export function isEncrypted(bytes) {
  return Buffer.from(bytes).includes(Buffer.from('/Encrypt'))
}

export async function inspect(bytes) {
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  const encrypted = isEncrypted(bytes)
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })
  const pages = doc.getPages()
  const pageIndex = new Map(pages.map((p, i) => [p.ref.toString(), i + 1]))
  const catalogAcro = doc.catalog.lookup(PDFName.of('AcroForm'))
  const hasAcroForm = catalogAcro instanceof PDFDict
  let xfa = false
  if (hasAcroForm) xfa = catalogAcro.has(PDFName.of('XFA'))
  const fields = []
  if (hasAcroForm) {
    const form = doc.getForm()
    for (const f of form.getFields()) {
      const type = fieldType(f)
      const widgets = f.acroField.getWidgets().map((w, i) => {
        const r = w.getRectangle()
        const pRef = w.P()
        let page = pRef ? pageIndex.get(pRef.toString()) ?? null : null
        if (page == null) {
          // Some producers omit /P; find the page whose /Annots holds this widget.
          for (let pi = 0; pi < pages.length; pi++) {
            const annots = pages[pi].node.lookup(PDFName.of('Annots'))
            if (annots instanceof PDFArray && annots.asArray().some(a => a.toString() === doc.context.getObjectRef?.(w.dict)?.toString())) { page = pi + 1; break }
          }
        }
        return { page, rect: [r.x, r.y, r.width, r.height].map(n => Math.round(n * 10) / 10), i }
      })
      const entry = { name: f.getName(), type }
      if (type === 'checkbox' || type === 'radio') entry.onValues = onValues(f)
      if (type === 'radio') entry.options = f.getOptions()
      if (type === 'dropdown' || type === 'optionlist') entry.options = f.getOptions()
      if (type === 'text') { const ml = f.getMaxLength(); if (ml != null) entry.maxLength = ml }
      entry.readOnly = f.isReadOnly() || undefined
      entry.widgets = widgets.map(({ page, rect }) => ({ page, rect }))
      fields.push(entry)
    }
  }
  return { sha256, size: bytes.length, encrypted, pageCount: pages.length, hasAcroForm, xfa, fieldCount: fields.length, fields }
}

async function main() {
  const args = process.argv.slice(2)
  let outDir = null
  if (args[0] === '--out') { outDir = args[1]; args.splice(0, 2) }
  if (!args.length) { console.error('usage: inspect-pdf.mjs [--out dir] file.pdf ...'); process.exit(2) }
  if (outDir) await mkdir(outDir, { recursive: true })
  for (const file of args) {
    const bytes = await readFile(file)
    let res
    try {
      res = { file: basename(file), ...(await inspect(bytes)) }
    } catch (e) {
      // pdf-lib could not parse it: record the hash anyway so the page can still recognise the
      // file and explain that it can only offer the answer sheet.
      res = { file: basename(file), sha256: createHash('sha256').update(bytes).digest('hex'), size: bytes.length, encrypted: isEncrypted(bytes),
        pdfLibError: String(e && e.message || e), hasAcroForm: null, fieldCount: 0, fields: [] }
    }
    if (outDir) {
      const dest = join(outDir, basename(file).replace(/\.pdf$/i, '') + '.json')
      await writeFile(dest, JSON.stringify(res, null, 1) + '\n')
      console.log(`${res.file}: ${res.fieldCount} fields, ${res.pageCount} pages, acroform=${res.hasAcroForm}${res.xfa ? ' (XFA)' : ''}${res.pdfLibError ? ' ERROR ' + res.pdfLibError : ''}`)
    } else {
      console.log(JSON.stringify(res, null, 1))
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1) })
