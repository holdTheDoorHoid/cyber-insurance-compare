// HTML builders for the comparison table, cards, detail panel and side-by-side view.
import { esc, extLink, fmtDate } from '../shared/html'
import type { CoverageKey, Dataset, Fact, FactOf, Facts, Provider } from './types'

export const COVERAGE_SHORT: Record<CoverageKey, string> = {
  breach_response: 'Breach',
  business_interruption: 'BI',
  ransomware: 'Ransomware',
  ftf_social_engineering: 'Fraud / SE',
  regulatory: 'Reg. fines',
  pci: 'PCI',
  media: 'Media',
  contingent_bi: 'Vendor BI',
  bricking: 'Bricking',
}
const CHIP_SYMBOL = { yes: '✓', optional: '+', no: '✕', unknown: '–' } as const
const CHIP_WORD = { yes: 'listed', optional: 'optional (endorsement)', no: 'excluded', unknown: 'not published' } as const

export function money(n: number): string {
  if (n >= 1e9) return `$${trim(n / 1e9)}B`
  if (n >= 1e6) return `$${trim(n / 1e6)}M`
  if (n >= 1e3) return `$${trim(n / 1e3)}k`
  return `$${n}`
}
const trim = (x: number) => (Math.round(x * 10) / 10).toString()

export const NOT_PUBLISHED = '<span class="np">Not published</span>'

/** Numbered source links for a fact, e.g. [1][3], numbered by position in provider.sources. */
export function srcRefs(p: Provider, ids: string[]): string {
  const refs = ids.map((id) => {
    const i = p.sources.findIndex((s) => s.id === id)
    if (i < 0) return ''
    const s = p.sources[i]
    return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.label)}"><span class="sr-only">Source ${i + 1}: ${esc(s.label)} (opens in a new tab)</span><span aria-hidden="true">${i + 1}</span></a>`
  })
  return `<span class="src-refs" aria-label="Sources">${refs.join('')}</span>`
}

export function unverified(f: FactOf<unknown> | null): string {
  return f && f.confidence === 'low'
    ? '<span class="badge badge-warn" title="Low confidence: single, secondary, old or conflicting source">Unverified</span>'
    : ''
}

// ---------------------------------------------------------------- value formatting

export function fmtRevenue(f: Fact<number | 'no_cap'>): string {
  if (!f) return NOT_PUBLISHED
  if (f.value === 'no_cap') return 'Any size'
  if (typeof f.value === 'number') return `Up to ${money(f.value)}`
  return '<span class="np">No figure published</span>'
}
export function fmtLimit(f: Fact<number>): string {
  if (!f) return NOT_PUBLISHED
  if (typeof f.value === 'number') return `Up to ${money(f.value)}`
  return '<span class="np">Unclear</span>'
}

type Formatter = (p: Provider, d: Dataset) => string
const text = (key: keyof Facts): Formatter => (p) => {
  const f = p.facts[key] as Fact<string>
  if (!f) return NOT_PUBLISHED
  return f.value === null ? '<span class="np">Not named</span>' : esc(f.value)
}
const list = (key: keyof Facts): Formatter => (p) => {
  const f = p.facts[key] as Fact<string[]>
  if (!f || !f.value || f.value.length === 0) return NOT_PUBLISHED
  return `<ul class="plain">${f.value.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`
}
export const fmtTypes: Formatter = (p, d) =>
  p.facts.types?.value ? p.facts.types.value.map((t) => esc(d.labels.types[t])).join('; ') : NOT_PUBLISHED
export const fmtHow: Formatter = (p, d) =>
  p.facts.how_to_buy?.value ? esc(d.labels.how_to_buy[p.facts.how_to_buy.value]) : NOT_PUBLISHED

/** Rows shown in the detail panel and the side-by-side view, in order. */
export const FACT_ROWS: [keyof Facts, string, Formatter][] = [
  ['types', 'Type of company', fmtTypes],
  ['paper', 'Insurer on the policy ("paper")', text('paper')],
  ['am_best', 'AM Best rating', (p) => (p.facts.am_best ? esc(p.facts.am_best.value) : '<span class="np">Not found in our sources</span>')],
  ['how_to_buy', 'How to buy', fmtHow],
  ['revenue_max_usd', 'Business size served (annual revenue)', (p) => fmtRevenue(p.facts.revenue_max_usd ?? null)],
  ['limit_max_usd', 'Largest policy limit mentioned', (p) => fmtLimit(p.facts.limit_max_usd ?? null)],
  ['products', 'Products', list('products')],
  ['other_coverages', 'Other coverages listed', list('other_coverages')],
  ['exclusions', 'Notable exclusions and restrictions', text('exclusions')],
  ['security_requirements', 'Published security requirements', text('security_requirements')],
  ['services', 'Services included', text('services')],
  ['retentions', 'Retention (deductible) structure', text('retentions')],
  ['corporate', 'Ownership and corporate changes', text('corporate')],
  ['application_topics', 'Their public application forms ask about', list('application_topics')],
]

/** A fact's value, explanation, confidence marker, sources and date, as one block. */
export function factBlock(p: Provider, d: Dataset, key: keyof Facts, fmt: Formatter): string {
  const f = p.facts[key] as Fact<unknown>
  const main = fmt(p, d)
  if (!f) return `<div class="fact">${main}</div>`
  return `<div class="fact"><div class="fact-value">${main} ${unverified(f)}</div>
    ${f.detail ? `<p class="fact-detail">${esc(f.detail)}</p>` : ''}
    <p class="fact-meta">Source ${srcRefs(p, f.src)} · as of ${fmtDate(f.as_of)}</p></div>`
}

// ---------------------------------------------------------------- coverage chips

export function coverageState(p: Provider, key: CoverageKey): 'yes' | 'optional' | 'no' | 'unknown' {
  return p.facts.coverages[key]?.value ?? 'unknown'
}

export function chips(p: Provider, d: Dataset): string {
  const srcIds = new Set<string>()
  const items = d.coverages.map((c) => {
    const f = p.facts.coverages[c.key]
    f?.src.forEach((s) => srcIds.add(s))
    const st = coverageState(p, c.key)
    const low = f?.confidence === 'low' ? ' (unverified)' : ''
    return `<li class="chip chip-${st === 'unknown' ? 'unknown' : st}" title="${esc(c.label)}: ${CHIP_WORD[st]}${low}">
      <span aria-hidden="true">${CHIP_SYMBOL[st]} ${esc(COVERAGE_SHORT[c.key])}</span><span class="sr-only">${esc(c.label)}: ${CHIP_WORD[st]}${low}</span></li>`
  }).join('')
  const refs = srcIds.size ? ` ${srcRefs(p, [...srcIds])}` : ''
  return `<ul class="chips">${items}</ul>${refs}`
}

export function chipLegend(): string {
  return `<ul class="chips legend" aria-label="Coverage key">
    <li class="chip chip-yes">${CHIP_SYMBOL.yes} Listed by the provider</li>
    <li class="chip chip-optional">${CHIP_SYMBOL.optional} Optional (endorsement)</li>
    <li class="chip chip-no">${CHIP_SYMBOL.no} Explicitly excluded</li>
    <li class="chip chip-unknown">${CHIP_SYMBOL.unknown} Not published (may still be covered)</li>
  </ul>`
}

function coverageTable(p: Provider, d: Dataset): string {
  return `<table class="cov-table"><caption class="sr-only">Coverages for ${esc(p.name)}</caption>
  <thead><tr><th scope="col">Coverage</th><th scope="col">What we found</th></tr></thead><tbody>
  ${d.coverages.map((c) => {
    const f = p.facts.coverages[c.key]
    const st = coverageState(p, c.key)
    return `<tr><th scope="row">${esc(c.label)}<span class="cov-desc">${esc(c.description)}</span></th>
      <td><span class="chip chip-${st}">${CHIP_SYMBOL[st]} ${st === 'unknown' ? 'Not published' : esc(d.labels.coverage_values[st])}</span> ${unverified(f)}
      ${f?.detail ? `<p class="fact-detail">${esc(f.detail)}</p>` : ''}
      ${f ? `<p class="fact-meta">Source ${srcRefs(p, f.src)} · as of ${fmtDate(f.as_of)}</p>` : ''}</td></tr>`
  }).join('')}</tbody></table>`
}

// ---------------------------------------------------------------- badges, forms, sources

export function recordBadges(p: Provider): string {
  return p.record_confidence === 'low'
    ? '<span class="badge badge-warn" title="The research found little about this provider; treat its facts as unverified">Limited information</span>'
    : ''
}

/** D-2: referral slot. Renders nothing unless a referral URL exists, and then labels it as paid. */
export function referral(p: Provider): string {
  if (!p.referral_url) return ''
  return `<p class="referral">${extLink(p.referral_url, `Visit ${p.name}`, 'btn')} <span class="badge">Paid link</span>
    <span class="small muted">${esc(p.referral_disclosure ?? '')}</span></p>`
}

export function formsBlock(p: Provider): string {
  if (!p.forms.length) return '<p class="np">No public application form found in our research. Many providers use an online or broker-only application.</p>'
  return `<ul class="plain forms-list">${p.forms.map((f) =>
    `<li><strong>${esc(f.title)}</strong> <span class="muted small">(${esc(f.form_number)}, edition ${esc(f.edition)})</span><br>
    ${extLink(f.url, 'Official form from the provider')} · <a href="${esc(f.apply_href)}">Use with Answer once</a></li>`).join('')}</ul>`
}

export function sourcesList(p: Provider): string {
  return `<ol class="sources">${p.sources.map((s) => `<li>${extLink(s.url, s.label)}${s.kind === 'form' ? ' <span class="badge">Form</span>' : ''}</li>`).join('')}</ol>`
}

// ---------------------------------------------------------------- detail panel

export function detailHtml(p: Provider, d: Dataset): string {
  return `
  <header class="panel-head">
    <div><h2 id="detail-title">${esc(p.name)}</h2><p class="muted small">${esc(p.full_name)}</p></div>
    <button type="button" class="btn btn-quiet panel-close" data-close aria-label="Close details">✕ Close</button>
  </header>
  <div class="panel-body">
    <p class="row">${recordBadges(p)} <span class="small muted">Research as of ${fmtDate(p.as_of)}. Overall confidence: ${esc(d.labels.confidence[p.record_confidence])}.</span></p>
    ${p.note ? `<p class="note note-warn small">${esc(p.note)}</p>` : ''}
    ${referral(p)}
    <dl class="facts">
      ${FACT_ROWS.map(([key, label, fmt]) => `<div class="fact-row"><dt>${esc(label)}</dt><dd>${factBlock(p, d, key, fmt)}</dd></div>`).join('')}
    </dl>
    <h3>Coverages</h3>
    <p class="small muted">"Not published" means we did not find it in the provider's public material. It does not mean the policy excludes it.</p>
    ${coverageTable(p, d)}
    <h3>Public application forms</h3>
    ${formsBlock(p)}
    <h3>Sources</h3>
    ${sourcesList(p)}
    <p class="small muted">Something wrong or out of date? <a href="about.html#report">Report an error</a>.</p>
  </div>`
}

// ---------------------------------------------------------------- side by side

export function sideBySideHtml(ps: Provider[], d: Dataset): string {
  const head = ps.map((p) => `<th scope="col">${esc(p.name)} ${recordBadges(p)}</th>`).join('')
  const rows = FACT_ROWS.map(([key, label, fmt]) =>
    `<tr><th scope="row">${esc(label)}</th>${ps.map((p) => `<td>${factBlock(p, d, key, fmt)}</td>`).join('')}</tr>`).join('')
  const covRows = d.coverages.map((c) => `<tr><th scope="row">${esc(c.label)}</th>${ps.map((p) => {
    const st = coverageState(p, c.key)
    const f = p.facts.coverages[c.key]
    return `<td><span class="chip chip-${st}">${CHIP_SYMBOL[st]} ${st === 'unknown' ? 'Not published' : esc(d.labels.coverage_values[st])}</span> ${unverified(f)}
      ${f?.detail ? `<p class="fact-detail">${esc(f.detail)}</p>` : ''}${f ? `<p class="fact-meta">Source ${srcRefs(p, f.src)}</p>` : ''}</td>`
  }).join('')}</tr>`).join('')
  return `
  <header class="panel-head">
    <h2 id="sbs-title">Side by side</h2>
    <button type="button" class="btn btn-quiet panel-close" data-close aria-label="Close side-by-side view">✕ Close</button>
  </header>
  <div class="panel-body">
    <p class="small muted">Columns are in the order you picked them. Numbered links are sources; each provider's numbers refer to its own source list below.</p>
    <div class="sbs-scroll" tabindex="0" role="region" aria-label="Side-by-side comparison table">
    <table class="sbs">
      <thead><tr><th scope="col"><span class="sr-only">Fact</span></th>${head}</tr></thead>
      <tbody>${rows}
        <tr class="group"><th scope="rowgroup" colspan="${ps.length + 1}">Coverages</th></tr>${covRows}
        <tr><th scope="row">Public application forms</th>${ps.map((p) => `<td>${formsBlock(p)}</td>`).join('')}</tr>
        <tr><th scope="row">Sources</th>${ps.map((p) => `<td>${sourcesList(p)}</td>`).join('')}</tr>
      </tbody>
    </table></div>
  </div>`
}
