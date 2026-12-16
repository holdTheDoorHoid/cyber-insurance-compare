// Beazley - Beazley Breach Response Short Form Application
// Form F00659, edition 11/2017. Field listing: research/pdf-fields/beazley-F00659-112017-bbr-short-form.json
//
// Fills 71 of 76 fields. Left blank on purpose: the signature ('Signed') and its date ('Date'), and
// the agent's section ('Agents Signature', 'Agents Printed Name', 'Florida Agents License Number').
//
// The form has no printed question numbers, so the answer sheet uses its section headings.
// Radio groups: on-states follow widget order Yes, No(, N/A), left to right, matching the printed
// labels (checked against widget positions). Text fields are named Text1..Text34; each was placed by
// position against the printed labels (the page boxes are offset ~44-51 pt from the text layer):
//   p1: Text1 full name, Text2 mailing address, Text3 state of incorporation, Text4 city,
//       Text5 state & zip, Text6 employees, Text7 date established, Text8 websites,
//       Text9 authorized officer, Text10/Text11 its phone/email, Text14 breach response contact,
//       Text12/Text13 its phone/email, Text15 business description, 'months ending' (MMYY, 4 chars).
//       Revenue grid: Text16-18 most recent 12 months (US, non-US, total), Text19-21 previous year,
//       Text22-24 next year.
//   p2: Text25 % B2B, Text26 % direct to consumer, Text27 business-change detail, Text28 merger
//       detail, Text29 alternative controls, Text30 % revenue from cards, Text31 portable-device
//       controls.
//   p3: Text32 on-site backup security, Text33 circumstances detail, Text34 5-year details.
//
// Judgement calls:
// - Authorized officer and its phone/email use the application contact person; breach response
//   contact uses the IT security contact.
// - "Most recent twelve months" revenue is the most recent fiscal year (revenue_last_fy), and
//   'months ending' is the month/year that fiscal year ended. "Next year" is revenue_next_12m.
// - US / non-US revenue lines are worked out from each column's total and the share of revenue
//   from outside the US (pct_revenue_foreign), rounded to whole dollars.
// - Merger question: Yes when a merger was completed in the past 12 months (mna_12m) OR one is
//   agreed or planned (bzl_mna_planned); No only when both are no.
// - Backup-media encryption uses backup_encrypted; laptop encryption uses encryption_endpoints.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { check, s, state, text, yn } from './helpers'
import { BEAZLEY_SHARED } from './beazley_shared'

// ------------------------------------------------------------------ Extra questions
const bzl659_revenue_period_end: Question = {
  id: 'bzl659_revenue_period_end', section: 'basics', type: 'date',
  label: 'Date your most recent complete fiscal year ended',
  help: 'The last day of the fiscal year whose revenue you entered as the most recent. The form only shows the month and year.',
}

const bzl659_revenue_prior_fy: Question = {
  id: 'bzl659_revenue_prior_fy', section: 'basics', type: 'currency',
  label: 'Total revenue for the fiscal year before that',
  help: 'Gross revenue worldwide, in US dollars. Healthcare businesses use net patient services revenue plus other operating revenue.',
}

const bzl659_pct_b2b: Question = {
  id: 'bzl659_pct_b2b', section: 'basics', type: 'percent',
  label: 'Share of revenue from sales to other businesses (%)',
}

const bzl659_pct_b2c: Question = {
  id: 'bzl659_pct_b2c', section: 'basics', type: 'percent',
  label: 'Share of revenue from sales directly to consumers (%)',
}

const bzl659_business_change: Question = {
  id: 'bzl659_business_change', section: 'basics', type: 'yesno',
  label: 'Has the nature or size of the business changed a lot in the past 12 months, or is a big change expected in the next 12 months?',
  help: 'For example a new line of business, opening or closing locations, or a large jump or drop in revenue or staff.',
}

const bzl659_business_change_detail: Question = {
  id: 'bzl659_business_change_detail', section: 'basics', type: 'textarea',
  label: 'Describe the change',
  showIf: { q: 'bzl659_business_change', eq: 'yes' },
}

const bzl659_alt_controls: Question = {
  id: 'bzl659_alt_controls', section: 'devices', type: 'textarea',
  label: 'If you do not use a commercial firewall or antivirus product: what do you use instead to keep intruders out?',
}

const bzl659_pct_revenue_cards: Question = {
  id: 'bzl659_pct_revenue_cards', section: 'data', type: 'percent',
  label: 'Share of revenue in the past 12 months from card payments (%)',
  showIf: { q: 'collects_card_data', eq: 'yes' },
}

const bzl659_encryption_policy: Question = {
  id: 'bzl659_encryption_policy', section: 'data', type: 'yesno',
  label: 'Does the business have, and enforce, written rules about encrypting messages sent inside and outside the business?',
  help: 'Encryption scrambles data so only someone with the key can read it. Internal and external communication means messages between staff and to people outside the business.',
}

const bzl659_portable_controls: Question = {
  id: 'bzl659_portable_controls', section: 'data', type: 'textarea',
  label: 'Any other protections for data kept on laptops or portable drives',
  help: 'Portable media means things like USB drives and external hard drives.',
}

const bzl659_backup_format: Question = {
  id: 'bzl659_backup_format', section: 'backups', type: 'multi',
  label: 'How are backups made?',
  help: 'Pick every one that applies.',
  choices: [
    { v: 'tape', label: 'Tape or other physical media (e.g. external drives)' },
    { v: 'online', label: 'An online backup service' },
    { v: 'other', label: 'Another way' },
  ],
  showIf: { q: 'backups_exist', eq: 'yes' },
}

const bzl659_backup_offsite_secured: Question = {
  id: 'bzl659_backup_offsite_secured', section: 'backups', type: 'yesno',
  label: 'Are backup tapes or drives stored off-site, moved by secure transport and kept in a secure storage facility?',
  help: 'Secure transport and storage means, for example, a sealed container carried by a vetted courier to a locked, access-controlled site.',
  showIf: { q: 'backups_exist', eq: 'yes' },
}

const bzl659_backup_transport_logs: Question = {
  id: 'bzl659_backup_transport_logs', section: 'backups', type: 'yesno',
  label: 'Is a log kept of each time backup media are moved off-site?',
  showIf: { q: 'bzl659_backup_offsite_secured', eq: 'yes' },
}

const bzl659_backup_onsite_security: Question = {
  id: 'bzl659_backup_onsite_security', section: 'backups', type: 'textarea',
  label: 'If backup tapes or drives are kept on-site: how are they physically protected?',
  help: 'For example a locked room or safe, and who has the key.',
}

const bzl659_media_activities: Question = {
  id: 'bzl659_media_activities', section: 'people', type: 'multi',
  label: 'Where does the business (or someone for it) publish or advertise?',
  help: 'Pick every one that applies.',
  choices: [
    { v: 'tv', label: 'Television' }, { v: 'radio', label: 'Radio' }, { v: 'print', label: 'Print' },
    { v: 'website', label: 'Its own website(s)' }, { v: 'internet_ads', label: 'Internet advertising' },
    { v: 'social', label: 'Social media' }, { v: 'marketing', label: 'Marketing materials' },
    { v: 'streaming', label: 'Audio or video streaming' }, { v: 'other', label: 'Other' },
    { v: 'none', label: 'None of these' },
  ],
}

const bzl659_user_content: Question = {
  id: 'bzl659_user_content', section: 'people', type: 'yesno_na',
  label: 'Can visitors post their own content (comments, reviews, photos) on the business’s website?',
  help: '"Not applicable" if the business has no website.',
}

// ------------------------------------------------------------------ Local builders
const str = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? ''))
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

const YN = (y: string, n: string) => ({ yes: y, no: n })

export const beazley_f00659: FormMap = {
  id: 'beazley_f00659',
  carrier: "Beazley",
  title: "Beazley Breach Response Short Form Application",
  formNumber: "F00659",
  edition: "11/2017",
  kind: 'new_business',
  sourceUrl: "https://prod.dxp.beazley.com/globalassets/product-documents/application/beazley-bbr-shortform-application.pdf",
  recognize: {
    sha256: ['f068502870ba42f4fddc082b8d59feaa02735ce0cf8bec71ba825280e4cd656e'],
    fieldSignature: ["RadioButton", "RadioButton1", "RadioButton4", "RadioButton6", "Applicants Websites", "Other please describe", "Received any claims or complaints with respect to", "Date"],
  },
  fillable: true,
  totalFields: 76,
  coverageNote: 'Signature, date and the agent’s section are left blank. US and non-US revenue are worked out from your totals and your share of revenue from outside the US; check them.',
  fills: [
    // General information
    text('Text1', 'applicant_name'),
    text('Text2', 'address_street'),
    text('Text3', 'state_of_incorporation'),
    text('Text4', 'address_city'),
    { kind: 'join', f: 'Text5', parts: ['address_state', 'address_zip'], sep: ' ' },
    text('Text6', 'employee_count', 'number'),
    text('Text7', 'year_established', 'year'),
    { kind: 'join', f: 'Text8', parts: ['website_domains', 'website_domains_additional'], sep: ', ' },
    text('Text9', 'contact_name'),
    text('Text10', 'contact_phone'),
    text('Text11', 'contact_email'),
    text('Text14', 'security_contact_name'),
    text('Text12', 'security_contact_phone'),
    text('Text13', 'security_contact_email'),
    text('Text15', 'business_description'),
    state('RadioButton', 'restricted_industry_activities', [[{ has: 'data_hosting' }, 'Yes'], [{ answered: true }, 'No']]),
    // Revenue
    {
      kind: 'compute', f: 'months ending', qs: ['bzl659_revenue_period_end'], out: 'text',
      fn: get => { const m = /^(\d{2})(\d{2})-(\d{2})-\d{2}$/.exec(str(get('bzl659_revenue_period_end'))); return m ? m[3] + m[2] : null },
    },
    revenueSplit('Text16', 'revenue_last_fy', 'us'),
    revenueSplit('Text17', 'revenue_last_fy', 'foreign'),
    text('Text18', 'revenue_last_fy', 'currency'),
    revenueSplit('Text19', 'bzl659_revenue_prior_fy', 'us'),
    revenueSplit('Text20', 'bzl659_revenue_prior_fy', 'foreign'),
    text('Text21', 'bzl659_revenue_prior_fy', 'currency'),
    revenueSplit('Text22', 'revenue_next_12m', 'us'),
    revenueSplit('Text23', 'revenue_next_12m', 'foreign'),
    text('Text24', 'revenue_next_12m', 'currency'),
    text('Text25', 'bzl659_pct_b2b', 'percent'),
    text('Text26', 'bzl659_pct_b2c', 'percent'),
    yn('Are significant changes in the nature or size of t', 'bzl659_business_change'),
    { kind: 'text', f: 'Text27', q: 'bzl659_business_change_detail', when: { q: 'bzl659_business_change', eq: 'yes' } },
    {
      kind: 'compute', f: 'Has the Applicant within the past twelve 12 months', qs: ['mna_12m', 'bzl_mna_planned'], out: 'state',
      fn: get => {
        const a = str(get('mna_12m')), b = str(get('bzl_mna_planned'))
        if (a === 'yes' || b === 'yes') return 'Yes'
        return a === 'no' && b === 'no' ? 'No' : null
      },
    },
    text('Text28', 'bzl_mna_detail'),
    // Privacy and computer & network security
    yn('RadioButton0', 'written_security_policies', YN('Yes0', 'No0')),
    yn('RadioButton1', 'firewall', YN('Yes1', 'No1')),
    yn('RadioButton2', 'antivirus', YN('Yes2', 'No2')),
    text('Text29', 'bzl659_alt_controls'),
    yn('Does the Applicant terminate all computer access a', 'offboarding_access_termination'),
    yn('RadioButton3', 'collects_card_data', YN('Yes3', 'No3')),
    { kind: 'text', f: 'Text30', q: 'bzl659_pct_revenue_cards', fmt: 'percent', when: { q: 'collects_card_data', eq: 'yes' } },
    yn('Is the Applicant compliant with applicable data se', 'pci_compliant'),     // 'na' clears
    yn('RadioButton4', 'bzl659_encryption_policy', YN('Yes4', 'No4')),
    yn('RadioButton5', 'encryption_endpoints', YN('Yes5', 'No5')),
    text('Text31', 'bzl659_portable_controls'),
    check('Tape or other media', 'bzl659_backup_format', { has: 'tape' }, 'On'),
    check('Online backup service', 'bzl659_backup_format', { has: 'online' }, 'On'),
    check('Other', 'bzl659_backup_format', { has: 'other' }, 'On'),
    yn('RadioButton6', 'backup_encrypted', YN('Yes6', 'No6')),
    yn('RadioButton7', 'bzl659_backup_offsite_secured', YN('Yes7', 'No7')),
    yn('RadioButton8', 'bzl659_backup_transport_logs', YN('Yes8', 'No8')),
    text('Text32', 'bzl659_backup_onsite_security'),
    // Media controls
    check('Television', 'bzl659_media_activities', { has: 'tv' }, 'On'),
    check('Radio', 'bzl659_media_activities', { has: 'radio' }, 'On'),
    check('Print', 'bzl659_media_activities', { has: 'print' }, 'On'),
    check('Applicants Websites', 'bzl659_media_activities', { has: 'website' }, 'On'),
    check('Internet Advertising', 'bzl659_media_activities', { has: 'internet_ads' }, 'On'),
    check('Social Media', 'bzl659_media_activities', { has: 'social' }, 'On'),
    check('Marketing Materials', 'bzl659_media_activities', { has: 'marketing' }, 'On'),
    check('Audio or Video Streaming', 'bzl659_media_activities', { has: 'streaming' }, 'On'),
    check('Other please describe', 'bzl659_media_activities', { has: 'other' }, 'On'),
    yn('Does the Applicant have a formal review process in', 'media_legal_review'),
    yn('RadioButton9', 'bzl_media_attorney_review', { yes: 'Yes9', no: 'No9', na: 'NA' }),
    yn('RadioButton10', 'bzl659_user_content', { yes: 'Yes10', no: 'No10', na: 'NA0' }),
    // Prior claims and circumstances
    yn('Does the Applicant or other proposed insured inclu', 'known_circumstances'),
    { kind: 'text', f: 'Text33', q: 'bzl_known_circumstances_detail', when: { q: 'known_circumstances', eq: 'yes' } },
    yn('Received any claims or complaints with respect to', 'bzl_claims_5y'),
    yn('Been subject to any government action investigatio', 'bzl_gov_action_5y'),
    yn('RadioButton11', 'bzl_breach_notified_5y', YN('Yes11', 'No11')),
    yn('RadioButton12', 'bzl_extortion_5y', YN('Yes12', 'No12')),
    text('Text34', 'bzl_prior_claims_detail'),
    // Signature section (signature, date and agent fields left blank)
    text('Print Name', 'signer_name'),
    text('Title', 'signer_title'),
  ],
  sheet: [
    s('General', 'applicant_name'), s('General', 'address_street'), s('General', 'state_of_incorporation'),
    s('General', 'address_city'), s('General', 'address_state'), s('General', 'address_zip'),
    s('General', 'employee_count'), s('General', 'year_established', 'date established'),
    s('General', 'website_domains'), s('General', 'website_domains_additional'),
    s('Authorized officer', 'contact_name'), s('Authorized officer', 'contact_phone'), s('Authorized officer', 'contact_email'),
    s('Breach response contact', 'security_contact_name'), s('Breach response contact', 'security_contact_phone'),
    s('Breach response contact', 'security_contact_email'),
    s('General', 'business_description'),
    s('Data hosting for others', 'restricted_industry_activities', 'yes if you process, store or host data for others'),
    s('Revenue', 'revenue_last_fy', 'most recent 12 months'), s('Revenue', 'bzl659_revenue_period_end', 'month/year it ended'),
    s('Revenue', 'bzl659_revenue_prior_fy', 'previous year'), s('Revenue', 'revenue_next_12m', 'next year (estimate)'),
    s('Revenue', 'pct_revenue_foreign', 'split each column into US and non-US'),
    s('Revenue', 'bzl659_pct_b2b'), s('Revenue', 'bzl659_pct_b2c'),
    s('Changes', 'bzl659_business_change'), s('Changes', 'bzl659_business_change_detail'),
    s('Mergers', 'mna_12m'), s('Mergers', 'bzl_mna_planned'), s('Mergers', 'bzl_mna_detail'),
    s('Security', 'written_security_policies'), s('Security', 'firewall'), s('Security', 'antivirus'),
    s('Security', 'bzl659_alt_controls'), s('Security', 'offboarding_access_termination'),
    s('Cards', 'collects_card_data'), s('Cards', 'bzl659_pct_revenue_cards'), s('Cards', 'pci_compliant'),
    s('Encryption', 'bzl659_encryption_policy'), s('Encryption', 'encryption_endpoints', 'laptops and portable media'),
    s('Encryption', 'bzl659_portable_controls'),
    s('Backups', 'bzl659_backup_format'), s('Backups', 'backup_encrypted', 'backup tapes or portable media'),
    s('Backups', 'bzl659_backup_offsite_secured'), s('Backups', 'bzl659_backup_transport_logs'),
    s('Backups', 'bzl659_backup_onsite_security'),
    s('Media', 'bzl659_media_activities'), s('Media', 'media_legal_review'), s('Media', 'bzl_media_attorney_review'),
    s('Media', 'bzl659_user_content'),
    s('Prior claims', 'known_circumstances'), s('Prior claims', 'bzl_known_circumstances_detail'),
    s('Prior claims (5 years)', 'bzl_claims_5y'), s('Prior claims (5 years)', 'bzl_gov_action_5y'),
    s('Prior claims (5 years)', 'bzl_breach_notified_5y'), s('Prior claims (5 years)', 'bzl_extortion_5y'),
    s('Prior claims (5 years)', 'bzl_prior_claims_detail'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
  extraQuestions: [
    ...BEAZLEY_SHARED,
    bzl659_revenue_period_end, bzl659_revenue_prior_fy, bzl659_pct_b2b, bzl659_pct_b2c, bzl659_business_change,
    bzl659_business_change_detail, bzl659_alt_controls, bzl659_pct_revenue_cards, bzl659_encryption_policy,
    bzl659_portable_controls, bzl659_backup_format, bzl659_backup_offsite_secured, bzl659_backup_transport_logs,
    bzl659_backup_onsite_security, bzl659_media_activities, bzl659_user_content,
  ],
}
