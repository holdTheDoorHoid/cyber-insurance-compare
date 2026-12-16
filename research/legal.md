# Legal research: referral money, licensing, forms, privacy

> **Research, not legal advice.** This summarises what statutes, regulators, model laws, law firm
> articles and company terms say, as found on 2026-12-16. Nothing here says what the law requires
> of *this* project. Insurance licensing is decided state by state, the sources below sometimes
> disagree or are dated, and several were only readable as excerpts. Every point that matters
> should be put to an insurance attorney (questions at the end) before money or data changes hands.

Written for the owner: plain language first, sources in brackets after each claim. "Producer" is
the legal word for an insurance agent or broker.

---

## The short version

1. **The licence question turns on three verbs: sell, solicit, negotiate.** If the site does none
   of them, it does not need a licence and *may* be paid a referral fee in most states. If it does
   any of them, it needs a licence and cannot lawfully be paid without one. [S1, S2]
2. **The "safe" referral fee has three common conditions:** it is paid per referral (not per
   policy sold), the referrer does not discuss the policy's terms, and the referrer does not
   recommend one company over another. States vary a lot on top of that. [S2, S3, S5, S6, S7]
3. **The two riskiest features of the planned site are the price tables and the application
   filler**, not the referral links. An NAIC guideline lists "disseminating information as to
   rates" from a rate database as licensed work, and several states treat handling or
   transmitting someone else's application as acting as an agent. [S4, S9, S10]
4. **Do not rehost carrier PDFs or ACORD forms.** ACORD says its forms are its intellectual
   property and require a licence; carrier sites forbid copying their content. Link instead, or
   fill a file the visitor supplies. [S20, S21, S22, S17]
5. **Keeping answers in the browser removes most privacy-law duties**, but not the duty to tell
   the truth about it, nor the trackers that affiliate links bring. [S27–S31]

---

## 1. Does taking referral or affiliate money require a producer licence?

### The model rule

- Almost every state's licensing law is built on the NAIC **Producer Licensing Model Act**
  (model #218). It says a person "shall not sell, solicit or negotiate insurance in this state"
  without a licence. [S1, §3]
- The definitions are what matter [S1, §2]:
  - **Solicit** = "attempting to sell insurance or asking or urging a person to apply for a
    particular kind of insurance from a particular company."
  - **Negotiate** = conferring with or advising a buyer "concerning any of the substantive
    benefits, terms or conditions" of a particular policy.
  - **Sell** = exchanging a policy for money on an insurer's behalf.
- On pay, the model says an insurer or producer **may not** pay "a commission, service fee,
  brokerage or other valuable consideration" to an unlicensed person *for selling, soliciting or
  negotiating* (§13A–B), but **may** pay "persons who do not sell, solicit or negotiate insurance"
  unless the state's anti-rebating law forbids it (§13D). [S1]
- The model also exempts someone "whose activities in this state are limited to advertising
  without the intent to solicit insurance" through mass media not aimed only at that state's
  residents. [S1, §4B(5)] Commentators warn none of the exemptions lets an unlicensed person
  actually solicit or negotiate. [S8]

### The common "unlicensed referral fee" rule

A 2024 multi-state survey in *Insurance Journal* (Mark Robinson) summarises it: most model-act
states allow referral fees to unlicensed people **who do not solicit, negotiate or sell**,
provided the payment is **not tied to a sale** and anti-rebating rules are followed. In states
with no specific guidance it advises unlicensed referrers to avoid "explaining, interpreting, or
recommending carriers, coverages, limits, premiums, rates, deductibles, or payment plans." [S2]

A New Jersey law firm (Genova Burns) puts the same idea differently: a licensee may pay a
"finder's fee" for a lead, but the fee "cannot resemble a commission split." [S11]

### How the six named states differ

| State | What the sources say | Source |
|---|---|---|
| **New York** | A non-licensee may be paid for a referral **only if** the payment is not based on whether insurance is placed **and** the referrer does not discuss specific policy terms. A per-policy-sold fee violates the law, and the referrer is then acting unlicensed. (2006 Office of General Counsel opinion; Insurance Law §2114(a)(4), §2102.) The *Insurance Journal* survey cites §2115(a) for the same rule on property/casualty. | [S3, S2] |
| **Texas** | An agent may not pay an unlicensed person a referral fee "based on" the customer's purchase (Ins. Code §4005.053(c)(2)). A referrer is not treated as an agent "unless the unlicensed person discusses specific insurance policy terms or conditions" (§4001.051(d)). Separately, anyone who receives or transmits an application for someone else can be treated as an agent (§4001.051(b)(2)). | [S5, S9] |
| **Florida** | Licensees may not pay an unlicensed person (other than an insurance agency) a referral fee that "is in any way dependent upon whether the referral results in the purchase." Unlicensed insurance activity is a third-degree felony, and aiding it is also an offence (Fla. Stat. §626.112). | [S6] |
| **Pennsylvania** | A licensee may pay an unlicensed referrer if the referrer does not discuss "specific terms and conditions of a contract of insurance." For **personal/family/household** insurance the fee must also be a one-time, nominal, fixed-dollar amount not tied to a sale. For **commercial** lines (which cyber insurance for businesses is) only the "no discussion of terms" condition is stated (40 P.S. §310.72(b)). | [S7, S2] |
| **California** | No referral-fee statute was found. Ins. Code §1631 bars unlicensed solicitation or negotiation. A Faegre Drinker article says unlicensed people may be paid for a "merely passive introduction with contact information," must not explain, recommend or promote insurance, and that pay conditioned on a sale may be presumed to involve licensed activity. It describes a multi-million-dollar CDI settlement where unlicensed staff explained products and "assisted consumers with completing applications." A 2025 article adds that California treats an email conveying premium quotes or asking for underwriting information as licensed activity. | [S10, S12, S13] |
| **Illinois** | 215 ILCS 5/500-80 bars paying unlicensed people for selling, soliciting or negotiating, and allows payment to "persons who do not sell, solicit or negotiate" unless it violates anti-rebating law (§151). No specific referral-fee wording was found. The legislature's page marks this article for scheduled repeal on 2027-01-01 (likely a routine sunset; check the replacement). | [S14] |

Other states named in the sources as allowing fixed, non-contingent referral fees: Michigan [S15],
Washington (for some lines) [S16], Alaska and New Hampshire (nominal, not tied to a sale) [S2 search
summary; not independently verified].

### Does an affiliate program's fee structure fit the rule?

This is the practical test, and it is the attorney's job to confirm. From the programs found
(section 6):

- **Per quote / per lead** (Thimble $30 per qualified lead, Vouch per quote, Hiscox commonly
  listed at $25 per quote) looks closest to the "not contingent on purchase" condition. [S23,
  S24, S25]
- **Per policy sold / percentage of premium** (Embroker is listed by aggregators at 10% or $250
  per policy) is the shape that New York, Texas and Florida prohibit for unlicensed referrers.
  [S26, S3, S5, S6]
- Vouch's terms state the reward "is not qualified on your referral's purchase," exclude New York
  and Washington, and forbid presenting yourself as a licensed broker. That suggests its lawyers
  built it around these rules. [S24]

### How the big sites handle it

- **NerdWallet** keeps a licensed subsidiary, *NerdWallet Insurance Services, Inc.*, licensed for
  property/casualty and life/health in all states and D.C. (California licence OK92033), and
  discloses that partners "compensate us when you take certain actions." [S17a]
- **Insureon** is a division of Specialty Program Group LLC, a licensed agency (California
  licence 0L09546), paid by commission, contingency income and fees. [S18]
- **Embroker** says it is licensed in all 50 states and D.C. and is paid by commissions,
  contingent commissions and fees. [S19, S19a]
- **Policygenius** describes itself as a licensed independent insurance broker in all 50 states
  and D.C. [S19b]

Pattern: every large comparison site that talks about coverage or prices does it through a
**licensed agency**. The unlicensed publishers in their affiliate programs are paid flat fees for
traffic.

---

## 2. Is comparison content or a price table "soliciting" or "negotiating"?

- **General education is fine.** The NAIC's 2000 implementation guidelines for the model act
  list "dispense brochures, and other general information (so long as no conversation relating to
  the terms of a contract)" as a non-licensed, clerical act. [S4]
- **Rates are the problem.** The same NAIC table lists "disseminating information as to rates
  secured by reference to a published or printed list or computer data base of standard rates" as
  a **licensable** act. [S4] It carries a disclaimer that it is a survey, not a formal regulatory
  position. [S4]
- **Recommendations are licensable:** "Explain, discuss or interpret coverage, analyze exposures
  or policies, or give opinions or recommendations as to coverage" and "counsel, urge or advise
  any prospective purchaser to buy a particular policy or to insure with a particular company" are
  both listed as agent acts. [S4]
- State views differ: one lead-generation guide says Texas tolerates unlicensed lead generation
  only if the site does not "give advice, quote rates, or compare carriers or policies," and that
  California is stricter (secondary source, treat as indicative). [S13a] Pennsylvania treats
  disseminating policy information beyond buyer's guides or applications as licensable. [S12]
- **Advertising rules apply to everyone, licensed or not.** The NAIC Unfair Trade Practices Act
  (model #880) forbids any "estimate, illustration, circular or statement, sales presentation,
  omission or comparison" that misrepresents a policy's benefits or terms, and any untrue,
  deceptive or misleading statement about insurance, explicitly including internet posts (2024
  text). It covers any "person engaged in the business of insurance." [S33] Illinois's rule, for
  example, bans "unfair or incomplete comparisons of policies." [S34]

**Standard disclaimers seen on these sites** (useful, but a disclaimer does not change what the
site actually does):
- "We are not an insurance company / not an insurance agent; we do not sell insurance." [S17a]
- Advertiser / compensation disclosure near links and on a dedicated page. [S17a, S29]
- "Coverage, availability and price vary by state and are subject to underwriting." [S35]
- "Informational only; consult a licensed agent or broker about your needs." [S23]
- Date stamp and source for every price ("as published by X on date; not a quote").

---

## 3. Is helping a business fill out an application acting as a producer?

The line the sources draw:

- **Handing out blank applications is clerical.** NAIC lists "disseminating buyer's guides,
  applications for coverage ... in response to a request" as non-licensable. [S4]
- **Recording a buyer's answers and preparing an application is clerical only when done
  "pursuant to instructions from and for the review of an insurance producer."** [S4] An
  independent website with no producer behind it does not fit that description.
- **Transmitting applications is risky.** NAIC lists "receiving requests for coverage for
  transmittal to a licensed insurance producer, or for processing through an automated system
  developed and maintained under the supervision of an insurer or licensed producer" as clerical,
  i.e. only when routed to or supervised by a licensee. [S4] Texas treats anyone who receives or
  transmits an application, other than for themselves, as the insurer's agent. [S9, S12] West
  Virginia requires a licence to record application information or interview customers to gather
  it. [S12]
- **Explaining questions is the danger zone.** If the questionnaire tells a business how to
  answer ("most firms your size say yes here", "this question is about your MFA coverage") it
  starts to "interpret coverage" or "analyze exposures," which NAIC lists as licensable. [S4] The
  California settlement included unlicensed staff helping consumers complete applications. [S10]

What this suggests for the planned design (an inference, for the attorney to confirm):

- A tool where the **business types its own answers**, the site only **re-uses those words** in
  each carrier's form, the site **gives no advice** on what to answer, and the **business itself
  sends** the file, looks closest to "dispensing applications." No source addressed this exact
  "fill once, reuse" tool.
- **The site sending the application to a carrier** moves it toward "receives or transmits an
  application" and should not be built without a licence or a licensed partner.
- A **practical constraint**, not just a legal one: the main cyber insurtechs sell **through
  brokers**. At-Bay tells businesses to "ask your insurance broker" and its admitted product is
  sold "exclusively through partner network"; Coalition's customers buy via brokers or technology
  partners. [S36, S37] So a business usually *cannot* submit a carrier's application itself; a
  broker has to. A prefilled application is still useful as something to hand a broker.

---

## 4. Copyright: hosting carrier PDFs and ACORD forms

- **ACORD forms.** ACORD's licence agreement says all intellectual property "including, but not
  limited to, copyright" in the forms belongs to ACORD and that forms are licensed, not sold.
  ACORD's FAQ says the forms may be used only with a valid licence, and that users of software
  that embeds ACORD forms must get their own licence from ACORD (vendors stopped being able to
  pass on rights on 2020-01-01). Non-members can buy a stand-alone End User License priced by
  annual gross revenue; Big "I" and PIA agency members under $50M P&C revenue get one free.
  [S20, S21, S22] Whether a consumer tool may reproduce or mimic ACORD layout was not answered
  by any source (ACORD's pages blocked automated reading).
- **Carrier PDFs.** A carrier's own application is its copyrighted work by default, and carrier
  terms of use forbid copying. Example: NEXT's terms bar copying or licensing its content without
  written consent, and bar scraping. [S35]
- **What the sources and general copyright law suggest as alternatives:**
  - **Link to the carrier's own copy** rather than rehosting (the current plan, D-3). Under the US
    "server test," linking to a file hosted elsewhere is generally not itself a copy (Perfect 10 v.
    Amazon, 9th Cir. 2007). [S38]
  - **Fill a file the visitor supplies** (they download it from the carrier, then drop it on the
    page). The site never possesses or distributes the form.
  - **Generate an original answer sheet.** Facts and plain questions get thin protection (Feist v.
    Rural, 1991), and blank forms "designed for recording information" are not registrable
    (37 CFR 202.1(c)). [S39, S40] Write questions in your own words and list which carrier field
    each answer goes into; do not copy the carrier's layout or long text.
  - Keep carrier PDFs used for field-mapping private (already decided, D-5). Whether making that
    working copy is fair use is a question for the attorney.

---

## 5. Privacy and data

**If answers never leave the browser (current plan, D-3):**

- State comprehensive privacy laws regulate "businesses" that collect personal information and
  meet size thresholds. California's CCPA applies at more than $26,625,000 annual revenue (2025
  figure), or large data volumes, or earning half of revenue from selling/sharing data. A small
  free site is very unlikely to meet these. [S27, S28]
- Pennsylvania (the owner's home state) has **no comprehensive privacy law** yet; HB 78 passed the
  House in October 2025 and was still pending in the Senate. Existing law is the consumer
  protection statute (UTPCPL) and the breach notification act. [S30]
- **What still applies:** the FTC Act bans deceptive claims, so "your answers never leave your
  computer" must be literally true (no analytics reading form fields, no third-party scripts that
  can). [S29] Affiliate links usually carry tracking cookies from networks such as Impact or CJ,
  which is data collection that the privacy notice should describe. [S23, S25]
- California's online privacy law (CalOPPA, Bus. & Prof. Code §22575) requires a posted privacy
  policy from any site that collects personally identifiable information from California
  residents; a short one costs nothing and covers analytics and affiliate cookies. [S31]

**If answers are later stored or sent to a server:**

- **NAIC Insurance Data Security Model Law (#668)** applies to "Licensees": anyone "licensed,
  authorized to operate, or registered, or required to be licensed" under a state's insurance
  laws. An unlicensed site is outside it; **if the owner becomes a producer, it applies**
  (written security programme, incident reporting to the commissioner), with an exception for
  licensees under ten employees in the model text. About 23+ jurisdictions had adopted it by
  January 2024. [S41, S42]
- **GLBA (federal financial privacy).** Insurance is covered by GLBA, but enforced by state
  insurance regulators for insurance businesses (section 505). The FTC Safeguards Rule's
  definition of financial institution now includes "finders" who bring together buyers and sellers
  of financial products, for entities not under another regulator. Whether a lead site sending
  business data to carriers is a "finder" under the FTC or a licensee under state law is a
  question for the attorney. [S43]
- **State breach-notification laws** (all 50 states; Pennsylvania's BPINA) apply to anyone storing
  certain personal information, licensed or not. [S30]
- **State comprehensive privacy laws** (California and others) begin to matter once thresholds
  are reached; California's covers business-contact data since its B2B exemption lapsed (not
  verified by a current source here). [S27]
- Cyber applications contain sensitive security posture data (MFA, backups, past incidents).
  Even without a legal duty, storing it is a target. This favours keeping the browser-only design.

---

## 6. Affiliate and referral programmes found

Figures from aggregators conflict and change; treat them as leads to check, not terms.

| Company | Cyber? | Programme | Licence needed? | Pay basis | Source |
|---|---|---|---|---|---|
| **Thimble** | Yes, cyber listed | Affiliate via Impact, US only | No ("You don't need to be a licensed insurance agent") | $30 per qualified lead, may vary | [S23] |
| **Vouch** | Yes (startup package) | Partner referral, individuals, US | Not stated; must not claim to be a broker | $100 per quote + tier bonuses, "up to $600"; **not** tied to purchase; excludes NY and WA | [S24] |
| **NEXT (ERGO NEXT)** | Cyber not in its affiliate product list | Affiliate via Impact | "No insurance license necessary" | Aggregators: $25 per quote | [S44, S44a] |
| **Hiscox** | Hiscox sells small-business cyber | Affiliate via CJ since 2014 | Not stated | Aggregators: $25 per quote (one says $55 per sale) | [S25] |
| **Embroker** | Yes | Affiliate via Impact (aggregators) | Not found | Aggregators disagree: 10% of purchase or $250 per policy (sale-based) | [S26] |
| **Insureon** | Yes | Affiliate (FlexOffers listing); agent revenue-share programme | Not found | Aggregator: $40 per approved IT lead, $20 non-IT | [S45] |
| **Simply Business (US)** | Not confirmed | Affiliate via CJ | Not found | Aggregator: $50 per lead | [S46] |
| **CoverWallet** | Yes | Affiliate listing (FlexOffers says not currently offered) | Not found | $24 per verified quote request (old) | [S46] |
| **Coalition** | Yes | Partner programme for brokers, security/SaaS vendors, affinity groups; no publisher affiliate found | Brokers licensed; tech partners unclear | Not stated | [S37] |
| **Cowbell** | Yes | "Cowbell Connect" partner programme for security vendors | n/a | Not a publisher programme | [S47] |
| **At-Bay** | Yes | Broker and API distribution only; no affiliate found | Brokers | n/a | [S36] |
| **Founder Shield** | Yes | No affiliate found; bank perk listings only | n/a | n/a | [S48] |

Pattern: the pure-cyber carriers (Coalition, At-Bay, Cowbell) do not pay publishers; small-business
digital agencies and multi-line insurtechs (Thimble, NEXT, Hiscox, Insureon, Vouch, Embroker) do,
mostly per lead or quote through Impact or CJ.

---

## 7. What this means for the project

### Option A — Stay unpaid, information only (current decision D-2)

- Publish coverage explainers, carrier facts (who sells through brokers, admitted vs surplus,
  minimum revenue), and the browser-only form filler with no advice on answers.
- Show prices only as **published, dated, sourced figures** (e.g. a carrier's own advertised
  "from $X/month"), never as computed quotes for the visitor, and avoid "best for you" rankings.
- **Tradeoff:** lowest risk and cost; no income. Rate tables and "which carrier is right for me"
  features stay limited, because NAIC lists rate dissemination and recommendations as licensed
  work [S4]. Unfair-trade-practice rules on misleading comparisons still apply [S33].

### Option B — Add flat per-lead affiliate links, still unlicensed

- Join only programmes that pay **per lead or per quote, not per sale**, that state no licence is
  needed (Thimble, NEXT, Vouch, possibly Hiscox), and drop sale-based ones (Embroker as listed).
- Keep the site's own content strictly educational next to those links; no "we recommend X";
  FTC-compliant "paid link" disclosure next to each link and a compensation page. [S29]
- **Tradeoff:** modest income; the referral-fee rule is state-specific and some programmes
  exclude states (Vouch excludes NY and WA) [S24]. Paid placement next to carrier comparisons
  is where regulators look for "urging a person to apply ... from a particular company" [S1].
  Needs an attorney sign-off first.

### Option C — Get licensed, or partner with a licensed agency

- **Partner:** a licensed agency (or a digital agency such as Insureon or Embroker) takes the
  visitor, gives advice, submits applications and pays the site a flat referral fee. This is
  NerdWallet's model, using its own subsidiary. [S17a]
- **Get licensed (Pennsylvania resident producer, property & casualty):** 24 hours of approved
  pre-licensing education including 3 hours of ethics (a training vendor says 24 hours per line;
  confirm whether property and casualty count separately); PSI exam; apply via Sircon or NIPR,
  $55 resident fee (+ $25 to add a line); IdentoGO fingerprints; a business entity licence also
  costs $55 and needs Department name approval; renewal every two years with 24 hours of
  continuing education. [S49, S50, S51] Selling to businesses in other states needs a
  **non-resident licence in each state** (Pennsylvania's own non-resident fee is $110, as a
  reference point; other states' fees vary). [S49] A producer also usually needs **carrier
  appointments**, and pure-cyber carriers distribute via wholesale/surplus lines brokers. [S36]
- Once licensed, the owner is a "Licensee" under data security laws and subject to producer
  conduct, advertising and record rules. [S41]
- **Tradeoff:** unlocks advice, quotes, application handling and commissions; costs weeks of
  study, fees per state, ongoing CE, errors-and-omissions insurance, and a regulator watching the
  site. Most practical as a later phase.

---

## 8. Questions for an insurance attorney

1. Does a national website that compares cyber carriers' coverage features (no advice to the
   individual visitor) amount to "soliciting" or "negotiating" in PA, CA, NY, TX, FL or IL?
2. Can we show carriers' **published** prices (dated, sourced) without a licence, given the NAIC
   guideline listing "disseminating information as to rates" as licensable?
3. Is the "answer once, reuse in each carrier's form" tool, entirely in the visitor's browser,
   with no advice on answers and no transmission by us, "preparing an application" or
   "receiving/transmitting" one in any of those states?
4. Which specific affiliate programmes (Thimble per lead, Vouch per quote, NEXT, Hiscox per quote)
   are permissible for an unlicensed publisher in each of our target states? Is a per-quote fee
   "contingent on purchase" for New York or Florida purposes?
5. Does placing affiliate links beside a carrier comparison convert educational content into
   solicitation ("urging a person to apply ... from a particular company")?
6. Are there states we should geo-block or exclude from paid links (as Vouch excludes NY and WA)?
7. If we partner with a licensed agency, what must the written agreement contain (flat fee,
   no-terms-discussion, who owns the customer relationship, advertising approval)?
8. Can we keep private copies of carrier applications to map their fields, and can we fill a PDF
   the visitor downloads from the carrier? Any issue with ACORD-based carrier forms?
9. What must our privacy notice say about affiliate tracking cookies, and does "answers never
   leave your computer" create any liability if a browser extension or the visitor's device leaks
   them?
10. If we later store answers or send them to a carrier or agency, are we a "finder" under the FTC
    Safeguards Rule, or would state insurance law govern us?
11. If the owner gets a PA producer licence, what changes for the site (license number display,
    advertising rules, record-keeping, Data Security Law, E&O insurance)?
12. Federal tax/FTC: anything beyond "paid link" disclosure needed for affiliate income?

---

## Sources

- **S1** NAIC, *Producer Licensing Model Act* (MO-218), §§2, 3, 4, 13. https://content.naic.org/sites/default/files/model-law-218.pdf
- **S2** M. Robinson, "Referral Fees: A Multi-State Overview," *Insurance Journal*, 2024-02-19. https://www.insurancejournal.com/magazines/mag-features/2024/02/19/761025.htm
- **S3** NY Insurance Dept., Office of General Counsel Opinion 06-11-23 (2006-11-29). https://www.dfs.ny.gov/insurance/ogco2006/rg061123.htm
- **S4** NAIC, *Implementation Guidelines of the Producer Licensing Model Act — Licensable Activities* (2000-08-27; survey, not formal regulatory opinion). https://content.naic.org/sites/default/files/inline-files/committees_ex_pltf_plwg_Licensable_Activities.pdf
- **S5** Tex. Ins. Code §4005.053. https://texas.public.law/statutes/tex._ins._code_section_4005.053
- **S6** Fla. Stat. §626.112. https://m.flsenate.gov/Statutes/626.112
- **S7** 40 P.S. §310.72. https://codes.findlaw.com/pa/title-40-ps-insurance/pa-st-sect-40-310-72/
- **S8** NAIC *State Licensing Handbook* ch. 5 and commentary (search summary). https://content.naic.org/sites/default/files/inline-files/Chapter%205.pdf
- **S9** Tex. Ins. Code §4001.051. https://texas.public.law/statutes/tex._ins._code_section_4001.051
- **S10** D. Brown (Faegre Drinker), "Referrals and Consumer Choice: California's Cautionary Tale," *National Law Review*, 2019-01-07. https://natlawreview.com/article/referrals-and-consumer-choice-california-s-cautionary-tale
- **S11** Genova Burns, "Affinity Insurance Brokerage: A Primer on Compensation to Unlicensed Parties," 2020-02-07. https://www.genovaburns.com/news/articles/2020-02-07-affinity-insurance-brokerage-a-primer-on-compensation-to-unlicensed-parties
- **S12** Z. Lerner, "Practical Licensing Challenges & Solutions for Producers, Brokers, Adjusters & Other Intermediaries," *Insurance Journal*, 2025-11-03. https://www.insurancejournal.com/magazines/mag-features/2025/11/03/845621.htm
- **S13** Cal. Ins. Code §1631. https://california.public.law/codes/ca_ins_code_section_1631
- **S13a** LeadGen Economy, "Insurance Lead Compliance: State-Specific Licensing Requirements" (industry blog; secondary). https://www.leadgen-economy.com/blog/insurance-lead-compliance-state-licensing-requirements/
- **S14** 215 ILCS 5/500-80. https://codes.findlaw.com/il/chapter-215-insurance/il-st-sect-215-5-500-80/ and https://www.ilga.gov/Documents/legislation/ilcs/documents/021500050K500-80.htm
- **S15** Michigan DIFS, "Referral fees" FAQ. https://www.michigan.gov/difs/news-and-outreach/faq/insurance/ins-compensation-and-rebating/referral-fees
- **S16** Washington OIC, referral compensation pages (search summary; page partly unreadable). https://www.insurance.wa.gov/producers-adjusters/licensing-compliance-financial-examinations/compensation-and-disclosure/referral-compensation-and-fees
- **S17a** NerdWallet Insurance Services, Inc., "Licenses and Disclosures" (updated 2025-12-01). https://www.nerdwallet.com/nerdwallet-insurance-services-inc-licenses-and-disclosures
- **S18** Insureon, "Compensation Disclosure Notice." https://www.insureon.com/legal/compensation-disclosure
- **S19** Embroker, "Compensation disclosure." https://www.embroker.com/disclosure/
- **S19a** Embroker FAQ. https://embroker.com/faq
- **S19b** Policygenius, Terms of use; editorial standards. https://policygenius.com/about/terms/ , https://policygenius.com/about/editorial-standards
- **S20** ACORD, Vendor-Supplied Forms License Agreement. https://acord.org/file-download/5a7798ac-d4ce-4ef4-a447-c4f2e1dd7d88
- **S21** ACORD, Forms FAQ and End User Licenses (pages blocked automated reading; content from search excerpts). https://www.acord.org/forms-pages/acord-forms/forms-faq , https://www.ACORD.org/forms-pages/forms-participation-programs/forms-end-user-licenses
- **S22** EZLynx, "Important announcement about ACORD forms"; Big "I", "ACORD License Available for Big 'I' Members" (2025-12-04). https://int.ezlynx.com/blog/posts/important-announcement-about-acord-forms/ , https://acord.org/news-detail/2025/12/04/acord-license-available-for-big-i-members
- **S23** Thimble, Affiliate Program. https://www.thimble.com/affiliate
- **S24** Vouch, Partner Referral terms. https://www.vouch.us/partner-referral
- **S25** Hiscox affiliate page (blocked automated reading); Hiscox/CJ launch release 2014-04-16; aggregator listings. https://www.hiscox.com/small-business-insurance/hiscox-affiliate-program , https://rss.globenewswire.com/news-release/2014/04/16/627630/21005/en/Hiscox-launches-small-business-insurance-affiliate-program-with-CJ-Affiliate-by-Conversant-formerly-Commission-Junction.html , https://linkclicky.com/affiliate-program/hiscox/
- **S26** Embroker affiliate aggregator listings (conflicting). https://www.affpaying.com/embroker , https://linkclicky.com/affiliate-program/embroker/
- **S27** California Privacy Protection Agency, "Updated Monetary Thresholds in CCPA." https://www.cppa.ca.gov/regulations/cpi_adjustment.html
- **S28** Jackson Lewis, CCPA FAQs for covered businesses. https://www.jacksonlewis.com/insights/navigating-california-consumer-privacy-act-30-essential-faqs-covered-businesses-including-clarifying-regulations-effective-1126
- **S29** FTC, "FTC's Endorsement Guides: What People Are Asking"; 16 CFR Part 255 (2023 revision, 88 FR 48092). https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking , https://www.federalregister.gov/documents/2023/07/26/2023-14795/guides-concerning-the-use-of-endorsements-and-testimonials-in-advertising
- **S30** McNees Wallace & Nurick, "Pennsylvania Data Privacy Overview"; Fisher Phillips on HB 78. https://www.mcneeslaw.com/article/pennsylvania-data-privacy-overview/ , https://www.fisherphillips.com/en/insights/insights/pennsylvania-house-passes-consumer-privacy-bill
- **S31** Cal. Bus. & Prof. Code §22575 (CalOPPA). https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=22575
- **S33** NAIC, *Unfair Trade Practices Act* (MO-880, 2024 text), §§3, 4A, 4B. https://content.naic.org/sites/default/files/model-law-880.pdf
- **S34** Illinois Admin. Code, insurance advertising rule (search excerpt). https://ilga.gov/ftp/JCAR/AdminCodeDoc/050/050020100001000%20R.docx
- **S35** ERGO NEXT, Terms of Service (§§8, 9, 15, 23). https://www.nextinsurance.com/affiliate-terms
- **S36** At-Bay, cyber insurance page and Sayata/At-Bay admitted product release. https://at-bay.com/insurance/cyber , https://prnewswire.com/news-releases/sayata-launches-at-bays-admitted-cyber-insurance-301789340.html
- **S37** Coalition, Partner Program. https://web.coalitioninc.com/partnership.html
- **S38** *Perfect 10, Inc. v. Amazon.com, Inc.*, 508 F.3d 1146 (9th Cir. 2007). https://law.justia.com/cases/federal/appellate-courts/ca9/06-55405/0655405-2011-02-25.html
- **S39** *Feist Publications v. Rural Telephone Service*, 499 U.S. 340 (1991). https://supreme.justia.com/cases/federal/us/499/340/
- **S40** 37 CFR 202.1(c) (blank forms not subject to copyright). https://www.ecfr.gov/current/title-37/chapter-II/subchapter-A/part-202/section-202.1
- **S41** NAIC, *Insurance Data Security Model Law* (MO-668), §3 "Licensee," §9 exceptions. https://content.naic.org/sites/default/files/model-law-668.pdf
- **S42** NAIC, government affairs brief on the Data Security Model Law (Jan 2024). https://content.naic.org/sites/default/files/government-affairs-brief-data-security-model-law.pdf
- **S43** FTC, "Safeguards Rule: What Your Business Needs to Know"; final rule 86 FR (2021-12-09). https://www.ftc.gov/business-guidance/resources/safeguards-rule-what-your-business-needs-know , https://www.federalregister.gov/documents/2021/12/09/2021-25736/standards-for-safeguarding-customer-information
- **S44** NEXT, "Become a NEXT Insurance affiliate." https://www.nextinsurance.com/page/become-a-next-insurance-affiliate/
- **S44a** LinkClicky, NEXT affiliate listing (aggregator). https://linkclicky.com/affiliate-program/next-insurance/
- **S45** FlexOffers, Insureon affiliate listing (aggregator). https://www.flexoffers.com/affiliate-programs/insureon-small-business-insurance-affiliate-program/
- **S46** FlexOffers, Simply Business US and CoverWallet listings (aggregator). https://www.flexoffers.com/affiliate-programs/simply-business-us-affiliate-program , https://www.flexoffers.com/affiliate-programs/coverwallet-us-affiliate-program
- **S47** Cowbell, Cowbell Connect partner programme (2021). https://cowbell.insure/2021/02/04/cowbell-cyber-launches-partner-program-to-provide-policyholders-with-closed-loop-risk-management/
- **S48** Western Alliance/Bridge Bank Founder Shield offer. https://www.westernalliancebancorporation.com/bridge-bank/industry-expertise/technology-startup-banking/partner-offers-detailed/founder-shield
- **S49** Pennsylvania Insurance Department, "Initial Insurance Producer Licensing Process." https://www.pa.gov/agencies/insurance/licensing/licensees/initial-insurance-producer-licensing-process.html
- **S50** Pennsylvania Insurance Department, pre-exam education (24 hours incl. 3 ethics) and CE pages (via search excerpts). https://insurance.pa.gov/Licensees/MaintainYourLicense/Pages/Pre-Exam-Courses-and-Education.aspx
- **S51** NIPR, Pennsylvania resident licensing requirements. https://nipr.com/licensing-center/state-requirements/pennsylvania-resident-licensing-individual

### Gaps and caveats in this research

- ACORD's FAQ and licence pages, Hiscox's affiliate page, and the Washington OIC referral page
  blocked or failed automated reading; their content above comes from search excerpts.
- California has no located referral-fee statute or formal CDI opinion on comparison websites;
  its position comes from a 2019 law firm article and a 2025 trade article.
- Affiliate payouts other than Thimble, Vouch and NEXT's licence statement come from aggregator
  sites, which often disagree and go stale.
- The NAIC "licensable activities" table (S4) is from 2000 and labelled a survey, not a formal
  position, though it remains the clearest line-drawing source found.
- Perfect 10, Feist and 37 CFR 202.1 are cited as general US copyright background, not from an
  insurance-specific source.
