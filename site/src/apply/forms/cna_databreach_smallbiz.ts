// CNA - Confidential Application for CNA Data Breach and Privacy Event Expense Insurance
// Form (not shown), edition unknown (legacy). Field listing: research/pdf-fields/cna-SmallBizAppDataBreach.json
//
// Field names are generic ("Text Field N", "Radio Button N"); each was pinned to its printed label
// by page and position (field rect vs the label's baseline, and a rendered page 1). Radio groups
// export their buttons as indices '0','1','2' in left-to-right (or top-to-bottom) order:
// Yes = '0', No = '1', N/A = '2'.
//
// Fills 44 of 52 fields. Left blank on purpose:
//   - Text Field 157 (applicant signature), Text Field 203 (signature date),
//     Text Field 205 / 206 (agent signature and date)
//   - Radio Button 25 ("I accept these terms" under the list of prohibited activities): an
//     attestation the signer makes, like the signature
//   - Text Field 186 (agency address): we do not ask for it
//   - Text Field 193, the blank on the "annual gross revenue" heading line itself; the form's
//     own "Current year" and "Next year" blanks below it are filled instead, and it is not clear
//     what a third figure on the heading line would be
//   - Text Field 197 (expiration date, "one year default"): we do not choose a date for you
//   The form has no blank for "What industry most closely describes your business?"; it is on
//   the answer sheet only.
//
// One-directional mappings:
//   RC 1  virus controls AND filtering <- "yes" when antivirus and email filtering are both "yes"; "no" only when antivirus is "no"
//   RC 2  weekly patch checks AND install within 30 days <- "yes" when a patch process exists and
//         critical patches go in automatically or within a week; "no" when there is no process or
//         patches take longer than a month; "within a month" leaves it for the visitor
//   RC 4  a way to detect unauthorized access <- "yes" if IDS/IPS or log review is in place; never "no"
//   RC 10 specialist firm or trained staff for security <- security_owner "no" implies "no" only
//   RC 14 yearly training for EVERYONE who uses the network (contractors too) <- security_training_annual
//         "no" implies "no" only
// "Next year" revenue is filled from revenue_next_12m (expected revenue for the coming 12 months).
import type { AnswerValue, FormMap, Question } from '../types'
import { check, fullAddress, s, sHas, state, text, yn } from './helpers'

const one = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? '').trim())
const YN = { yes: '0', no: '1' }
const YNNA = { yes: '0', no: '1', na: '2' }
const yesno = { type: 'yesno' as const }
const yesno_na = { type: 'yesno_na' as const }

export const CNA_EXTRAS: Question[] = [
  { id: 'cna_billing_type', section: 'coverage', type: 'choice', label: 'How do you want to be billed?',
    help: 'Agency bill: you pay your agent or broker, who pays the insurer. Direct bill: the insurer bills you.',
    choices: [{ v: 'agency', label: 'Through the agent or broker (agency bill)' }, { v: 'direct', label: 'Directly by the insurer (direct bill)' }] },
  { id: 'cna_billing_plan', section: 'coverage', type: 'choice', label: 'Which payment plan do you want?',
    choices: [
      { v: 'prepaid', label: 'Pay in full up front' },
      { v: 'ten_pay', label: '25% down, then nine instalments' },
      { v: 'four_pay', label: '33% down, then three instalments' },
      { v: 'semiannual', label: 'Twice a year (60% down)' },
    ] },
  { id: 'cna_retro_date', section: 'history', type: 'date', label: 'Retroactive date you would like (for earlier incidents to be covered)',
    help: 'A retroactive ("prior acts") date lets a claims-made policy respond to incidents that happened after that date but before the policy began. It cannot be earlier than when you first bought cyber cover, and the insurer must approve it.',
    showIf: { q: 'cyber_current_coverage', eq: 'yes' } },
  { id: 'cna_coverage_option', section: 'coverage', type: 'choice', label: 'Which CNA coverage package do you want?',
    help: 'CNA sells this cover in fixed packages: liability limit (per occurrence and in total), retention, and a separate amount for breach response expenses. Not every package is offered in every state.',
    choices: [
      { v: '100k', label: '$100,000 liability, $1,000 retention, $10,000 breach expenses' },
      { v: '250k', label: '$250,000 liability, $2,500 retention, $25,000 breach expenses' },
      { v: '500k', label: '$500,000 liability, $5,000 retention, $50,000 breach expenses' },
      { v: '1m', label: '$1,000,000 liability, $10,000 retention, $100,000 breach expenses' },
      { v: '2m', label: '$2,000,000 liability, $20,000 retention, $200,000 breach expenses' },
    ] },
  { id: 'cna_payment_vendor', section: 'vendors', type: 'choice', label: 'Which outside company handles your payments or online platform?',
    choices: [{ v: 'first_data', label: 'First Data (Fiserv)' }, { v: 'paypal', label: 'PayPal' }, { v: 'other', label: 'Another company' }] },
  { id: 'cna_payment_vendor_other', section: 'vendors', type: 'text', label: 'Name of that company',
    showIf: { q: 'cna_payment_vendor', eq: 'other' } },
  { id: 'cna_privacy_claims_ever', section: 'history', ...yesno,
    label: 'Has the business ever received a complaint, claim or lawsuit about privacy, identity theft, a denial-of-service attack, theft of other people’s information, or harm to someone else’s network?',
    help: 'This one has no time limit. A denial-of-service attack floods a system with traffic so others cannot use it.' },
  { id: 'cna_privacy_claims_count_5y', section: 'history', type: 'number', label: 'How many in the past five years?',
    showIf: { q: 'cna_privacy_claims_ever', eq: 'yes' } },
  { id: 'cna_privacy_claims_details', section: 'history', type: 'textarea', label: 'Briefly describe them',
    showIf: { q: 'cna_privacy_claims_ever', eq: 'yes' } },
  { id: 'cna_default_settings_changed', section: 'devices', ...yesno,
    label: 'Are factory default settings (such as default passwords) changed on security equipment and software when it is set up?' },
  { id: 'cna_data_inventory', section: 'data', ...yesno,
    label: 'Do you know what sensitive personal information you hold, whose it is, where it is kept, and how to contact those people if it is breached?' },
  { id: 'cna_remote_access_secure', section: 'access', ...yesno_na,
    label: 'Is all remote access to your network authenticated and encrypted, and only allowed from devices at least as secure as your own?',
    help: '"Not applicable" if nobody can reach your systems remotely.' },
  { id: 'cna_annual_risk_review', section: 'people', ...yesno,
    label: 'At least once a year, do you review the security threats you face and improve your protections in response?' },
  { id: 'cna_need_to_know', section: 'access', ...yesno, label: 'Is access to data limited to the people who need it for their work?' },
  { id: 'cna_wireless_wpa', section: 'devices', ...yesno_na,
    label: 'Do your wireless (Wi-Fi) networks use WPA-level security or stronger?',
    help: 'WPA, WPA2 and WPA3 are Wi-Fi security standards that require a password and encrypt traffic. WEP and open networks are weaker. "Not applicable" if you have no Wi-Fi.' },
  { id: 'cna_change_control', section: 'devices', ...yesno,
    label: 'Are changes to your network (new equipment, settings, software) approved and tracked?',
    help: 'Often called change control: changes are recorded and checked so they do not weaken security.' },
  { id: 'cna_privacy_policy', section: 'data', ...yesno_na,
    label: 'Do you have a clearly displayed privacy policy, and do you follow it?',
    help: '"Not applicable" if the business has no need for a public privacy policy.' },
]

const ex = (id: string): string => {
  if (!CNA_EXTRAS.some(q => q.id === id)) throw new Error(`unknown cna extra ${id}`)
  return id
}

export const cna_databreach_smallbiz: FormMap = {
  id: 'cna_databreach_smallbiz',
  carrier: "CNA",
  title: "Confidential Application for CNA Data Breach and Privacy Event Expense Insurance",
  formNumber: "(not shown)",
  edition: "unknown (legacy)",
  kind: 'new_business',
  sourceUrl: "https://www.cna.com/web/wcm/connect/46a07069-7aee-4721-a8bf-ebf3759e89ac/SmallBizAppDataBreach_CNA.pdf?fid",
  recognize: {
    sha256: ['73e0414504901328b8dd9283a10d21d69ae732ac47777664c23ad91628ce36ad'],
    fieldSignature: ["Radio Button 26", "Text Field 188", "Text Field 184", "Text Field 198", "Radio Button 3", "Text Field 208", "Radio Button 16", "Radio Button 22"],
  },
  fillable: true,
  totalFields: 52,
  coverageNote: 'Signatures, dates, the agency address, the policy expiration date and the "I accept these terms" box are left for you. The form has no blank for industry; write it in by hand. Some risk-control boxes are only filled when your answers settle them.',
  extraQuestions: CNA_EXTRAS,
  fills: [
    // Page 1: company and agency
    text('Text Field 2', 'applicant_name'),
    fullAddress('Text Field 180'),
    text('Text Field 181', 'website_domains'),
    text('Text Field 182', 'contact_name'),
    text('Text Field 187', 'contact_title'),
    text('Text Field 183', 'contact_phone'),
    text('Text Field 188', 'contact_email'),
    text('Text Field 184', 'broker_agency'),
    text('Text Field 189', 'broker_contact'),
    text('Text Field 185', 'broker_phone'),
    text('Text Field 190', 'broker_email'),
    // Applicant general information
    { kind: 'compute', f: 'Text Field 191', qs: ['year_established'], out: 'text',
      fn: get => {
        const m = /^(\d{4})/.exec(one(get('year_established')))
        if (!m) return null
        const n = new Date().getFullYear() - Number(m[1])
        return n >= 0 ? String(n) : null
      } },
    text('Text Field 192', 'address_state'),
    text('Text Field 194', 'revenue_current_fy', 'currency'),
    text('Text Field 195', 'revenue_next_12m', 'currency'),
    state('Radio Button 26', ex('cna_billing_type'), [[{ eq: 'agency' }, '0'], [{ eq: 'direct' }, '1']]),
    state('Radio Button 1', ex('cna_billing_plan'), [
      [{ eq: 'prepaid' }, '0'], [{ eq: 'ten_pay' }, '1'], [{ eq: 'four_pay' }, '2'], [{ eq: 'semiannual' }, '3'],
    ]),
    text('Text Field 196', 'desired_effective_date', 'date'),
    text('Text Field 198', 'cyber_first_purchased', 'date'),
    text('Text Field 207', ex('cna_retro_date'), 'date'),
    // Page 2: coverage package (top-to-bottom), payment vendor, claims history
    state('Radio Button 2', ex('cna_coverage_option'), [
      [{ eq: '100k' }, '0'], [{ eq: '250k' }, '1'], [{ eq: '500k' }, '2'], [{ eq: '1m' }, '3'], [{ eq: '2m' }, '4'],
    ]),
    check('Radio Button 3', ex('cna_payment_vendor'), 'first_data', '0'),
    state('Radio Button 4', ex('cna_payment_vendor'), [[{ eq: 'paypal' }, '0'], [{ eq: 'other' }, '1']]),
    { kind: 'text', f: 'Text Field 208', q: ex('cna_payment_vendor_other'), when: { q: 'cna_payment_vendor', eq: 'other' } },
    yn('Radio Button 6', ex('cna_privacy_claims_ever'), YN),
    { kind: 'text', f: 'Text Field 200', q: ex('cna_privacy_claims_count_5y'), fmt: 'int', when: { q: 'cna_privacy_claims_ever', eq: 'yes' } },
    { kind: 'text', f: 'Text Field 201', q: ex('cna_privacy_claims_details'), when: { q: 'cna_privacy_claims_ever', eq: 'yes' } },
    yn('Radio Button 9', 'known_circumstances', YN),
    // Page 3: risk control self-assessment 1-14
    { kind: 'compute', f: 'Radio Button 11', qs: ['antivirus', 'email_filtering'], out: 'state',
      fn: get => {
        const av = one(get('antivirus')), ef = one(get('email_filtering'))
        if (av === 'yes' && ef === 'yes') return '0'
        if (av === 'no') return '1' // no email filter alone does not rule out other filtering
        return null
      } },
    { kind: 'compute', f: 'Radio Button 12', qs: ['patch_process', 'patch_critical_timeframe'], out: 'state',
      fn: get => {
        const p = one(get('patch_process')), t = one(get('patch_critical_timeframe'))
        if (p === 'no' || t === 'longer') return '1'
        if (p === 'yes' && (t === 'automatic' || t === 'week')) return '0'
        return null
      } },
    yn('Radio Button 13', ex('cna_default_settings_changed'), YN),
    { kind: 'compute', f: 'Radio Button 14', qs: ['ids_ips', 'logging_monitoring'], out: 'state',
      fn: get => (one(get('ids_ips')) === 'yes' || one(get('logging_monitoring')) === 'yes' ? '0' : null) },
    yn('Radio Button 15', ex('cna_data_inventory'), YN),
    yn('Radio Button 16', ex('cna_remote_access_secure'), YNNA),
    yn('Radio Button 17', 'written_security_policies', YN),
    yn('Radio Button 18', ex('cna_annual_risk_review'), YN),
    yn('Radio Button 19', ex('cna_need_to_know'), YN),
    yn('Radio Button 20', 'security_owner', { no: '1' }), // no-only: form requires a specialist firm or trained staff
    yn('Radio Button 21', ex('cna_wireless_wpa'), YNNA),
    yn('Radio Button 22', ex('cna_change_control'), YN),
    yn('Radio Button 23', ex('cna_privacy_policy'), YNNA),
    yn('Radio Button 24', 'security_training_annual', { no: '1' }), // no-only: form covers everyone with network access
    // Page 4: printed name and title (signature and dates left blank)
    text('Text Field 202', 'signer_name'),
    text('Text Field 204', 'signer_title'),
  ],
  sheet: [
    s('Company', 'applicant_name'), s('Company', 'address_street'), s('Company', 'address_city'), s('Company', 'address_state'),
    s('Company', 'address_zip'), s('Company', 'website_domains'),
    s('Company contact', 'contact_name'), s('Company contact', 'contact_title'), s('Company contact', 'contact_phone'), s('Company contact', 'contact_email'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_phone'), s('Agency', 'broker_email'),
    s('Years in business', 'year_established', 'form asks for the number of years'),
    s('State', 'address_state'),
    s('Gross revenue', 'revenue_current_fy', 'current year'), s('Gross revenue', 'revenue_next_12m', 'next year'),
    s('Industry', 'industry', 'no blank on the form; write it in'),
    s('Billing type', 'cna_billing_type'), s('Billing plan', 'cna_billing_plan'),
    s('Desired effective date', 'desired_effective_date'),
    s('Inception of first cyber policy', 'cyber_first_purchased'),
    s('Desired retroactive date', 'cna_retro_date'),
    s('Coverage amount', 'cna_coverage_option'),
    s('Platform / outsourced vendor', 'cna_payment_vendor'), s('Platform / outsourced vendor', 'cna_payment_vendor_other'),
    s('Claims and complaints', 'cna_privacy_claims_ever'), s('Claims and complaints', 'cna_privacy_claims_count_5y'),
    s('Claims and complaints', 'cna_privacy_claims_details'),
    s('Known conditions', 'known_circumstances'),
    s('Risk control 1', 'antivirus'), s('Risk control 1', 'email_filtering', 'form asks about virus controls and filtering on all systems'),
    s('Risk control 2', 'patch_process'), s('Risk control 2', 'patch_critical_timeframe', 'form: checked weekly, installed within 30 days'),
    s('Risk control 3', 'cna_default_settings_changed'),
    s('Risk control 4', 'ids_ips'), s('Risk control 4', 'logging_monitoring', 'form: any way to detect unauthorized access'),
    s('Risk control 5', 'cna_data_inventory'),
    s('Risk control 6', 'cna_remote_access_secure'),
    s('Risk control 7', 'written_security_policies', 'form also mentions acceptable use of company property'),
    s('Risk control 8', 'cna_annual_risk_review'),
    s('Risk control 9', 'cna_need_to_know'),
    s('Risk control 10', 'security_owner', 'form: a specialist security firm or staff trained in security'),
    s('Risk control 11', 'cna_wireless_wpa'),
    s('Risk control 12', 'cna_change_control'),
    s('Risk control 13', 'cna_privacy_policy'),
    s('Risk control 14', 'security_training_annual', 'form: everyone with network access, including contractors'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    sHas('Prohibited activities', 'restricted_industry_activities', 'adult', 'form has its own list on page 4; you tick "I accept these terms" yourself'),
    sHas('Prohibited activities', 'restricted_industry_activities', 'gambling'),
  ],
}
