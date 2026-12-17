# Build plan (draft, 2026-12-16)

Based on research/carriers.md, research/forms.md, research/legal.md and DECISIONS.md.

## What the research changes

1. **Most SMB cyber is sold through brokers.** Travelers, Beazley, Chubb, Coalition, At-Bay and Cowbell can't be bought directly. A prefilled application is most useful as a package the business hands to a broker. Only a few (Next, biBERK, Thimble, Hiscox, Hartford, Embroker) sell online.
2. **Price tables and recommendations carry more licensing risk than links.** Per NAIC guidance, quoting rates and giving "opinions or recommendations as to coverage" is producer work. The site should show *published, sourced typical-cost ranges*, not quotes, and factual feature comparisons, not "best for you" picks.
3. **The site must never submit applications and never advise how to answer.** It only organizes the business's own answers.
4. **Browsers can't fetch carrier PDFs from carrier sites (CORS).** The visitor downloads the official PDF from the carrier link, then drops it into the page, and the page fills it locally. This is also the copyright-safe route the legal research recommends.
5. **Overlap is modest.** About 225 distinct questions across 18 forms; 47 are asked by 3 or more carriers. So the questionnaire should be smart: ask the shared core first, then only the extra questions for the carriers the visitor picks.

## Phase 1 — comparison site (no forms yet)
- Static site on GitHub Pages, data from `data/carriers.json` (cleaned from research).
- Provider cards + sortable table: how to buy (online / broker), revenue band, limits, key coverages, security requirements, value-add services, source links and "as of" dates on every fact.
- "Typical cost" page with sourced ranges (Vouch, Insureon, Hartford, NAIC market data) and clear caveats.
- "Before you apply" checklist built from the most-asked questions (MFA, EDR, backups, record counts, incidents).
- Referral link slots in the data, empty and hidden (D-2). Disclaimers: not an insurance producer, not advice.

## Phase 2 — answer-once questionnaire
- Core questions (shared by 3+ carriers), then carrier-specific add-ons for the carriers the visitor selects.
- Answers saved only in the visitor's browser (localStorage), exportable as a file so they can resume or reuse at renewal.
- Output per carrier: (a) drop-in official PDF filled in the browser where we have a field map, (b) a printable answer sheet keyed to that form's question numbers, (c) a "broker packet" PDF of all answers.
- Start with the forms already in hand: Travelers short + MFA supplement, Beazley F00863, At-Bay + ransomware supplement, Coalition, Corvus, RT Specialty Connector, Hartford ransomware supplement.

## Phase 3 — fill the gaps
- Carrier outreach (Gmail drafts, D-4) for current applications and permission to map them.
- Verify field maps against each PDF's actual form fields (needs a PDF tool installed locally).
- Attorney review of the legal.md questions before any paid referral link goes live.

## Open questions for the owner
- Project/site name (working name: cyber-insurance-compare).
- Whether to run the Phase 2 questionnaire under a licensed partner later, which would allow more guidance.

## Status 2026-12-16 (end of first build night)

- LIVE: https://holdthedoorhoid.github.io/cyber-insurance-compare/ (deploys on push to main; workflow runs both test suites first).
- Phase 1 done: 39 providers, sourced facts, filters, details, side-by-side, cost-reports section, About & disclosures.
- Phase 2 done: answer-once page with 18 mapped forms (15 fill the PDF, 3 answer-sheet only) + 33 more forms as answer sheets; local save/export/import/clear; broker packet; CSP blocks all network calls.
- Phase 3 in progress: 9 Gmail drafts waiting for the owner to send; web-form/phone insurers listed in research/outreach.md with text in research/outreach-message.md.

### Next
- Owner: send the drafts; submit the web forms / call the phone-only insurers.
- Map the 33 newer forms to fill PDFs (they're answer-sheet only now).
- Review mapping judgement calls (Corvus Q22, Arch prior-loss, Hartford "Insured" line, Coalition 7a/7b); merge the duplicate arch/beazley "user content" question.
- Lazy-load pdf-lib (apply page script is 828 kB).
- Fill per-coverage "Not published" chips as insurers reply; attorney review before any paid link (D-2).

## Status 2026-12-16 (branch more-form-maps)

- Every US form in research/forms.json now has a hand-checked map: 48 forms, 35 fill the PDF, 13 are answer-sheet only (PDF encrypted or has no fields: Beazley F00863, F00765 and $250M+, AXIS 1012729, PHLY x5, Markel Cyber 360 app, Chubb PF-48163 and PF-48204, Hartford Premier). listed-forms.json is empty; the "More forms" section hides itself when empty.
- Non-US editions (Beazley UK sub-GBP 20M, Beazley Canada BBR, AIG Australia ransomware) are left out of the picker (tools/gen-listed-forms.mjs NON_US).
- bzl659_user_content merged into the shared arch_user_content (now yes/no/N/A, in questions.ts); old saved answers and files are migrated on load (store.ts RENAMED_QUESTIONS).
- pdf-lib loads on demand (src/apply/pdf.ts); the apply entry script dropped from 1,065 kB to 643 kB (the form maps are most of what is left).

### Next
- Review the helper-agent judgement calls listed in each new map's header comment.
- Markel Cyber 360 app: our copy's pages 3-9 are unreadable; get a clean PDF to finish its sheet.
- Calsurance: the PDF groups Yes/No boxes across questions into shared radio groups, so those are sheet-only.
- Consider lazy-loading form maps per selected carrier to shrink the entry script further.
