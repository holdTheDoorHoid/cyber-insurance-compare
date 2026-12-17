// The "Answer once" page. Everything runs in this browser tab: answers are kept in localStorage
// (and in files the visitor exports), PDFs are read from files the visitor picks, filled with
// pdf-lib and handed back as downloads. Nothing is sent anywhere (D-3, D-8); the built page also
// carries a Content-Security-Policy with connect-src 'none' (see vite.config.ts).
import type { Answers, AnswerValue, FormMap, Question, SectionId } from './types'
import { SECTIONS, US_STATES } from './questions'
import { ALL_QUESTIONS, CORE_IDS, FORMS, questionById } from './registry'
import { formQuestionIds, isAnswered, planFills, toNumber } from './plan'
import { identify, sha256Hex } from './recognize'
// pdf-lib is large: load it only when the visitor makes a PDF or drops one in.
const loadPdf = () => import('./pdf')
import {
  type AnyForm, LISTED_FORMS, TRUTH_SHORT, answerSheetBlocks, formHeading, formMeta, packetBlocks,
} from './sheets'
import {
  type Saved, clearLocal, effectiveAnswers, exportJson, importJson, isShown, loadLocal, saveLocal,
} from './store'

// ------------------------------------------------------------------ helpers
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ESC[c])
const safeUrl = (u: string) => (/^https:\/\//i.test(u) ? u : '')
const extLink = (url: string, text: string) => {
  const u = safeUrl(url)
  return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(text)}<span class="sr-only"> (opens in a new tab)</span></a>` : ''
}
const today = () => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

/** Hand the visitor a file. Uses a blob: URL, so nothing goes over the network. */
function download(name: string, data: Uint8Array | string, type: string): void {
  const blob = new Blob([data as BlobPart], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name; a.style.display = 'none'
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// ------------------------------------------------------------------ forms
const MAPPED: AnyForm[] = FORMS.map(f => ({ ...f, listed: false as const }))
const LISTED: AnyForm[] = LISTED_FORMS.map(f => ({ ...f, listed: true as const }))
const ALL_FORMS: AnyForm[] = [...MAPPED, ...LISTED]
const formIndex = new Map(ALL_FORMS.map(f => [f.id, f]))

/** Other names a link may use for a form (the compare page links apply.html#<research form id>,
 *  which are the same ids we use; old or alternative spellings go here). */
const ALIASES: Record<string, string> = {}
function resolveFormId(raw: string): string | null {
  const id = decodeURIComponent(raw).trim().toLowerCase().replace(/-/g, '_')
  if (formIndex.has(id)) return id
  return ALIASES[id] && formIndex.has(ALIASES[id]) ? ALIASES[id] : null
}

const isFillable = (f: AnyForm): boolean => !f.listed && f.fillable
function questionIdsFor(f: AnyForm): string[] {
  return f.listed ? [...new Set(f.sheet.map(s => s.q))] : formQuestionIds(f as FormMap)
}
const shortName = (f: AnyForm) => `${f.carrier} ${f.formNumber || f.title}`

// ------------------------------------------------------------------ state
const loaded = loadLocal()
let storageOk = loaded.storageOk
const state: Saved = loaded.saved
state.selected = state.selected.filter(id => formIndex.has(id))
let lastSaved: Date | null = loaded.saved.savedAt ? new Date(loaded.saved.savedAt) : null
let saveTimer: number | undefined

function scheduleSave(): void {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    storageOk = saveLocal(state)
    if (storageOk) lastSaved = new Date()
    renderSaveStatus()
  }, 300)
}
const eff = (): Answers => effectiveAnswers(state.answers, questionById)

// ------------------------------------------------------------------ page skeleton
let root: HTMLElement
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T

export function mountApply(main: HTMLElement): void {
  root = main
  main.classList.add('apply')
  main.innerHTML = `
<h1>Answer once</h1>
<p class="lede">Answer the common cyber insurance application questions one time. This page then fills in insurers'
official application PDFs, or makes a printable answer sheet keyed to each form's own question numbers.</p>
<div class="note note-warn truth" role="note">
  <p><strong>Your answers must be true and complete.</strong> An application is a statement the insurer relies on.
  A wrong or missing answer can lead to a claim being refused or the policy being cancelled. This site does not tell
  you how to answer; the short explanations under some questions only explain terms. Check every answer on the
  official form, and with your broker or agent, before you sign it.</p>
  <p><strong>Nothing you type leaves this browser.</strong> There is no account and no server. Answers are saved in
  this browser only, and PDFs are filled on your own computer. The site never sends an application to an insurer.</p>
</div>

<nav class="steps no-print" aria-label="Steps">
  <a href="#step-forms">1. Choose forms</a><a href="#step-questions">2. Answer</a><a href="#step-output">3. Get your forms</a>
</nav>

<section id="step-forms" aria-labelledby="h-forms">
  <h2 id="h-forms">1. Choose the forms you need</h2>
  <p class="muted">Pick the insurers' applications you plan to send (your broker can tell you which). The questions in
  step 2 grow to cover what each chosen form asks. You can change this at any time.</p>
  <p class="legend small"><span class="badge badge-fill">Fills the PDF</span> we fill the official PDF for you ·
  <span class="badge">Answer sheet</span> we make a sheet to copy from</p>
  <div id="form-list"></div>
</section>

<section id="step-questions" aria-labelledby="h-questions">
  <h2 id="h-questions">2. Answer the questions</h2>
  <div class="toolbar card no-print">
    <p id="save-status" class="small" role="status"></p>
    <div class="row">
      <button type="button" class="btn" id="btn-export">Export my answers</button>
      <label class="btn" for="file-import">Import answers</label>
      <input type="file" id="file-import" accept=".json,application/json" class="sr-only">
      <button type="button" class="btn btn-danger" id="btn-clear">Clear my answers</button>
      <label class="only-open-toggle small"><input type="checkbox" id="only-open"> Only show unanswered</label>
    </div>
    <p id="import-msg" class="small" role="alert"></p>
  </div>
  <p id="q-scope" class="muted"></p>
  <div class="q-layout">
    <nav id="section-nav" class="section-nav no-print" aria-label="Question sections"></nav>
    <div id="questions"></div>
  </div>
</section>

<section id="step-output" aria-labelledby="h-output">
  <h2 id="h-output">3. Get your forms</h2>
  <p class="muted">For forms we can fill: download the official PDF from the insurer (link on each card), then drop it
  here. You get a filled copy to check, sign and send through your broker. For every form you can also download an
  answer sheet, and a "broker packet" with all your answers.</p>
  <div id="dropzone" class="dropzone" tabindex="0" role="button" aria-describedby="dz-help">
    <p><strong>Drop an official application PDF here</strong>, or <span class="link-like">choose a file</span>.</p>
    <p id="dz-help" class="small muted">We work out which form it is and fill it. The file is read on your computer only.</p>
    <input type="file" id="file-pdf" accept=".pdf,application/pdf" class="sr-only" tabindex="-1">
  </div>
  <div id="drop-result" aria-live="polite"></div>
  <div class="row packet-row">
    <button type="button" class="btn btn-primary" id="btn-packet">Download broker packet (PDF)</button>
    <span class="small muted">Every answer you gave, grouped by topic, to share with your broker or agent.</span>
  </div>
  <div id="output-list" class="stack"></div>
</section>`

  wireToolbar()
  wireDropzone()
  $('#btn-packet').addEventListener('click', () => { void downloadPacket() })
  $('#form-list').addEventListener('change', e => {
    const t = e.target as HTMLInputElement
    if (t.name !== 'form') return
    const set = new Set(state.selected)
    if (t.checked) set.add(t.value); else set.delete(t.value)
    state.selected = ALL_FORMS.filter(f => set.has(f.id)).map(f => f.id)
    scheduleSave()
    renderQuestions(); renderOutputs()
  })
  renderForms()
  renderQuestions()
  renderOutputs()
  renderSaveStatus()
  applyHash(true)
  window.addEventListener('hashchange', () => applyHash(false))
}

// ------------------------------------------------------------------ step 1: forms
function formBadge(f: AnyForm): string {
  if (isFillable(f)) {
    const m = f as FormMap
    const n = new Set(m.fills.map(x => x.f)).size
    return `<span class="badge badge-fill">Fills the PDF</span> <span class="small muted">${n} of ${m.totalFields} boxes</span>`
  }
  return '<span class="badge">Answer sheet</span>'
}

function formCard(f: AnyForm): string {
  const checked = state.selected.includes(f.id) ? ' checked' : ''
  const why = f.listed ? 'Not mapped yet: we list the questions we can answer for you on the sheet.'
    : !f.fillable ? (f as FormMap).notFillableReason ?? '' : ''
  return `<div class="form-pick" id="${esc(f.id)}">
  <label><input type="checkbox" name="form" value="${esc(f.id)}"${checked}>
    <span><span class="fp-title">${esc(f.title)}</span>
    <span class="small muted fp-meta">${esc(formMeta(f))}</span></span></label>
  <div class="fp-side">${formBadge(f)} ${f.sourceUrl ? `<span class="small">${extLink(f.sourceUrl, 'Official PDF')}</span>` : ''}
  ${why ? `<p class="small muted">${esc(why)}</p>` : ''}</div>
</div>`
}

function groupByCarrier(forms: AnyForm[]): string {
  const groups = new Map<string, AnyForm[]>()
  for (const f of forms) { if (!groups.has(f.carrier)) groups.set(f.carrier, []); groups.get(f.carrier)!.push(f) }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([c, fs]) => `<fieldset class="carrier"><legend>${esc(c)}</legend>${fs.map(formCard).join('')}</fieldset>`).join('')
}

function renderForms(): void {
  const listedSelected = LISTED.some(f => state.selected.includes(f.id))
  // Every listed form is mapped now; the section comes back if research adds unmapped ones.
  $('#form-list').innerHTML = `<div class="carrier-grid">${groupByCarrier(MAPPED)}</div>` + (LISTED.length === 0 ? '' : `
  <details id="more-forms"${listedSelected ? ' open' : ''}>
    <summary>More forms: ${LISTED.length} applications we list but have not mapped yet (answer sheet only)</summary>
    <p class="small muted">For these, the answer sheet shows your answers next to the form's question numbers where
    our questions match, and lists the form's other questions for you to answer on the form itself.</p>
    <div class="carrier-grid">${groupByCarrier(LISTED)}</div>
  </details>`)
}

function applyHash(first: boolean): void {
  const raw = location.hash.replace(/^#/, '')
  if (!raw) return
  if (/^(step|sec)-/.test(raw)) {
    // Page content is built after load, so the browser's own jump to the anchor may have missed it.
    if (first) setTimeout(() => document.getElementById(raw)?.scrollIntoView({ block: 'start', behavior: 'auto' }), 50)
    return
  }
  const id = resolveFormId(raw)
  if (!id) return
  if (!state.selected.includes(id)) {
    state.selected = ALL_FORMS.filter(f => f.id === id || state.selected.includes(f.id)).map(f => f.id)
    scheduleSave()
    renderForms(); renderQuestions(); renderOutputs()
  }
  const card = document.getElementById(id)
  if (!card) return
  const det = card.closest('details')
  if (det) det.open = true
  card.classList.add('flash')
  // Let layout settle on first load before scrolling.
  setTimeout(() => card.scrollIntoView({ block: 'center', behavior: first ? 'auto' : 'smooth' }), first ? 50 : 0)
}

// ------------------------------------------------------------------ step 2: questions
function selectedForms(): AnyForm[] { return state.selected.map(id => formIndex.get(id)!).filter(Boolean) }

/** Question ids to ask: the core set plus everything the chosen forms need. */
function askedIds(): Map<string, AnyForm[]> {
  const m = new Map<string, AnyForm[]>()
  for (const id of CORE_IDS) m.set(id, [])
  for (const f of selectedForms()) for (const id of questionIdsFor(f)) {
    if (!m.has(id)) m.set(id, [])
    m.get(id)!.push(f)
  }
  return m
}

const YN_LABELS: Record<string, Array<[string, string]>> = {
  yesno: [['yes', 'Yes'], ['no', 'No']],
  yesno_na: [['yes', 'Yes'], ['no', 'No'], ['na', 'Not applicable']],
  yesno_unknown: [['yes', 'Yes'], ['no', 'No'], ['unknown', "Don't know"]],
}

function inputFor(q: Question, v: AnswerValue | undefined): string {
  const name = `q-${q.id}`
  const one = typeof v === 'string' ? v : ''
  const radios = (opts: Array<[string, string]>) => `<div class="opts" role="radiogroup">${opts.map(([val, label]) =>
    `<label class="opt"><input type="radio" name="${name}" value="${esc(val)}"${one === val ? ' checked' : ''}> ${esc(label)}</label>`).join('')}</div>`
  switch (q.type) {
    case 'yesno': case 'yesno_na': case 'yesno_unknown': return radios(YN_LABELS[q.type])
    case 'choice': {
      const ch = q.choices ?? []
      if (ch.length <= 5) return radios(ch.map(c => [c.v, c.label]))
      return `<select id="${name}" name="${name}"><option value="">Choose…</option>${ch.map(c =>
        `<option value="${esc(c.v)}"${one === c.v ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}</select>`
    }
    case 'multi': {
      const arr = Array.isArray(v) ? v : []
      return `<div class="opts opts-multi">${(q.choices ?? []).map(c =>
        `<label class="opt"><input type="checkbox" name="${name}" value="${esc(c.v)}"${arr.includes(c.v) ? ' checked' : ''}> ${esc(c.label)}</label>`).join('')}</div>`
    }
    case 'state':
      return `<select id="${name}" name="${name}"><option value="">Choose…</option>${US_STATES.map(([c, n]) =>
        `<option value="${c}"${one === c ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`
    case 'textarea':
      return `<textarea id="${name}" name="${name}" rows="3">${esc(one)}</textarea>`
    case 'date': return `<input type="date" id="${name}" name="${name}" value="${esc(one)}">`
    case 'email': return `<input type="email" id="${name}" name="${name}" value="${esc(one)}" autocomplete="off">`
    case 'tel': return `<input type="tel" id="${name}" name="${name}" value="${esc(one)}" autocomplete="off">`
    case 'number': case 'currency': case 'percent': case 'year': {
      const pre = q.type === 'currency' ? '<span class="affix">$</span>' : ''
      const post = q.type === 'percent' ? '<span class="affix">%</span>' : ''
      return `<span class="num">${pre}<input type="text" inputmode="decimal" id="${name}" name="${name}" data-num="${q.type}" value="${esc(one)}"${q.placeholder ? ` placeholder="${esc(q.placeholder)}"` : ''}>${post}</span><span class="num-warn small" hidden></span>`
    }
    default:
      return `<input type="text" id="${name}" name="${name}" value="${esc(one)}"${q.placeholder ? ` placeholder="${esc(q.placeholder)}"` : ''}>`
  }
}

function questionHtml(q: Question, forms: AnyForm[]): string {
  const v = state.answers[q.id]
  const grouped = ['yesno', 'yesno_na', 'yesno_unknown', 'multi'].includes(q.type) || (q.type === 'choice' && (q.choices?.length ?? 0) <= 5)
  const asked = forms.length
    ? `<p class="asked small muted">On ${forms.length === 1 ? 'your form' : `${forms.length} of your forms`}: ${esc(forms.map(shortName).join(', '))}</p>`
    : ''
  const help = q.help ? `<p class="help small muted" id="h-${esc(q.id)}">${esc(q.help)}</p>` : ''
  const desc = q.help ? ` aria-describedby="h-${esc(q.id)}"` : ''
  const clear = grouped ? `<button type="button" class="btn-quiet small q-clear" data-clear="${esc(q.id)}">Clear answer</button>` : ''
  const head = grouped
    ? `<fieldset${desc}><legend>${esc(q.label)}</legend>${help}${inputFor(q, v)}${clear}</fieldset>`
    : `<label for="q-${esc(q.id)}">${esc(q.label)}</label>${help}${inputFor(q, v)}`
  return `<div class="q${q.showIf ? ' q-follow' : ''}" data-q="${esc(q.id)}"${isAnswered(v) ? ' data-answered' : ''}>${head}${asked}</div>`
}

function renderQuestions(): void {
  const asked = askedIds()
  const n = selectedForms().length
  $('#q-scope').textContent = n
    ? `Showing the common questions plus everything your ${n} chosen form${n === 1 ? '' : 's'} ask${n === 1 ? 's' : ''}.`
    : 'Showing the common questions most insurers ask. Choose forms in step 1 to add the questions they ask.'
  const html: string[] = []
  for (const s of SECTIONS) {
    const qs = ALL_QUESTIONS.filter(q => q.section === s.id && asked.has(q.id))
    if (!qs.length) continue
    html.push(`<section class="q-section card" id="sec-${s.id}" aria-labelledby="sh-${s.id}">
      <h3 id="sh-${s.id}">${esc(s.title)} <span class="sec-progress small muted" data-sec="${s.id}"></span></h3>
      <p class="muted small">${esc(s.intro)}</p>
      ${qs.map(q => questionHtml(q, asked.get(q.id)!)).join('')}
    </section>`)
  }
  const box = $('#questions')
  box.innerHTML = html.join('')
  if (!box.dataset.wired) {
    box.dataset.wired = '1'
    box.addEventListener('input', onAnswerEvent)
    box.addEventListener('change', onAnswerEvent)
    box.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-clear]')
      if (!b) return
      const id = b.dataset.clear!
      delete state.answers[id]
      box.querySelectorAll<HTMLInputElement>(`[name="q-${CSS.escape(id)}"]`).forEach(i => { i.checked = false })
      b.closest('.q')!.removeAttribute('data-answered')
      afterAnswer()
    })
    box.addEventListener('focusout', e => {
      const t = e.target as HTMLInputElement
      if (t.dataset?.num) checkNumber(t)
    })
  }
  updateVisibility()
  updateProgress()
}

function readValue(q: Question): AnswerValue | undefined {
  const els = [...$('#questions').querySelectorAll<HTMLInputElement>(`[name="q-${CSS.escape(q.id)}"]`)]
  if (!els.length) return undefined
  if (q.type === 'multi') { const vs = els.filter(e => e.checked).map(e => e.value); return vs.length ? vs : undefined }
  if (els[0].type === 'radio') return els.find(e => e.checked)?.value
  const v = els[0].value
  return v.trim() === '' ? undefined : v
}

function onAnswerEvent(e: Event): void {
  const t = e.target as HTMLElement
  const wrap = t.closest<HTMLElement>('.q')
  if (!wrap) return
  const q = questionById(wrap.dataset.q!)
  if (!q) return
  const v = readValue(q)
  if (v === undefined) delete state.answers[q.id]; else state.answers[q.id] = v
  // Mark answered only on "change" so "only unanswered" does not hide a box while typing in it.
  if (e.type === 'change') wrap.toggleAttribute('data-answered', isAnswered(v))
  afterAnswer()
}

function afterAnswer(): void {
  scheduleSave()
  updateVisibility()
  updateProgress()
  renderOutputsSoon()
}

function checkNumber(input: HTMLInputElement): void {
  const warn = input.closest('.q')?.querySelector<HTMLElement>('.num-warn')
  if (!warn) return
  const v = input.value.trim()
  const kind = input.dataset.num
  let msg = ''
  if (v) {
    const n = toNumber(v)
    if (n == null) msg = kind === 'currency' ? 'Enter whole dollars as digits, like 1250000.' : 'Enter digits only, like 25.'
    else if (kind === 'percent' && (n < 0 || n > 100)) msg = 'A percentage is between 0 and 100.'
    else if (kind === 'year' && !/^\d{4}$/.test(v)) msg = 'Enter a four-digit year, like 2015.'
  }
  warn.textContent = msg
  warn.hidden = !msg
}

function updateVisibility(): void {
  for (const el of $('#questions').querySelectorAll<HTMLElement>('.q-follow')) {
    const q = questionById(el.dataset.q!)
    el.hidden = !!q && !isShown(q, state.answers, questionById)
  }
}

function updateProgress(): void {
  const box = $('#questions')
  const counts = new Map<SectionId, { done: number; total: number }>()
  let done = 0, total = 0
  for (const el of box.querySelectorAll<HTMLElement>('.q')) {
    if (el.hidden) continue
    const q = questionById(el.dataset.q!)!
    const c = counts.get(q.section) ?? { done: 0, total: 0 }
    c.total++; total++
    if (isAnswered(state.answers[q.id])) { c.done++; done++ }
    counts.set(q.section, c)
  }
  for (const span of box.querySelectorAll<HTMLElement>('.sec-progress')) {
    const c = counts.get(span.dataset.sec as SectionId)
    span.textContent = c ? `${c.done} of ${c.total} answered` : ''
  }
  const pct = total ? Math.round((done / total) * 100) : 0
  $('#section-nav').innerHTML = `<p class="overall"><strong>${done} of ${total}</strong> answered
    <span class="bar" aria-hidden="true"><span style="width:${pct}%"></span></span></p>
    <ol>${SECTIONS.filter(s => counts.has(s.id)).map(s => {
      const c = counts.get(s.id)!
      return `<li><a href="#sec-${s.id}">${esc(s.title)}</a> <span class="small muted">${c.done}/${c.total}</span>${c.done === c.total ? ' <span class="chip chip-yes">done</span>' : ''}</li>`
    }).join('')}</ol>`
}

// ------------------------------------------------------------------ toolbar: save, export, import, clear
function renderSaveStatus(): void {
  const el = $('#save-status')
  if (!storageOk) {
    el.innerHTML = '<span class="chip chip-no">Not saved</span> This browser is blocking storage, so your answers will be lost when you close the page. Use <strong>Export my answers</strong> to keep a copy.'
  } else {
    const t = lastSaved ? lastSaved.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : null
    el.innerHTML = `<span class="chip chip-yes">Saved in this browser</span> ${t ? `Last saved ${esc(t)}. ` : ''}Only on this computer: anyone who uses this browser can see them. Export a copy to keep them safe or move them.`
  }
}

function wireToolbar(): void {
  $('#btn-export').addEventListener('click', () => {
    const name = typeof state.answers.applicant_name === 'string' ? slug(state.answers.applicant_name) : ''
    download(`cyber-insurance-answers${name ? '-' + name : ''}.json`, exportJson(state), 'application/json')
  })
  const fileIn = $<HTMLInputElement>('#file-import')
  fileIn.addEventListener('change', async () => {
    const file = fileIn.files?.[0]
    fileIn.value = ''
    const msg = $('#import-msg')
    if (!file) return
    try {
      if (file.size > 5_000_000) throw new Error('This file is too large to be an answers file.')
      const s = importJson(await file.text())
      const have = Object.keys(state.answers).length
      if (have && !confirm(`Replace your ${have} current answer(s) with the ${Object.keys(s.answers).length} in "${file.name}"?`)) return
      state.answers = s.answers
      state.selected = s.selected.filter(id => formIndex.has(id))
      scheduleSave()
      renderForms(); renderQuestions(); renderOutputs()
      msg.textContent = `Imported ${Object.keys(s.answers).length} answer(s) from ${file.name}.`
    } catch (e) {
      msg.textContent = e instanceof Error ? e.message : 'That file could not be imported.'
    }
  })
  $('#btn-clear').addEventListener('click', () => {
    if (!confirm('Delete all your answers and chosen forms from this browser? This cannot be undone. Export a copy first if you want to keep them.')) return
    window.clearTimeout(saveTimer)
    clearLocal()
    state.answers = {}
    state.selected = []
    lastSaved = null
    renderForms(); renderQuestions(); renderOutputs(); renderSaveStatus()
    $('#import-msg').textContent = 'Your answers were cleared from this browser.'
  })
  $<HTMLInputElement>('#only-open').addEventListener('change', e => {
    $('#questions').classList.toggle('only-open', (e.target as HTMLInputElement).checked)
  })
}

// ------------------------------------------------------------------ step 3: outputs
let outputsTimer: number | undefined
function renderOutputsSoon(): void {
  window.clearTimeout(outputsTimer)
  outputsTimer = window.setTimeout(renderOutputs, 400)
}

function formProgress(f: AnyForm, a: Answers): { done: number; total: number } {
  let done = 0, total = 0
  for (const id of questionIdsFor(f)) {
    const q = questionById(id)
    if (q && !isShown(q, state.answers, questionById)) continue
    total++
    if (isAnswered(a[id])) done++
  }
  return { done, total }
}

function renderOutputs(): void {
  const forms = selectedForms()
  const a = eff()
  const list = $('#output-list')
  if (!forms.length) {
    list.innerHTML = '<p class="muted">Choose forms in step 1 to see them here. You can still drop any PDF above, or download the broker packet.</p>'
    return
  }
  list.innerHTML = forms.map(f => {
    const p = formProgress(f, a)
    const m = f.listed ? null : (f as FormMap)
    const how = isFillable(f)
      ? `<p>We fill this PDF. ${f.sourceUrl ? `Get the official copy: ${extLink(f.sourceUrl, 'download from the insurer')}, then ` : 'Then '}
         <label class="link-like" for="pdf-${esc(f.id)}">choose it here</label> or drop it in the box above.</p>
         <input type="file" id="pdf-${esc(f.id)}" data-form="${esc(f.id)}" accept=".pdf,application/pdf" class="sr-only">`
      : `<p>${esc(f.listed ? 'We have not mapped this form yet, so we make an answer sheet to copy from.' : m!.notFillableReason ?? 'Answer sheet only.')}
         ${f.sourceUrl ? `Official copy: ${extLink(f.sourceUrl, 'download from the insurer')}.` : ''}</p>`
    const note = m?.coverageNote ? `<p class="small muted">${esc(m.coverageNote)}</p>` : ''
    return `<article class="card out-card" aria-labelledby="oh-${esc(f.id)}">
      <h3 id="oh-${esc(f.id)}">${esc(formHeading(f))}</h3>
      <p class="small muted">${esc(formMeta(f))} · ${formBadge(f)}</p>
      <p class="small"><strong>${p.done} of ${p.total}</strong> questions for this form answered${p.done < p.total ? ` · <a href="#step-questions">answer the rest</a>` : ''}</p>
      ${how}${note}
      <div class="out-result" id="res-${esc(f.id)}" aria-live="polite"></div>
      <button type="button" class="btn" data-sheet="${esc(f.id)}">Download answer sheet (PDF)</button>
    </article>`
  }).join('')
  if (!list.dataset.wired) {
    list.dataset.wired = '1'
    list.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-sheet]')
      if (b) void downloadSheet(b.dataset.sheet!)
    })
    list.addEventListener('change', e => {
      const t = e.target as HTMLInputElement
      if (t.dataset.form && t.files?.[0]) { const f = t.files[0]; t.value = ''; void handlePdf(f, t.dataset.form) }
    })
  }
}

async function downloadSheet(id: string): Promise<void> {
  const f = formIndex.get(id)
  if (!f) return
  const { makeTextPdf } = await loadPdf()
  const bytes = await makeTextPdf(`Answer sheet - ${formHeading(f)}`, answerSheetBlocks(f, eff(), questionById, today()),
    `Answer sheet for ${shortName(f)}. Made in your browser; not an application. ${TRUTH_SHORT.split('.')[0]}.`)
  download(`answer-sheet-${slug(shortName(f))}.pdf`, bytes, 'application/pdf')
}

async function downloadPacket(): Promise<void> {
  const a = eff()
  if (!Object.keys(a).length) { alert('There are no answers yet. Answer some questions in step 2 first.'); return }
  const { makeTextPdf } = await loadPdf()
  const bytes = await makeTextPdf('Cyber insurance answers (broker packet)',
    packetBlocks(a, SECTIONS, ALL_QUESTIONS, selectedForms(), today()),
    'Broker packet. Made in the applicant\'s browser; not an application and not sent to anyone.')
  const name = typeof a.applicant_name === 'string' ? slug(a.applicant_name) : ''
  download(`broker-packet${name ? '-' + name : ''}.pdf`, bytes, 'application/pdf')
}

// ------------------------------------------------------------------ PDF drop and fill
function wireDropzone(): void {
  const dz = $('#dropzone')
  const input = $<HTMLInputElement>('#file-pdf')
  dz.addEventListener('click', () => input.click())
  dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click() } })
  input.addEventListener('change', () => { const f = input.files?.[0]; input.value = ''; if (f) void handlePdf(f) })
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over') })
  dz.addEventListener('dragleave', () => dz.classList.remove('over'))
  dz.addEventListener('drop', e => {
    e.preventDefault(); dz.classList.remove('over')
    const files = [...(e.dataTransfer?.files ?? [])]
    for (const f of files) void handlePdf(f)
  })
  // A PDF dropped anywhere else would make the browser navigate away from the page.
  window.addEventListener('dragover', e => e.preventDefault())
  window.addEventListener('drop', e => e.preventDefault())
}

const blobUrls = new Map<string, string>()

async function handlePdf(file: File, expected?: string): Promise<void> {
  const out = expected ? document.getElementById(`res-${expected}`) ?? $('#drop-result') : $('#drop-result')
  const say = (html: string, cls = 'note') => { out.innerHTML = `<div class="${cls}">${html}</div>` }
  say(`Reading <strong>${esc(file.name)}</strong>…`)
  try {
    if (file.size > 60_000_000) throw new Error('This file is too large for an application form.')
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!new TextDecoder('latin1').decode(bytes.slice(0, 1024)).includes('%PDF-')) throw new Error('This file is not a PDF.')
    const { fillPdf, listFieldNames } = await loadPdf()
    const hash = await sha256Hex(bytes)
    const names = await listFieldNames(bytes)
    const match = identify(FORMS, hash, names)
    if (!match) {
      say(`<p><strong>We don't recognise this PDF</strong> (${esc(file.name)}). It may be a different edition of a form, or a form we have not mapped.
        Your file was not changed. ${expected ? 'Use the answer sheet for this form instead, or check you downloaded the copy linked on its card.' : 'Use an answer sheet from step 3 instead.'}</p>`, 'note note-warn')
      return
    }
    const form = match.form
    const wrongNote = expected && expected !== form.id
      ? `<p>This PDF is <strong>${esc(formHeading(form))}</strong>, not the form on this card, so we treated it as that form.</p>` : ''
    if (!form.fillable) {
      say(`${wrongNote}<p>This is <strong>${esc(formHeading(form))}</strong>. ${esc(form.notFillableReason ?? 'We cannot fill this PDF.')}</p>
        <p><button type="button" class="btn" data-sheet-now="${esc(form.id)}">Download its answer sheet (PDF)</button></p>`, 'note note-warn')
      out.querySelector('[data-sheet-now]')?.addEventListener('click', () => void downloadSheet(form.id))
      return
    }
    const a = eff()
    const plan = planFills(form, a, questionById)
    const { bytes: filled, result } = await fillPdf(bytes, plan)
    const old = blobUrls.get(form.id)
    if (old) URL.revokeObjectURL(old)
    const url = URL.createObjectURL(new Blob([filled as BlobPart], { type: 'application/pdf' }))
    blobUrls.set(form.id, url)
    const p = formProgress(form, a)
    const notChosen = !state.selected.includes(form.id)
      ? `<p>This form is not in your chosen forms, so some of its questions may not be on screen yet. <button type="button" class="btn-quiet" data-choose="${esc(form.id)}">Add it to my forms</button></p>` : ''
    const fuzzy = match.how === 'fields'
      ? '<p>We recognised it by its box names; the file is not exactly the copy we checked, so look over every page with extra care.</p>' : ''
    const problems = result.problems.length
      ? `<details><summary>${result.problems.length} box(es) could not be filled exactly</summary><ul class="small">${result.problems.map(pr =>
          `<li><code>${esc(pr.f)}</code>: ${esc(pr.why)}</li>`).join('')}</ul></details>` : ''
    say(`${wrongNote}<p><strong>Filled: ${esc(formHeading(form))}.</strong> We wrote ${result.written.length} of the form's ${form.totalFields} boxes
      from your answers (${p.done} of ${p.total} questions for this form answered).</p>
      ${fuzzy}${notChosen}
      <p><a class="btn btn-primary" href="${url}" download="${esc(slug(shortName(form)))}-filled.pdf">Download the filled PDF</a></p>
      <p class="small">${esc(form.coverageNote ?? '')} Open the filled PDF and read every page: check each answer against the form's own wording,
      complete anything left blank, then sign it and send it through your broker or agent. ${esc(TRUTH_SHORT.split('.')[0])}.</p>
      ${problems}`, 'note')
    out.querySelector('[data-choose]')?.addEventListener('click', () => {
      state.selected = ALL_FORMS.filter(f => f.id === form.id || state.selected.includes(f.id)).map(f => f.id)
      scheduleSave(); renderForms(); renderQuestions(); renderOutputs()
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const enc = /encrypt/i.test(msg)
    say(`<p><strong>We could not fill ${esc(file.name)}.</strong> ${enc ? 'The publisher locked this PDF against changes.' : esc(msg)}
      Your file was not changed. Use the answer sheet instead.</p>`, 'note note-warn')
  }
}
