// Beazley - Beazley Breach Response Renewal Application
// Form F00472, edition 12/2014. Field listing: research/pdf-fields/beazley-F00472-bbr-renewal.json
// Five pages: general information and revenue (p1), changes and insurance requested (p2), website
// content (p3), declarations and signature (p4), electronic-signature boxes (p5).
//
// Fills 41 of 54 fields. Left blank on purpose:
//   - the signature ('Signed') and its date, both electronic-signature boxes (p5), and the agent's
//     section ('Agents Printed Name', 'Florida Agents License Number'; the agent signature is a
//     signature field and not counted);
//   - seven of the nine "Insurance requested" amounts: the sub-limits for regulatory and PCI cover,
//     the breach-response services limits and the notification thresholds ('Text5'-'Text9',
//     'Text11', 'Text12'). Those are policy terms to settle with the broker; we fill only the overall
//     limit ('Text4') and the each-claim retention ('Text10').
//
// The form has no question numbers on page 1, so the answer sheet uses its headings. Text fields
// named Text1..Text19 were placed by widget position: Text18/Text19 are the month / two-digit year of
// "Most recent twelve months ending"; Text1 business-change detail; Text2 merger detail; Text4
// aggregate limit; Text10 each-claim retention; Text13 privacy/controls change detail; Text14 and
// Text15 the two website-content details. Radios export Yes/No, Yes_2/No_2 ... Yes_5/No_5.
//
// Judgement calls (following beazley_f00659.ts):
//   - Authorized officer and its phone/email use the application contact person; the breach response
//     contact uses the IT security contact.
//   - "Most recent twelve months" is the most recent fiscal year (revenue_last_fy) ending on
//     bzl659_revenue_period_end; "previous year" is bzl659_revenue_prior_fy; "next year" is
//     revenue_next_12m. US / non-US lines are worked out from each total and pct_revenue_foreign.
//   - Merger question: yes when mna_12m or bzl_mna_planned is yes; no when both are no.
//   - The limit and retention are only filled when the visitor says they want changes to the policy
//     terms; if not, the "no changes requested" box is ticked instead.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { join, s, text, yn } from './helpers'
import { bzl_mna_detail, bzl_mna_planned } from './beazley_shared'

// ------------------------------------------------------------------ Extra questions
const yesno = { type: 'yesno' as const }
const bzl472_no_coverage_changes: Question = {
  id: 'bzl472_no_coverage_changes', section: 'coverage', ...yesno,
  label: 'At renewal, do you want to keep the same limits and retentions as the current Beazley policy?',
  help: 'The limit is the most the policy pays; the retention is what the business pays first. Answer "No" if you want to ask for different amounts.',
}
const bzl472_controls_changed: Question = {
  id: 'bzl472_controls_changed', section: 'devices', ...yesno,
  label: 'Since your last Beazley application, has anything changed in how the business handles personal data or protects its computer systems?',
  help: 'For example new kinds of personal data collected, or security measures added, dropped or replaced.',
}
const bzl472_controls_changed_detail: Question = {
  id: 'bzl472_controls_changed_detail', section: 'devices', type: 'textarea', label: 'Describe what changed',
  showIf: { q: 'bzl472_controls_changed', eq: 'yes' },
}
const bzl472_content_change: Question = {
  id: 'bzl472_content_change', section: 'people', ...yesno,
  label: 'Since your last Beazley application, has the kind of content the business publishes changed, or will it change in the next 12 months?',
  help: 'Content means what the business puts out publicly, such as its website, social media posts, ads and other marketing.',
}
const bzl472_content_change_detail: Question = {
  id: 'bzl472_content_change_detail', section: 'people', type: 'textarea', label: 'Describe the change in content',
  showIf: { q: 'bzl472_content_change', eq: 'yes' },
}
const bzl472_content_controls_changed: Question = {
  id: 'bzl472_content_controls_changed', section: 'people', ...yesno,
  label: 'Since your last Beazley application, have your checks on website content changed?',
  help: 'For example how published material is reviewed, or how complaints about content are handled.',
}
const bzl472_content_controls_changed_detail: Question = {
  id: 'bzl472_content_controls_changed_detail', section: 'people', type: 'textarea', label: 'Describe how those checks changed',
  showIf: { q: 'bzl472_content_controls_changed', eq: 'yes' },
}

// ------------------------------------------------------------------ Fill helpers
const str = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? '').trim())
const num = (v: AnswerValue | undefined): number | null => {
  const t = str(v).replace(/[$,%\s]/g, '')
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null
}
const money = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')

/** US or non-US part of a revenue column, from the total and the foreign share. */
const revenueSplit = (f: string, totalQ: string, part: 'us' | 'foreign'): Fill => ({
  kind: 'compute', f, qs: [totalQ, 'pct_revenue_foreign'], out: 'text',
  fn: get => {
    const total = num(get(totalQ)), pct = num(get('pct_revenue_foreign'))
    if (total == null || pct == null || pct < 0 || pct > 100) return null
    const foreign = total * pct / 100
    return money(part === 'us' ? total - foreign : foreign)
  },
})

/** Month or two-digit year of the period end. */
const periodEnd = (f: string, part: 'month' | 'year'): Fill => ({
  kind: 'compute', f, qs: ['bzl659_revenue_period_end'], out: 'text',
  fn: get => {
    const m = /^\d{2}(\d{2})-(\d{2})-\d{2}$/.exec(str(get('bzl659_revenue_period_end')))
    return m ? (part === 'month' ? m[2] : m[1]) : null
  },
})

const NO_CHANGE = { q: 'bzl472_no_coverage_changes', eq: 'no' } as const

export const beazley_renewal_f00472: FormMap = {
  id: 'beazley_renewal_f00472',
  carrier: 'Beazley',
  title: 'Breach Response Renewal Application',
  formNumber: 'F00472',
  edition: '12/2014 ed.',
  kind: 'renewal',
  sourceUrl: 'https://www.beazley.com/globalassets/product-documents/application/beazley-bbr-renewal-application-form.pdf',
  recognize: {
    sha256: ['d6c04a879d00fbce768c30e33159fa9486c0beaf716037107616bcdc68c98c6a'],
    fieldSignature: ['Full Name', 'Breach Response Contact 2', 'Most Recent Twelve 12 months ending  US Revenue',
      'Next Year estimateTotal', 'Please check here if no changes requested',
      'MANAGEMENT OF PRIVACY EXPOSURES AND COMPUTER SYSTEMS CONTROLS',
      '1 Have there been any changes since the prior Application in the type of content',
      '2 Have any of the Applicants responses regarding Website Content Controls'],
  },
  fillable: true,
  totalFields: 54,
  coverageNote: 'Signature, date, the electronic-signature boxes and the agent’s section are left blank. Of the insurance amounts we fill only the overall limit and the retention; the sub-limits are for you and your broker. US and non-US revenue are worked out from your totals and your share of revenue from outside the US; check them.',
  extraQuestions: [
    bzl_mna_planned, bzl_mna_detail,
    bzl472_no_coverage_changes, bzl472_controls_changed, bzl472_controls_changed_detail, bzl472_content_change,
    bzl472_content_change_detail, bzl472_content_controls_changed, bzl472_content_controls_changed_detail,
  ],
  fills: [
    // I. General information
    text('Full Name', 'applicant_name'),
    text('Mailing Address', 'address_street'),
    text('State of Incorporation', 'state_of_incorporation'),
    text('City', 'address_city'),
    join('State  Zip', ['address_state', 'address_zip'], ' '),
    text(' of Employees', 'employee_count', 'number'),
    text('Date Established', 'year_established', 'year'),
    join('Website URLs', ['website_domains', 'website_domains_additional']),
    text('Authorized Officer 1', 'contact_name'),
    text('Telephone', 'contact_phone'),
    text('Email', 'contact_email'),
    text('Breach Response Contact 2', 'security_contact_name'),
    text('Telephone_2', 'security_contact_phone'),
    text('Email_2', 'security_contact_email'),
    text('Business Description', 'business_description'),
    // Revenue
    periodEnd('Text18', 'month'), periodEnd('Text19', 'year'),
    revenueSplit('Most Recent Twelve 12 months ending  US Revenue', 'revenue_last_fy', 'us'),
    revenueSplit('Most Recent Twelve 12 months ending  NonUS Revenue', 'revenue_last_fy', 'foreign'),
    text('Most Recent Twelve 12 months ending  Total', 'revenue_last_fy', 'currency'),
    revenueSplit('Previous YearUS Revenue', 'bzl659_revenue_prior_fy', 'us'),
    revenueSplit('Previous YearNonUS Revenue', 'bzl659_revenue_prior_fy', 'foreign'),
    text('Previous YearTotal', 'bzl659_revenue_prior_fy', 'currency'),
    revenueSplit('Next Year estimateUS Revenue', 'revenue_next_12m', 'us'),
    revenueSplit('Next Year estimateNonUS Revenue', 'revenue_next_12m', 'foreign'),
    text('Next Year estimateTotal', 'revenue_next_12m', 'currency'),
    // Changes in the business
    yn('undefined', 'bzl659_business_change', { yes: 'Yes', no: 'No' }),
    { kind: 'text', f: 'Text1', q: 'bzl659_business_change_detail', when: { q: 'bzl659_business_change', eq: 'yes' } },
    { kind: 'compute', f: 'undefined_2', qs: ['mna_12m', 'bzl_mna_planned'], out: 'state',
      fn: get => {
        const a = str(get('mna_12m')), b = str(get('bzl_mna_planned'))
        if (a === 'yes' || b === 'yes') return 'Yes_2'
        return a === 'no' && b === 'no' ? 'No_2' : null
      } },
    text('Text2', 'bzl_mna_detail'),
    // II. Insurance requested
    { kind: 'check', f: 'Please check here if no changes requested', q: 'bzl472_no_coverage_changes', when: { eq: 'yes' }, on: 'On' },
    { kind: 'text', f: 'Text4', q: 'limit_requested', fmt: 'currency', when: NO_CHANGE },
    { kind: 'text', f: 'Text10', q: 'retention_requested', fmt: 'currency', when: NO_CHANGE },
    // II. Management of privacy exposures and computer systems controls
    yn('MANAGEMENT OF PRIVACY EXPOSURES AND COMPUTER SYSTEMS CONTROLS', 'bzl472_controls_changed', { yes: 'Yes_3', no: 'No_3' }),
    { kind: 'text', f: 'Text13', q: 'bzl472_controls_changed_detail', when: { q: 'bzl472_controls_changed', eq: 'yes' } },
    // III. Website content controls
    yn('1 Have there been any changes since the prior Application in the type of content', 'bzl472_content_change', { yes: 'Yes_4', no: 'No_4' }),
    { kind: 'text', f: 'Text14', q: 'bzl472_content_change_detail', when: { q: 'bzl472_content_change', eq: 'yes' } },
    yn('2 Have any of the Applicants responses regarding Website Content Controls', 'bzl472_content_controls_changed', { yes: 'Yes_5', no: 'No_5' }),
    { kind: 'text', f: 'Text15', q: 'bzl472_content_controls_changed_detail', when: { q: 'bzl472_content_controls_changed', eq: 'yes' } },
    // Signature block: printed name and title only.
    text('Print Name', 'signer_name'),
    text('Title', 'signer_title'),
  ],
  sheet: [
    s('General information', 'applicant_name'), s('General information', 'address_street'),
    s('General information', 'state_of_incorporation'), s('General information', 'address_city'),
    s('General information', 'address_state'), s('General information', 'address_zip'),
    s('General information', 'employee_count'), s('General information', 'year_established'),
    s('General information', 'website_domains'), s('General information', 'website_domains_additional'),
    s('Authorized officer', 'contact_name'), s('Authorized officer', 'contact_phone'), s('Authorized officer', 'contact_email'),
    s('Breach response contact', 'security_contact_name'), s('Breach response contact', 'security_contact_phone'),
    s('Breach response contact', 'security_contact_email'),
    s('Business description', 'business_description'),
    s('Revenue', 'revenue_last_fy', 'most recent 12 months'), s('Revenue', 'bzl659_revenue_period_end', 'month/year it ended'),
    s('Revenue', 'bzl659_revenue_prior_fy', 'previous year'), s('Revenue', 'revenue_next_12m', 'next year (estimate)'),
    s('Revenue', 'pct_revenue_foreign', 'split each column into US and non-US'),
    s('Changes', 'bzl659_business_change'), s('Changes', 'bzl659_business_change_detail'),
    s('Mergers', 'mna_12m'), s('Mergers', 'bzl_mna_planned'), s('Mergers', 'bzl_mna_detail'),
    s('II. Insurance requested', 'bzl472_no_coverage_changes'),
    s('II. Insurance requested', 'limit_requested', 'policy aggregate limit'),
    s('II. Insurance requested', 'retention_requested', 'each claim retention'),
    s('II. Privacy and systems controls 1', 'bzl472_controls_changed'),
    s('II. Privacy and systems controls 1', 'bzl472_controls_changed_detail'),
    s('III. Website content 1', 'bzl472_content_change'), s('III. Website content 1', 'bzl472_content_change_detail'),
    s('III. Website content 2', 'bzl472_content_controls_changed'),
    s('III. Website content 2', 'bzl472_content_controls_changed_detail'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}
