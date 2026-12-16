// Build src/apply/listed-forms.json: the forms in research/forms.json that have no mapping file
// in src/apply/forms/ yet. They appear on the Answer-once page as "answer sheet only": the sheet
// lists each printed question number whose research field id matches one of our question ids, and
// names the rest (our abbreviated research wording) so the visitor knows to answer them on the form.
//
// Run from site/: node tools/gen-listed-forms.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = join(dirname(fileURLToPath(import.meta.url)), '..')
const research = JSON.parse(readFileSync(join(site, '..', 'research', 'forms.json'), 'utf8'))
const formsDir = join(site, 'src', 'apply', 'forms')

// Question ids we ask: master list plus every extra declared in a mapping file.
let src = readFileSync(join(site, 'src', 'apply', 'questions.ts'), 'utf8')
const mapped = new Set()
for (const f of readdirSync(formsDir)) {
  const text = readFileSync(join(formsDir, f), 'utf8')
  src += text
  const m = /export const \w+: FormMap = \{\s*id: ['"]([a-z0-9_]+)['"]/.exec(text)
  if (m) mapped.add(m[1])
}
const ids = new Set([...src.matchAll(/id: ['"]([a-z0-9_]+)['"]/g)].map(m => m[1]))

// Editions written for other countries. The site is for US businesses (D-1), so these are left
// out of the picker rather than offered as answer sheets.
const NON_US = new Set([
  'beazley_long_sub20m',     // UK: revenues below GBP 20M
  'beazley_bbr_below35m',    // Canadian BBR edition (CAN_DMS footer, Canadian dollars)
  'aig_cyberedge_ransomware', // AIG Australia CyberEdge proposal form
])

const out = []
for (const f of research.forms) {
  if (mapped.has(f.id) || NON_US.has(f.id)) continue
  const sheet = []
  const unmatched = []
  const seen = new Set()
  for (const q of f.questions ?? []) {
    const n = String(q.q ?? '').trim() || '-'
    if (ids.has(q.field)) {
      const key = n + '|' + q.field
      if (seen.has(key)) continue
      seen.add(key)
      sheet.push({ n, q: q.field })
    } else unmatched.push({ n, text: String(q.wording ?? q.field) })
  }
  out.push({
    id: f.id, carrier: f.carrier, title: f.title, formNumber: f.form_number ?? '', edition: f.edition ?? '',
    kind: f.kind, sourceUrl: f.url ?? '', sheet, unmatched,
  })
}
writeFileSync(join(site, 'src', 'apply', 'listed-forms.json'), JSON.stringify(out, null, 1) + '\n')
console.log(`listed ${out.length} unmapped forms; ${out.reduce((a, f) => a + f.sheet.length, 0)} sheet lines`)
