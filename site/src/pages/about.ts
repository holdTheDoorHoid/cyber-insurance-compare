import '../shared/base.css'
import '../about/about.css'
import { mountLayout } from '../shared/layout'
import { esc, extLink, fmtDate, loadJson } from '../shared/html'
import type { Dataset } from '../compare/types'

const REPO = 'https://github.com/holdTheDoorHoid/cyber-insurance-compare'
const main = mountLayout('about.html')

main.innerHTML = `
<h1>About and disclosures</h1>
<p class="lede">Cyber Cover Compare is a free, independent reference for US small and medium-sized businesses shopping for
cyber insurance. This page explains what it is, where the information comes from, and what happens to anything you type.</p>

<nav class="toc card" aria-label="On this page"><ul>
  <li><a href="#not-insurer">Not an insurer, agent or broker</a></li>
  <li><a href="#no-recs">No recommendations</a></li>
  <li><a href="#method">How the information was gathered</a></li>
  <li><a href="#privacy">Privacy</a></li>
  <li><a href="#money">Money and links</a></li>
  <li><a href="#copyright">Insurers' forms and copyright</a></li>
  <li><a href="#report">Report an error</a></li>
</ul></nav>

<section id="not-insurer" aria-labelledby="h-ni">
  <h2 id="h-ni">Not an insurer, agent or broker</h2>
  <p>This site is <strong>not an insurance company, agent or broker</strong> and is not licensed to sell insurance. It does not
  sell, solicit or negotiate insurance, does not give quotes, and never submits an application for you.</p>
  <p>Coverage, availability and price vary by state and are subject to each insurer's underwriting. The policy wording an
  insurer issues is what decides what is covered. For advice about your business's needs, talk to a licensed insurance agent or broker.</p>
</section>

<section id="no-recs" aria-labelledby="h-nr">
  <h2 id="h-nr">No recommendations</h2>
  <p>The comparison lists facts only. It does not rank, score or rate providers, and it does not say which provider or coverage is
  right for anyone. Providers appear in alphabetical order unless you choose to sort or filter them. Nobody pays to be listed or
  to appear higher.</p>
  <p>The site shows no prices for individual providers. A separate section summarises
  <a href="compare.html#cost">what published market reports say about cost</a>, with sources and dates.</p>
  <p>The "Answer once" page helps you organise your own answers. It does not suggest how to answer any question.</p>
</section>

<section id="method" aria-labelledby="h-m">
  <h2 id="h-m">How the information was gathered</h2>
  <div id="method-body"><p class="muted">Loading…</p></div>
</section>

<section id="privacy" aria-labelledby="h-p">
  <h2 id="h-p">Privacy</h2>
  <ul>
    <li><strong>No tracking.</strong> No analytics, no advertising, no tracking pixels, no third-party scripts or fonts.
    The site loads nothing from other servers.</li>
    <li><strong>No cookies.</strong> The site does not set cookies.</li>
    <li><strong>Your answers stay in your browser.</strong> Answers you type on the Answer once page are kept only in your own
    browser on your own device. They are never sent to us or anyone else, and forms are filled on your computer. Clearing
    this site's data in your browser removes them.</li>
    <li><strong>Links to other sites.</strong> Source links open the insurer's or publisher's own website, which has its own
    privacy practices. We add no tracking to those links and send no referrer.</li>
  </ul>
  <p class="small muted">The site is hosted on GitHub Pages. GitHub, like any web host, may keep standard server logs (such as IP
  addresses) under its own privacy statement; we do not have access to anything that identifies you.</p>
</section>

<section id="money" aria-labelledby="h-money">
  <h2 id="h-money">Money and links</h2>
  <p>We have <strong>no affiliate, referral or paid relationships</strong> with any insurer, agent, broker or publisher listed
  on this site, and none of the links earn money.</p>
  <p>If that ever changes, every paid link will be clearly labelled "Paid link" where it appears, this page will name the
  companies and explain how payment works, and payment will never affect what the comparison shows or the order it is shown in.</p>
</section>

<section id="copyright" aria-labelledby="h-c">
  <h2 id="h-c">Insurers' forms and copyright</h2>
  <p>Application forms belong to the insurers that publish them. This site <strong>does not host or copy them</strong>. It links to
  each insurer's own copy. On the Answer once page you download the form from the insurer yourself, and your browser fills it in.</p>
  <p>Company and product names are trademarks of their owners and are used only to identify them. Listing a company does not
  mean it endorses or works with this site.</p>
</section>

<section id="report" aria-labelledby="h-r">
  <h2 id="h-r">Report an error</h2>
  <p>Insurance products change often. If something here is wrong or out of date, please open an issue on GitHub with the
  provider name, what is wrong, and a link to a public source showing the correct information:</p>
  <p>${extLink(`${REPO}/issues`, 'Report an error on GitHub', 'btn btn-primary')}</p>
  <p class="small muted">Insurers and brokers are welcome to send corrections the same way. Corrections are checked against a
  public source before they are made, and the correction is dated.</p>
</section>
`

loadJson<Dataset>('data/carriers.json').then((d) => {
  const counts = { high: 0, medium: 0, low: 0 }
  d.providers.forEach((p) => counts[p.record_confidence]++)
  document.getElementById('method-body')!.innerHTML = `
  <ul>
    <li><strong>When:</strong> the information was last reviewed on <strong>${fmtDate(d.last_reviewed)}</strong>. Each fact on the
    comparison page shows its own "as of" date.</li>
    <li><strong>Where from:</strong> providers' own public web pages, product sheets and application forms, plus insurance trade
    press (for example Insurance Journal, Insurance Business and Business Wire). No quotes were requested and no insurer was
    paid or asked to take part.</li>
    <li><strong>Sources on every fact:</strong> each fact links to the page it came from. Our research recorded sources for each
    provider rather than for each sentence, so where a fact could have come from more than one of a provider's pages, all of
    them are linked.</li>
    <li><strong>Confidence:</strong> each provider's information is marked high, medium or low confidence
    (now ${counts.high} high, ${counts.medium} medium, ${counts.low} low). Low-confidence providers carry a "Limited information"
    label. Individual facts that came from a single, secondary, old or conflicting source are marked "Unverified". Facts the
    research could not support were left out rather than guessed.</li>
    <li><strong>Nothing invented:</strong> when we couldn't find something, the site says "Not published" or "Not found". That
    does not mean the provider doesn't offer it.</li>
    <li><strong>Left out:</strong> ${d.dropped.map((x) => `${esc(x.name)} (${esc(x.reason.charAt(0).toLowerCase() + x.reason.slice(1).replace(/\.$/, ''))})`).join('; ')}.</li>
    <li><strong>Security-question checklist:</strong> the "Before you apply" list on the home page counts topics across the
    public application forms we reviewed. Several are older editions, so current forms may differ.</li>
  </ul>
  <p>The research notes and the code behind the site are public: ${extLink(REPO, 'holdTheDoorHoid/cyber-insurance-compare on GitHub')}.</p>`
}).catch(() => {
  document.getElementById('method-body')!.innerHTML = '<p>Information was last reviewed in December 2026. Details could not be loaded; try reloading.</p>'
})
