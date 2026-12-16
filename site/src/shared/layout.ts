// Shared header/footer. Both the compare and apply pages call mountLayout().
const NAV = [
  ['index.html', 'Home'],
  ['compare.html', 'Compare providers'],
  ['apply.html', 'Answer once'],
  ['about.html', 'About & disclosures'],
] as const

export function mountLayout(active: string): HTMLElement {
  const header = document.createElement('header')
  header.className = 'site-header'
  header.innerHTML = `<a class="brand" href="index.html">Cyber Cover Compare</a>
  <nav>${NAV.map(([href, label]) =>
    `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`
  const main = document.createElement('main')
  main.id = 'main'
  const footer = document.createElement('footer')
  footer.className = 'site-footer'
  footer.innerHTML = `<p><strong>Information only.</strong> This site is not an insurance agent, broker or insurer,
  does not sell, solicit or negotiate insurance, and does not recommend any provider or coverage.
  Facts are gathered from public sources (linked on each entry) and may be out of date; confirm everything with the
  insurer or a licensed agent. <a href="about.html">Disclosures</a>.</p>`
  document.body.prepend(header)
  header.after(main)
  main.after(footer)
  return main
}
