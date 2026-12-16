import '../shared/base.css'
import '../compare/compare.css'
import { mountLayout } from '../shared/layout'
import { esc, extLink, fmtDate, loadJson } from '../shared/html'
import type { Dataset, Fact, Facts, Provider } from '../compare/types'
import {
  chipLegend, chips, detailHtml, fmtHow, fmtLimit, fmtRevenue, fmtTypes, NOT_PUBLISHED, recordBadges,
  sideBySideHtml, srcRefs, unverified,
} from '../compare/render'

const MAX_SELECTED = 4
const main = mountLayout('compare.html')
main.classList.add('wide')
main.innerHTML = '<h1>Compare cyber insurance providers</h1><p class="muted">Loading provider data…</p>'

interface Filters { q: string; how: string; type: string; revenue: number; limit: number; includeUnknown: boolean; includeLimited: boolean }
type SortKey = 'name' | 'type' | 'how' | 'revenue' | 'limit' | 'forms'
const state = {
  filters: { q: '', how: '', type: '', revenue: 0, limit: 0, includeUnknown: true, includeLimited: true } as Filters,
  sort: { key: 'name' as SortKey, dir: 1 },
  selected: [] as string[],
}
let data: Dataset
let byId = new Map<string, Provider>()

loadJson<Dataset>('data/carriers.json').then((d) => {
  data = d
  byId = new Map(d.providers.map((p) => [p.id, p]))
  renderShell()
  update()
  openFromHash()
}).catch(() => {
  main.innerHTML = '<h1>Compare cyber insurance providers</h1><p class="note note-warn">The provider data could not be loaded. Try reloading the page.</p>'
})

// ---------------------------------------------------------------- page shell

function renderShell() {
  const corp = ['beazley', 'travelers'].map((id) => byId.get(id)).filter((p): p is Provider => !!p?.facts.corporate)
  main.innerHTML = `
  <h1>Compare cyber insurance providers</h1>
  <p class="lede">Facts about ${data.providers.length} insurers, MGAs and brokers that sell cyber insurance to US businesses, taken from their
  own public pages, forms and the trade press. Listed alphabetically. Sort and filter however you like.</p>
  <p class="meta-line"><span class="badge">Last reviewed ${fmtDate(data.last_reviewed)}</span>
    <a href="#cost">What published reports say about cost</a> · <a href="about.html#method">How we gathered this</a></p>

  <div class="note small intro-notes">
    <p><strong>How to read this.</strong> Every fact links to its source (the small numbers). "Not published" means we didn't
    find it in the provider's public material, not that it isn't offered. Facts marked <span class="badge badge-warn">Unverified</span>
    come from a single, secondary, old or conflicting source. This is not a recommendation; a licensed agent or broker can
    tell you what fits your business.</p>
    ${corp.length ? `<p><strong>Recent ownership changes.</strong> ${corp.map((p) => `${esc(p.facts.corporate!.value)} ${srcRefs(p, p.facts.corporate!.src)}`).join(' ')}</p>` : ''}
  </div>

  <form class="filters card" id="filters" aria-labelledby="filters-h" role="search">
    <h2 id="filters-h" class="filters-h">Filter providers</h2>
    <div class="filter-grid">
      <div class="field"><label for="f-q">Name</label><input type="search" id="f-q" placeholder="e.g. Coalition" autocomplete="off"></div>
      <div class="field"><label for="f-how">How you want to buy</label>
        <select id="f-how"><option value="">Any way</option><option value="online">Online, directly</option>
        <option value="agent">Through an agent or broker</option><option value="both">Both ways offered</option></select></div>
      <div class="field"><label for="f-type">Type of company</label>
        <select id="f-type"><option value="">Any type</option>
        ${Object.entries(data.labels.types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
      <div class="field"><label for="f-rev">Your annual revenue</label>
        <select id="f-rev"><option value="0">Any</option>
        ${[[1e6, 'Up to $1M'], [5e6, 'Up to $5M'], [10e6, 'Up to $10M'], [25e6, 'Up to $25M'], [50e6, 'Up to $50M'], [100e6, 'Up to $100M'], [250e6, 'Up to $250M'], [1e9, 'Over $250M']]
          .map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
      <div class="field"><label for="f-lim">Policy limit you want</label>
        <select id="f-lim"><option value="0">Any</option>
        ${[[250e3, '$250k or more'], [1e6, '$1M or more'], [3e6, '$3M or more'], [5e6, '$5M or more'], [10e6, '$10M or more'], [15e6, '$15M or more']]
          .map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
    </div>
    <div class="row filter-checks">
      <label class="check"><input type="checkbox" id="f-unknown" checked> Keep providers that don't publish a revenue or limit figure</label>
      <label class="check"><input type="checkbox" id="f-limited" checked> Show providers with limited information</label>
      <button type="reset" class="btn btn-quiet">Clear filters</button>
    </div>
  </form>

  <div class="results-bar">
    <p id="count" role="status" aria-live="polite"></p>
    ${chipLegend()}
  </div>

  <div class="table-wrap" tabindex="0" role="region" aria-labelledby="tbl-cap">
    <table class="ptable" id="ptable">
      <caption id="tbl-cap" class="sr-only">Cyber insurance providers. Use the column header buttons to sort. Select up to ${MAX_SELECTED} providers to compare side by side.</caption>
      <thead><tr>
        <th scope="col" class="col-sel"><span class="sr-only">Select to compare</span><span aria-hidden="true">Pick</span></th>
        ${th('name', 'Provider', 'col-prov')}
        ${th('type', 'Type')}
        <th scope="col">Insurer on the policy</th>
        <th scope="col">AM Best</th>
        ${th('how', 'How to buy')}
        ${th('revenue', 'Business size (revenue)')}
        ${th('limit', 'Largest limit')}
        <th scope="col" class="col-cov">Coverages listed</th>
        <th scope="col" class="col-text">Notable exclusions</th>
        <th scope="col" class="col-text">Published security requirements</th>
        <th scope="col" class="col-text">Services included</th>
        ${th('forms', 'Application form')}
        <th scope="col">Sources</th>
      </tr></thead>
      <tbody id="tbody"></tbody>
    </table>
  </div>
  <div class="pcards" id="pcards"></div>

  <div class="compare-bar" id="compare-bar" hidden>
    <p id="sel-count"></p>
    <div class="row"><button type="button" class="btn btn-primary" id="sbs-open">Compare side by side</button>
    <button type="button" class="btn" id="sel-clear">Clear selection</button></div>
  </div>

  ${costSection()}

  <dialog id="detail" class="panel" aria-labelledby="detail-title"></dialog>
  <dialog id="sbs" class="panel panel-wide" aria-labelledby="sbs-title"></dialog>
  `
  wireEvents()
}

function th(key: SortKey, label: string, cls = '') {
  return `<th scope="col" data-sort="${key}"${cls ? ` class="${cls}"` : ''}><button type="button" class="sort-btn">${label}<span class="sort-ind" aria-hidden="true"></span></button></th>`
}

// ---------------------------------------------------------------- filtering and sorting

function revenueOf(p: Provider): number | null {
  const v = p.facts.revenue_max_usd?.value
  return v === 'no_cap' ? Infinity : typeof v === 'number' ? v : null
}
function limitOf(p: Provider): number | null {
  const v = p.facts.limit_max_usd?.value
  return typeof v === 'number' ? v : null
}

function matches(p: Provider, f: Filters): boolean {
  if (f.q && !`${p.name} ${p.full_name}`.toLowerCase().includes(f.q.toLowerCase())) return false
  if (!f.includeLimited && p.record_confidence === 'low') return false
  const how = p.facts.how_to_buy?.value
  if (f.how === 'online' && how !== 'online' && how !== 'both') return false
  if (f.how === 'agent' && how !== 'agent_broker' && how !== 'both') return false
  if (f.how === 'both' && how !== 'both') return false
  if (f.type && !(p.facts.types?.value ?? []).includes(f.type as never)) return false
  if (f.revenue) {
    const r = revenueOf(p)
    if (r === null ? !f.includeUnknown : r < f.revenue) return false
  }
  if (f.limit) {
    const l = limitOf(p)
    if (l === null ? !f.includeUnknown : l < f.limit) return false
  }
  return true
}

function sortValue(p: Provider, key: SortKey): string | number | null {
  switch (key) {
    case 'name': return p.name.toLowerCase()
    case 'type': return (p.facts.types?.value ?? []).map((t) => data.labels.types[t]).join(' ').toLowerCase() || null
    case 'how': return p.facts.how_to_buy?.value ? data.labels.how_to_buy[p.facts.how_to_buy.value].toLowerCase() : null
    case 'revenue': return revenueOf(p)
    case 'limit': return limitOf(p)
    case 'forms': return p.forms.length
  }
}

function visibleProviders(): Provider[] {
  const { key, dir } = state.sort
  return data.providers.filter((p) => matches(p, state.filters)).sort((a, b) => {
    const va = sortValue(a, key), vb = sortValue(b, key)
    if (va === vb) return a.name.localeCompare(b.name)
    if (va === null) return 1 // unknowns always last, whichever direction
    if (vb === null) return -1
    return (va < vb ? -1 : 1) * dir
  })
}

// ---------------------------------------------------------------- rendering

function cell(p: Provider, key: keyof Facts, html: string): string {
  const f = p.facts[key] as Fact<unknown>
  if (!f) return html
  return `${html} ${unverified(f)} ${srcRefs(p, f.src)}`
}
function textCell(p: Provider, key: keyof Facts): string {
  const f = p.facts[key] as Fact<string>
  if (!f) return NOT_PUBLISHED
  return `<div class="clamp">${f.value === null ? '<span class="np">Not named</span>' : esc(f.value)}</div>${unverified(f)} ${srcRefs(p, f.src)}`
}
function formsCell(p: Provider): string {
  if (!p.forms.length) return '<span class="np">None found</span>'
  const n = p.forms.length
  return `<a href="${esc(p.forms[0].apply_href)}">${n} public form${n > 1 ? 's' : ''}</a><span class="small muted"> · use with Answer once</span>`
}
function selBox(p: Provider): string {
  const on = state.selected.includes(p.id)
  const full = !on && state.selected.length >= MAX_SELECTED
  return `<input type="checkbox" class="sel" data-sel="${esc(p.id)}" ${on ? 'checked' : ''} ${full ? 'disabled' : ''}
    aria-label="Select ${esc(p.name)} to compare side by side">`
}

function rowHtml(p: Provider): string {
  return `<tr data-id="${esc(p.id)}"${state.selected.includes(p.id) ? ' class="is-selected"' : ''}>
    <td class="col-sel">${selBox(p)}</td>
    <th scope="row" class="col-prov"><button type="button" class="linklike" data-open="${esc(p.id)}">${esc(p.name)}</button> ${recordBadges(p)}</th>
    <td>${cell(p, 'types', fmtTypes(p, data))}</td>
    <td>${textCell(p, 'paper')}</td>
    <td>${p.facts.am_best ? cell(p, 'am_best', esc(p.facts.am_best.value)) : '<span class="np">Not found</span>'}</td>
    <td>${cell(p, 'how_to_buy', fmtHow(p, data))}</td>
    <td>${cell(p, 'revenue_max_usd', fmtRevenue(p.facts.revenue_max_usd ?? null))}</td>
    <td>${cell(p, 'limit_max_usd', fmtLimit(p.facts.limit_max_usd ?? null))}</td>
    <td class="col-cov">${chips(p, data)}</td>
    <td class="col-text">${textCell(p, 'exclusions')}</td>
    <td class="col-text">${textCell(p, 'security_requirements')}</td>
    <td class="col-text">${textCell(p, 'services')}</td>
    <td>${formsCell(p)}</td>
    <td><button type="button" class="linklike" data-open="${esc(p.id)}">${p.sources.length} source${p.sources.length > 1 ? 's' : ''}</button>
      <span class="small muted nowrap">as of ${fmtDate(p.as_of)}</span></td>
  </tr>`
}

function cardHtml(p: Provider): string {
  return `<article class="pcard card${state.selected.includes(p.id) ? ' is-selected' : ''}" data-id="${esc(p.id)}" aria-labelledby="c-${esc(p.id)}">
    <header class="pcard-head">
      <h3 id="c-${esc(p.id)}">${esc(p.name)}</h3> ${recordBadges(p)}
      <label class="check small">${selBox(p)} Compare</label>
    </header>
    <dl class="pcard-facts">
      <div><dt>Type</dt><dd>${cell(p, 'types', fmtTypes(p, data))}</dd></div>
      <div><dt>How to buy</dt><dd>${cell(p, 'how_to_buy', fmtHow(p, data))}</dd></div>
      <div><dt>Business size</dt><dd>${cell(p, 'revenue_max_usd', fmtRevenue(p.facts.revenue_max_usd ?? null))}</dd></div>
      <div><dt>Largest limit</dt><dd>${cell(p, 'limit_max_usd', fmtLimit(p.facts.limit_max_usd ?? null))}</dd></div>
      <div><dt>AM Best</dt><dd>${p.facts.am_best ? cell(p, 'am_best', esc(p.facts.am_best.value)) : '<span class="np">Not found</span>'}</dd></div>
      <div><dt>Application form</dt><dd>${formsCell(p)}</dd></div>
    </dl>
    <div class="pcard-cov"><span class="small muted">Coverages listed</span>${chips(p, data)}</div>
    <p class="pcard-foot"><button type="button" class="btn" data-open="${esc(p.id)}">All details and ${p.sources.length} sources</button>
      <span class="small muted">as of ${fmtDate(p.as_of)}</span></p>
  </article>`
}

function update() {
  const list = visibleProviders()
  document.getElementById('tbody')!.innerHTML = list.length
    ? list.map(rowHtml).join('')
    : `<tr><td colspan="14" class="empty">No providers match these filters. Try clearing one, or keep providers that don't publish a figure.</td></tr>`
  document.getElementById('pcards')!.innerHTML = list.length ? list.map(cardHtml).join('') : '<p class="empty">No providers match these filters.</p>'
  document.getElementById('count')!.textContent = `Showing ${list.length} of ${data.providers.length} providers, sorted by ${sortLabel()}.`
  document.querySelectorAll<HTMLElement>('#ptable th[data-sort]').forEach((thEl) => {
    const active = thEl.dataset.sort === state.sort.key
    if (active) thEl.setAttribute('aria-sort', state.sort.dir === 1 ? 'ascending' : 'descending')
    else thEl.removeAttribute('aria-sort')
  })
  updateCompareBar()
}

function sortLabel(): string {
  const names: Record<SortKey, string> = { name: 'name', type: 'type', how: 'how to buy', revenue: 'business size', limit: 'largest limit', forms: 'application forms' }
  return `${names[state.sort.key]} (${state.sort.dir === 1 ? 'ascending' : 'descending'})`
}

function updateCompareBar() {
  const bar = document.getElementById('compare-bar')!
  const n = state.selected.length
  bar.hidden = n === 0
  document.getElementById('sel-count')!.textContent = n < 2
    ? `${n} selected. Pick at least one more (up to ${MAX_SELECTED}) to compare side by side.`
    : `${n} selected${n >= MAX_SELECTED ? ' (the maximum)' : ''}: ${state.selected.map((id) => byId.get(id)?.name).join(', ')}.`
  ;(document.getElementById('sbs-open') as HTMLButtonElement).disabled = n < 2
}

// ---------------------------------------------------------------- dialogs

let lastFocus: HTMLElement | null = null
function openDialog(id: 'detail' | 'sbs', html: string) {
  const dlg = document.getElementById(id) as HTMLDialogElement
  lastFocus = document.activeElement as HTMLElement
  dlg.innerHTML = html
  if (!dlg.open) dlg.showModal()
  dlg.scrollTop = 0
  dlg.querySelector<HTMLElement>('[data-close]')?.focus()
}
function openDetail(id: string) {
  const p = byId.get(id)
  if (!p) return
  openDialog('detail', detailHtml(p, data))
  history.replaceState(null, '', `#provider=${encodeURIComponent(id)}`)
}
function openFromHash() {
  const m = /^#provider=([\w-]+)$/.exec(location.hash)
  if (m && byId.has(m[1])) openDetail(m[1])
}

// ---------------------------------------------------------------- events

function wireEvents() {
  const form = document.getElementById('filters') as HTMLFormElement
  const read = () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value
    state.filters = {
      q: v('f-q').trim(), how: v('f-how'), type: v('f-type'), revenue: Number(v('f-rev')), limit: Number(v('f-lim')),
      includeUnknown: (document.getElementById('f-unknown') as HTMLInputElement).checked,
      includeLimited: (document.getElementById('f-limited') as HTMLInputElement).checked,
    }
    update()
  }
  form.addEventListener('input', read)
  form.addEventListener('change', read)
  form.addEventListener('reset', () => setTimeout(read))
  form.addEventListener('submit', (e) => e.preventDefault())

  document.querySelectorAll<HTMLElement>('#ptable th[data-sort] .sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.parentElement!.dataset.sort as SortKey
      state.sort = state.sort.key === key ? { key, dir: -state.sort.dir } : { key, dir: 1 }
      update()
    })
  })

  main.addEventListener('change', (e) => {
    const box = (e.target as HTMLElement).closest<HTMLInputElement>('input[data-sel]')
    if (!box) return
    const id = box.dataset.sel!
    state.selected = box.checked
      ? [...state.selected.filter((x) => x !== id), id].slice(0, MAX_SELECTED)
      : state.selected.filter((x) => x !== id)
    update()
    // keep keyboard focus on the same checkbox after re-render
    document.querySelector<HTMLInputElement>(`${box.closest('.pcards') ? '#pcards' : '#tbody'} input[data-sel="${CSS.escape(id)}"]`)?.focus()
  })

  main.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const opener = t.closest<HTMLElement>('[data-open]')
    if (opener) { openDetail(opener.dataset.open!); return }
    if (t.closest('[data-close]')) { (t.closest('dialog') as HTMLDialogElement).close(); return }
    // whole-row click (mouse convenience; the name button is the keyboard route)
    const row = t.closest<HTMLElement>('#tbody tr[data-id]')
    if (row && !t.closest('a, button, input, label')) openDetail(row.dataset.id!)
  })

  document.getElementById('sel-clear')!.addEventListener('click', () => { state.selected = []; update() })
  document.getElementById('sbs-open')!.addEventListener('click', () => {
    const ps = state.selected.map((id) => byId.get(id)).filter((p): p is Provider => !!p)
    if (ps.length >= 2) openDialog('sbs', sideBySideHtml(ps, data))
  })

  for (const id of ['detail', 'sbs']) {
    const dlg = document.getElementById(id) as HTMLDialogElement
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() }) // backdrop click
    dlg.addEventListener('close', () => {
      if (id === 'detail' && location.hash.startsWith('#provider=')) history.replaceState(null, '', location.pathname + location.search)
      lastFocus?.focus()
    })
  }
  window.addEventListener('hashchange', openFromHash)
}

// ---------------------------------------------------------------- cost section (D-7)

function costSection(): string {
  return `
  <section id="cost" class="cost" aria-labelledby="cost-h">
    <h2 id="cost-h">What published reports say about cost</h2>
    <div class="note note-warn small">
      <p>These are <strong>market-level figures from published reports</strong>, not quotes and not price lists for any
      provider in the table. Two reports come from brokers that also appear in the table (Vouch and Insureon); their figures
      describe what their own customers paid, across the insurers they work with. Your price depends on your business, its security controls, its claims history, the limit and retention you
      choose, and the insurer. The reports below measure different groups of businesses in different ways, so their numbers
      can't be compared with each other directly.</p>
    </div>
    <div class="cards">
      ${data.market_reports.map((r) => `
      <article class="card report">
        <h3>${esc(r.title)}</h3>
        <p class="small muted">${esc(r.publisher)}. ${esc(r.period)}.</p>
        <table class="figs"><tbody>${r.figures.map((f) => `<tr><th scope="row">${esc(f.label)}</th><td>${esc(f.value)}</td></tr>`).join('')}</tbody></table>
        <p class="small"><strong>Caveat:</strong> ${esc(r.caveat)}</p>
        <p class="small">Source${r.sources.length > 1 ? 's' : ''}: ${r.sources.map((s) => extLink(s.url, s.label)).join('; ')} · as of ${fmtDate(r.as_of)}</p>
      </article>`).join('')}
    </div>
  </section>`
}
