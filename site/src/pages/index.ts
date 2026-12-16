import '../shared/base.css'
import '../home/home.css'
import { mountLayout } from '../shared/layout'
import { esc, fmtDate, loadJson } from '../shared/html'

interface ChecklistItem { key: string; label: string; description: string; count: number; asked_by: string[] }
interface Checklist {
  as_of: string; sources_reviewed: number; forms_reviewed: number; sources: string[]; note: string
  items: ChecklistItem[]
}

const main = mountLayout('index.html')
main.innerHTML = `
<section class="hero">
  <h1>Shopping for cyber insurance for your business?</h1>
  <p class="lede">A free, plain-language reference for US small and medium-sized businesses. See who sells cyber
  insurance to businesses like yours and how, with a source and date on every fact, and get your
  application answers ready once.</p>
  <div class="entry cards">
    <a class="card entry-card" href="compare.html">
      <span class="entry-kicker">Step 1</span>
      <span class="entry-title">Compare providers</span>
      <span class="entry-text">A side-by-side table of insurers, MGAs and brokers: how you buy, what size of business they serve,
      limits, listed coverages and services. Filter and sort it yourself.</span>
      <span class="btn btn-primary">Open the comparison</span>
    </a>
    <a class="card entry-card" href="apply.html">
      <span class="entry-kicker">Step 2</span>
      <span class="entry-title">Answer once</span>
      <span class="entry-text">Answer the common application questions one time. The page fills in insurers' official
      forms in your browser. Nothing you type leaves your computer.</span>
      <span class="btn">Start answering</span>
    </a>
  </div>
</section>

<section aria-labelledby="what-h">
  <h2 id="what-h">What this site is, and isn't</h2>
  <div class="cards is-isnt">
    <div class="card">
      <h3>It is</h3>
      <ul>
        <li>A factual reference built from insurers' own public pages, forms and trade press.</li>
        <li>Dated and sourced: every fact links to where it came from.</li>
        <li>Free, with no tracking, no cookies and no ads.</li>
      </ul>
    </div>
    <div class="card">
      <h3>It isn't</h3>
      <ul>
        <li>An insurance agent, broker or insurer. It does not sell insurance or give quotes.</li>
        <li>A recommendation. Providers are listed alphabetically; nobody pays to appear.</li>
        <li>Advice on what coverage you need or how to answer an application. A licensed agent or broker can help with that.</li>
      </ul>
    </div>
  </div>
</section>

<section aria-labelledby="check-h" id="before-you-apply">
  <h2 id="check-h">Before you apply: what applications ask about</h2>
  <p>Cyber insurance applications ask detailed questions about how your business protects its systems.
  Knowing the topics ahead of time makes the forms faster. These are topics that come up across the public
  application forms we reviewed. This is a description of what insurers ask, not advice about what your business needs.</p>
  <div id="checklist" aria-live="polite"><p class="muted">Loading the checklist…</p></div>
</section>

<section aria-labelledby="buy-h">
  <h2 id="buy-h">Good to know</h2>
  <div class="cards">
    <div class="card"><h3>Most cyber insurance is sold through brokers</h3>
    <p>Most providers in our comparison sell only through an insurance agent or broker, who submits the application
    for you. A smaller group sells online. The comparison shows which is which.</p></div>
    <div class="card"><h3>"Not published" doesn't mean "not covered"</h3>
    <p>Many providers don't list every coverage on their website. When we couldn't find something, the site says so.
    The policy wording is what counts; ask for a sample policy.</p></div>
    <div class="card"><h3>Prices depend on your business</h3>
    <p>We don't show prices per provider. A short <a href="compare.html#cost">summary of published market reports</a>
    shows what some businesses report paying, with sources.</p></div>
  </div>
</section>
`

loadJson<Checklist>('data/checklist.json').then((c) => {
  const el = document.getElementById('checklist')!
  const n = c.sources_reviewed
  el.innerHTML = `
  <ol class="checklist">
    ${c.items.map((i) => `
    <li class="check-item">
      <div class="check-head">
        <span class="check-label">${esc(i.label)}</span>
        <span class="check-count"><strong>${i.count}</strong> of ${n} <span class="sr-only">application sources ask about this</span></span>
      </div>
      <div class="check-bar" aria-hidden="true"><span style="width:${Math.round((i.count / n) * 100)}%"></span></div>
      <p class="check-desc">${esc(i.description)}</p>
      <details><summary>Which forms ask</summary><p class="small">${i.asked_by.map(esc).join(', ')}</p></details>
    </li>`).join('')}
  </ol>
  <p class="small muted">Counts are out of the ${n} organisations whose public applications we reviewed (${c.forms_reviewed} forms,
  as of ${fmtDate(c.as_of)}): ${c.sources.map(esc).join('; ')}. ${esc(c.note)} The topic list order is fixed and is not a ranking.</p>`
}).catch(() => {
  document.getElementById('checklist')!.innerHTML = '<p class="note note-warn">The checklist could not be loaded. Try reloading the page.</p>'
})
