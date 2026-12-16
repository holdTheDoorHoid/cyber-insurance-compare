# Decisions

Source of truth for owner decisions. Newest last.

## 2026-12-16 — project kickoff

- **D-1 Goal.** Public site (GitHub Pages first) for US small and medium-sized businesses shopping for cyber insurance: a practical comparison of providers and offerings (pricing where we can get it), plus one "answer once" questionnaire that fills each carrier's application.
- **D-2 Referral money: launch unpaid.** Build slots for referral links, leave them empty until the legal research (research/legal.md) and possibly an insurance attorney confirm a compliant setup.
- **D-3 Form output: fill in the browser.** Answers never leave the visitor's computer. The site fills each carrier's form for download from the official PDF (linked from the carrier, not rehosted), with a printable per-carrier answer sheet as fallback. No server, no stored data.
- **D-4 Outreach: Gmail drafts.** For carriers with no public application, Claude writes one draft per carrier in the owner's Gmail; the owner reviews and sends.
- **D-5 Repo: public, under holdTheDoorHoid, with Pages.** Carrier PDFs downloaded for field mapping live in a local `forms-private/` folder that is git-ignored and never published.

## 2026-12-16 — after research

- **D-6 No recommendations.** The site is a factual comparison table and reference, never "best for you" picks, rankings, or advice on coverage or on how to answer an application.
- **D-7 No per-carrier prices.** Carrier rows carry no price columns. Market-level averages from published reports may appear on a separate, clearly sourced "what businesses report paying" page; drop it if an attorney objects.
- **D-8 Never submit.** The site never transmits an application. It fills forms the visitor supplies, in their browser, and produces answer sheets / a broker packet.
- **D-9 Go-ahead for all phases** (comparison site, questionnaire, outreach drafts, more forms, GitHub repo + Pages).
