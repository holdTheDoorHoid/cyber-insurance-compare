// Shared header/footer. Every page calls mountLayout() once and fills the returned <main>.
// Keep the signature and class names stable: the Answer-once page (src/apply/) uses them too.
const NAV = [
  ['index.html', 'Home'],
  ['compare.html', 'Compare providers'],
  ['apply.html', 'Answer once'],
  ['about.html', 'About & disclosures'],
] as const

export function mountLayout(active: string): HTMLElement {
  const skip = document.createElement('a')
  skip.className = 'skip-link'
  skip.href = '#main'
  skip.textContent = 'Skip to content'

  const header = document.createElement('header')
  header.className = 'site-header'
  header.innerHTML = `<div class="site-header-inner">
  <a class="brand" href="index.html"><svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Cyber Cover Compare</a>
  <nav aria-label="Main">${NAV.map(([href, label]) =>
    `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
  </div>`

  const main = document.createElement('main')
  main.id = 'main'
  main.tabIndex = -1

  const footer = document.createElement('footer')
  footer.className = 'site-footer'
  footer.innerHTML = `<div class="site-footer-inner"><p><strong>Information only.</strong> This site is not an insurance agent, broker or insurer,
  does not sell, solicit or negotiate insurance, and does not recommend any provider or coverage.
  Facts are gathered from public sources (linked on each entry) and may be out of date; confirm everything with the
  insurer or a licensed agent. <a href="about.html">Disclosures</a>.</p>
  <p>No tracking, no cookies, no ads. Nothing you type on this site is sent anywhere.</p></div>`

  document.body.prepend(skip)
  skip.after(header)
  header.after(main)
  main.after(footer)
  return main
}
