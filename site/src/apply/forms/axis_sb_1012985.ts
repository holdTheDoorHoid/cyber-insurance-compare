// AXIS - AXIS Cyber Technology & MPL Application for Small Business
// Form AXIS 1012985, edition 0623. Field listing: research/pdf-fields/axis-1012985-0623-cyber-tech-mpl-small-business.json
// Questions on pp 1-6, signature p 7, producer section p 8, state fraud notices after that.
//
// Fills 121 of 141 fields. Left blank on purpose:
//   - the signature date, and the producer section on p 8 ('Textfield-12', 'Textfield-13'; the two
//     signature boxes are signature fields and not counted);
//   - the "Other" boxes we have no answer for: 8 other endpoint tool ('Other-1', 'Text30'), 10 other
//     admin control ('Other-2', 'Text5'), 18 other backup safeguard ('Other-4', 'Text17'), and 13a
//     "decommission plans" (no matching answer);
//   - the section B comments box ('Additional Information');
//   - the 25 "three largest client engagements" table (nine cells; listed on the answer sheet).
//
// Field names: radios are 'RadioButton', 'RadioButton-0'..'-6' (3, 4, 9, 21, 23a, 29a first half,
// 31a) or a truncated question text, with states like '_Yes-1_On' / '_No-1_On'. Text fields placed
// by position: Textfield-1 operating cost, Text1 / Text2 IT / cybersecurity budget, Text3 cloud
// "please identify / other" box, Text4 1b other, Textfield-2 total records, Textfield-3 6a
// transactions, Text6 / Text7 the 7 follow-ups (policy updated in 2 years / IR plan last tested),
// Name / covered 8a, Text9 13a other, Textfield-5 section E comments, Textfield-6 22a,
// Textfield-7 26, Textfield-8 26a, Textfield-9 27a, Textfield-10 29, Textfield-11 31b,
// 'Additional Comments If Yes...' section J comments. 32's first line is two checkboxes
// ('CheckBox27' Yes, 'No-0' No). 'phishing comp', 'zero day', 'EOL' and 'backup freq' are
// checkboxes with one widget per printed box.
//
// Judgement calls:
//   - Risk manager contact = the application contact person. Mailing address is the full address.
//   - % US / % non-US revenue from pct_revenue_foreign.
//   - 4 (store/process personal information for others) from restricted_industry_activities
//     "Processing, storing or hosting data for others".
//   - 6 "required to comply with": PCI when the business takes cards; HIPAA when hipaa_compliant is
//     yes or no (not "not applicable"). "Is compliant": pci_compliant / hipaa_compliant yes.
//   - 8 endpoint types from corvus_endpoint_types; 8a product from edr_vendor, "% covered" 100 when
//     edr_all_endpoints is yes.
//   - 9 RDP enabled: no when hfd_rdp_protection says RDP is turned off, yes for any other protection.
//   - 11 zero-day patch time from patch_critical_timeframe: automatic = under 24 hours, within a week =
//     1-7 days, longer than a month = over 14 days; "within a month" spans two boxes and is left.
//   - 12 third-party email service = the separate email security product (tmhcc_email_filter_vendor).
//   - 14 phishing simulations from phishing_training_frequency (twice a year or more / once a year or
//     less / never).
//   - 16 MFA boxes: admin access <- mfa_privileged; cloud solutions <- tmhcc_mfa_cloud_services;
//     remote access and vendor remote access <- mfa_remote_access (ours covers employees, contractors
//     and vendors); backups <- corvus_backup_controls MFA safeguards; RDP <- hfd_rdp_protection "requires
//     MFA"; cloud email <- mfa_email.
//   - 20 RTO of 10 days or less: yes when rto_hours is 3 days or less; "more than 3 days" is left.
//   - 21 RTO tested <- bcp_drp_tested. 22 transfer verification: yes when fundstransfer_oob_verify or
//     dual_approval_wire is yes (the form accepts a call-back or a second approval), no when both no.
//   - 23a attorney review in advance: no when media_legal_review is no; otherwise bzl_media_attorney_review.
//   - 32 privacy/security/crime/media/tech/professional incident: yes when any of cyber_incident_3y,
//     media_complaints_3y, chubb_prof_claims_3y, axis_fraud_attack_3y is yes; no when all are no.
//     32 claim notice: yes when claims_3y or media_complaints_3y is yes; no when those and
//     chubb_prof_claims_3y are all no.
//   - 33 known circumstances: yes-only from known_circumstances (the form also covers tech and
//     professional liability).
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { QUESTIONS } from '../questions'
import { check, fullAddress, join, s, text } from './helpers'
import { bzl_media_attorney_review } from './beazley_shared'
import { tmhcc_email_auth, tmhcc_mfa_cloud_services, tmhcc_security_comments, tmhcc_backup_malware_check } from './tmhcc_shared'

// ------------------------------------------------------------------ Extra questions
const yesno = { type: 'yesno' as const }
const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const EO = { q: 'axis_eo_coverage', in: ['tech', 'mpl', 'both'] }
const TECH = { q: 'axis_eo_coverage', in: ['tech', 'both'] }
const MPL = { q: 'axis_eo_coverage', in: ['mpl', 'both'] }

const AXIS_EXTRAS: Question[] = [
  { id: 'axis_operating_cost', section: 'basics', type: 'currency', label: 'Total operating costs for the current fiscal year',
    help: 'Everything the business expects to spend running itself this year (payroll, rent, supplies and so on).' },
  { id: 'axis_it_budget', section: 'basics', type: 'currency', label: 'This year’s budget for IT' },
  { id: 'axis_security_budget', section: 'basics', type: 'currency', label: 'This year’s budget for cybersecurity' },
  { id: 'axis_environment', section: 'devices', type: 'multi', label: 'Where do the business’s systems run?',
    help: 'Pick every one that applies. A data center is a rented or owned facility that houses servers away from the office.',
    choices: c([['onprem', 'On our own premises'], ['cloud', 'Cloud services'], ['datacenter', 'A data center']]) },
  { id: 'axis_cloud_functions', section: 'devices', type: 'multi', label: 'Which business functions run in the cloud?',
    showIf: { q: 'axis_environment', has: 'cloud' },
    choices: c([['email', 'Email'], ['storage', 'File storage'], ['calendar', 'Calendar'], ['banking', 'Banking'],
      ['crm', 'CRM / sales'], ['accounting', 'Accounting'], ['collaboration', 'Collaboration (chat, shared documents)'],
      ['hr', 'HR / payroll'], ['other', 'Other']]) },
  { id: 'axis_cloud_functions_detail', section: 'devices', type: 'text',
    label: 'Which cloud services (for example your email and storage providers), and any others',
    placeholder: 'e.g. Microsoft 365 email, Dropbox', showIf: { q: 'axis_environment', has: 'cloud' } },
  { id: 'axis_network_access', section: 'vendors', type: 'multi', label: 'Which outsiders are allowed access to your network?',
    choices: c([['msp', 'An IT managed service provider (MSP)'], ['mssp', 'A managed security provider (MSSP)'],
      ['consultants', 'Consultants'], ['other', 'Others'], ['none', 'None of these']]) },
  { id: 'axis_network_access_other', section: 'vendors', type: 'text', label: 'Who else has network access?',
    showIf: { q: 'axis_network_access', has: 'other' } },
  { id: 'axis_sells_personal_info', section: 'data', ...yesno, label: 'Does the business sell or share personal information about people?',
    help: 'For example selling customer lists, or passing personal details to advertising partners.' },
  { id: 'axis_corporate_confidential', section: 'data', ...yesno,
    label: 'Does the business hold confidential business information, such as trade secrets, intellectual property or other non-public information?' },
  { id: 'axis_policy_updated_2y', section: 'people', ...yesno, label: 'Has the written security policy been updated in the past 2 years?',
    showIf: { q: 'written_security_policies', eq: 'yes' } },
  { id: 'axis_ir_last_tested', section: 'backups', type: 'text', label: 'When was the incident response plan last tested?',
    placeholder: 'e.g. March 2026, or never', showIf: { q: 'incident_response_plan', eq: 'yes' } },
  { id: 'axis_rdp_reach', section: 'access', type: 'choice', label: 'From where can Remote Desktop (or similar remote-control software) be reached?',
    showIf: { q: 'hfd_rdp_protection', in: ['not_internet_exposed', 'mfa', 'behind_firewall', 'rdp_gateway', 'nla', 'ip_allowlist', 'none', 'see_comments'] },
    choices: c([['internal', 'Only from inside the office network'], ['public', 'Directly from the internet'],
      ['vpn', 'Only after connecting by VPN or another remote connection']]) },
  { id: 'axis_backup_locations', section: 'backups', type: 'multi', label: 'Where are backups kept?',
    showIf: { q: 'backups_exist', eq: 'yes' },
    choices: c([['onprem', 'On the premises'], ['offline', 'Offline (disconnected) storage'], ['offsite', 'Off-site or in the cloud']]) },
  { id: 'axis_transfer_verify_detail', section: 'vendors', type: 'textarea',
    label: 'Describe how payment or transfer instructions are checked before money is sent' },
  { id: 'axis_website_content', section: 'people', type: 'multi', label: 'What kind of content is on the business’s website?',
    choices: c([['own', 'Content the business made itself'], ['licensed', 'Content licensed from others'],
      ['streaming', 'Streaming video or music'], ['user', 'Content posted by others without a licence (message boards, reviews)'],
      ['none', 'No website']]) },
  { id: 'axis_eo_coverage', section: 'coverage', type: 'choice',
    label: 'Do you also want AXIS technology errors & omissions (Tech E&O) or miscellaneous professional liability (MPL) cover?',
    help: 'Tech E&O covers claims that the business’s technology products or services failed or caused a loss. MPL covers similar claims about other professional services.',
    choices: c([['tech', 'Tech E&O'], ['mpl', 'MPL'], ['both', 'Both'], ['neither', 'Neither']]) },
  { id: 'axis_tech_revenue_prev', section: 'basics', type: 'currency', label: 'Revenue from technology products and services, previous fiscal year', showIf: TECH },
  { id: 'axis_tech_revenue_curr', section: 'basics', type: 'currency', label: 'Revenue from technology products and services, current fiscal year', showIf: TECH },
  { id: 'axis_mpl_revenue_prev', section: 'basics', type: 'currency', label: 'Revenue from the professional services to be insured, previous fiscal year', showIf: MPL },
  { id: 'axis_mpl_revenue_curr', section: 'basics', type: 'currency', label: 'Revenue from the professional services to be insured, current fiscal year', showIf: MPL },
  { id: 'axis_top_clients', section: 'basics', type: 'textarea',
    label: 'Your three largest client engagements in the past 5 years: client, services and revenue for each', showIf: EO },
  { id: 'axis_tech_services_desc', section: 'basics', type: 'textarea', label: 'Describe the technology products and services to be insured', showIf: TECH },
  { id: 'axis_mpl_services_desc', section: 'basics', type: 'textarea', label: 'Describe the professional services to be insured', showIf: MPL },
  { id: 'axis_uses_subcontractors', section: 'vendors', ...yesno,
    label: 'Does the business use subcontractors, independent contractors or other outside vendors to deliver its services or products?', showIf: EO },
  { id: 'axis_outsourced_pct', section: 'vendors', type: 'percent', label: 'Share of services or products delivered through outsourcing (%)',
    showIf: { q: 'axis_uses_subcontractors', eq: 'yes' } },
  { id: 'axis_vendor_agreements', section: 'vendors', ...yesno, label: 'Are there standard written agreements with vendors for everything they provide?', showIf: EO },
  { id: 'axis_vendor_indemnify', section: 'vendors', ...yesno,
    label: 'Do those agreements require the vendor to defend and indemnify the business against harm the vendor causes?',
    help: 'To indemnify means to pay for someone else’s losses or legal costs.', showIf: { q: 'axis_vendor_agreements', eq: 'yes' } },
  { id: 'axis_vendor_additional_insured', section: 'vendors', ...yesno,
    label: 'Do they require the vendor to carry liability insurance that names the business as an additional insured?',
    help: 'An additional insured is someone else who is also protected by a policy.', showIf: { q: 'axis_vendor_agreements', eq: 'yes' } },
  { id: 'axis_client_agreement_pct', section: 'vendors', type: 'percent',
    label: 'Share of services or products provided under a written agreement with the client (%)', showIf: EO },
  { id: 'axis_disclaim_consequential', section: 'vendors', ...yesno,
    label: 'Do your client agreements exclude liability for consequential or indirect damages?',
    help: 'Consequential or indirect damages are knock-on losses, such as a client’s lost profits, rather than the direct cost of the problem.', showIf: EO },
  { id: 'axis_disclaim_warranties', section: 'vendors', ...yesno, label: 'Do your client agreements disclaim warranties?',
    help: 'A warranty disclaimer limits the promises made about how the product or service will perform.', showIf: EO },
  { id: 'axis_nonstandard_attorney_review', section: 'vendors', ...yesno,
    label: 'Are non-standard agreements, or changes to your standard agreements (with vendors or clients), reviewed by a lawyer?', showIf: EO },
  { id: 'axis_uses_third_party_code', section: 'devices', ...yesno,
    label: 'Do your technology products or services use third-party or open-source software code?', showIf: TECH },
  { id: 'axis_code_legal_review', section: 'devices', ...yesno,
    label: 'Is all third-party and open-source code legally reviewed and cleared before use?',
    help: 'For example checking the licence terms allow the way you use the code.', showIf: { q: 'axis_uses_third_party_code', eq: 'yes' } },
  { id: 'axis_code_review_desc', section: 'devices', type: 'textarea', label: 'Describe that legal review and clearance process',
    showIf: { q: 'axis_code_legal_review', eq: 'yes' } },
  { id: 'axis_fraud_attack_3y', section: 'history', ...yesno,
    label: 'In the past 3 years, has the business had a fraudulent payment or transfer instruction, a social-engineering or business email compromise attempt, or a phishing attack?',
    help: 'Business email compromise means someone takes over or imitates a company email account to trick people, often into paying money.' },
  { id: 'axis_reported_other_insurer', section: 'history', ...yesno,
    label: 'Have any of those incidents, claims or circumstances been reported to another insurer?' },
]
const ex = (id: string): string => {
  if (!AXIS_EXTRAS.some(q => q.id === id)) throw new Error(`unknown axis extra ${id}`)
  return id
}

// ------------------------------------------------------------------ Fill helpers
const one = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? '').trim())
const many = (v: AnswerValue | undefined): string[] => (Array.isArray(v) ? v : v ? [String(v)] : [])
const num = (v: AnswerValue | undefined): number | null => {
  const t = one(v).replace(/[$,%\s]/g, '')
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null
}
type Tri = (get: (id: string) => AnswerValue | undefined) => 'yes' | 'no' | null
const ans = (q: string): Tri => get => { const v = one(get(q)); return v === 'yes' || v === 'no' ? v : null }

/** Two-button radio named `f` whose states are `<prefix>Yes<suffix>_On` / `<prefix>No<suffix>_On`. */
const radio = (f: string, qs: string[], t: Tri, yesState: string, noState: string): Fill => ({
  kind: 'compute', f, qs, out: 'state',
  fn: get => { const v = t(get); return v == null ? null : v === 'yes' ? yesState : noState },
})
const named = (f: string, qs: string[], t: Tri): Fill => radio(f, qs, t, `${f}_Yes_On`, `${f}_No_On`)
const numbered = (f: string, n: string, qs: string[], t: Tri): Fill => radio(f, qs, t, `_Yes${n}_On`, `_No${n}_On`)
const on = (f: string, q: string, when: Parameters<typeof check>[2]): Fill => check(f, q, when, 'On')

const EDR_LABELS: Record<string, string> = Object.fromEntries(
  (QUESTIONS.find(q => q.id === 'edr_vendor')?.choices ?? []).map(x => [x.v, x.label]))

const Q20 = '20 In the event of a network interruption is the A'
const Q22 = '22 Does the Applicant employ a protocol to confirm'

export const axis_sb_1012985: FormMap = {
  id: 'axis_sb_1012985',
  carrier: 'AXIS',
  title: 'AXIS Cyber Technology & MPL Application for Small Business',
  formNumber: 'AXIS 1012985',
  edition: '0623 (printed 06/23)',
  kind: 'new_business',
  sourceUrl: 'https://www.axiscapital.com/docs/default-source/resources/axis-1012985-0623-axis-cyber-technology-mpl-application-for-small-business-7-20-23102cf8d16c28485aab411be518212fa0.pdf',
  recognize: {
    sha256: ['70a593d5c4bbbb901f43e302b2e6872ff95e811bd57c72a6249089b84a8e3604'],
    fieldSignature: ['Risk Manager Contact', 'Annual total gross revenue previous FYF', 'M SS P Security',
      '5 Does Applicant storeprocess Corporate Informatio', 'ManagedExtended Detection and response MDR or XDR',
      'Only after remote connectionNPN', 'Unlicensed thirdparty content message boards revie',
      '28a Do the standard agreements require vendor to d'],
  },
  fillable: true,
  totalFields: 141,
  coverageNote: 'The signature date and the producer section are left blank, and so are the "largest client engagements" table and a few "Other" boxes we have no answer for. Tech E&O and MPL questions only apply if you ask for that cover. Some boxes are only filled when your answers settle them; the rest are listed on the answer sheet.',
  extraQuestions: [...AXIS_EXTRAS, bzl_media_attorney_review, tmhcc_email_auth, tmhcc_mfa_cloud_services, tmhcc_security_comments,
    tmhcc_backup_malware_check],
  fills: [
    // A. Applicant information
    text('Organization Name', 'applicant_name'),
    join('Websites', ['website_domains', 'website_domains_additional']),
    fullAddress('Mailing Address'),
    text('Risk Manager Contact', 'contact_name'),
    text('Please describe the Applicants business activities', 'business_description'),
    text('Annual total gross revenue previous FYF', 'revenue_last_fy', 'currency'),
    text('Annual total gross revenue projected current FY', 'revenue_current_fy', 'currency'),
    text('Textfield-1', ex('axis_operating_cost'), 'currency'),
    text('Text1', ex('axis_it_budget'), 'currency'),
    text('Text2', ex('axis_security_budget'), 'currency'),
    text('Employees', 'employee_count', 'number'),
    { kind: 'compute', f: 'US', qs: ['pct_revenue_foreign'], out: 'text',
      fn: get => { const p = num(get('pct_revenue_foreign')); return p == null || p < 0 || p > 100 ? null : String(100 - p) } },
    text('NonUS', 'pct_revenue_foreign', 'percent'),
    // B. Environment
    on('OnPremises', ex('axis_environment'), { has: 'onprem' }),
    on('Cloud services', 'axis_environment', { has: 'cloud' }),
    on('Data Center', 'axis_environment', { has: 'datacenter' }),
    on('Email please identify', ex('axis_cloud_functions'), { has: 'email' }),
    on('Storage please identify', 'axis_cloud_functions', { has: 'storage' }),
    on('Calendar', 'axis_cloud_functions', { has: 'calendar' }),
    on('Banking', 'axis_cloud_functions', { has: 'banking' }),
    on('CRMSales', 'axis_cloud_functions', { has: 'crm' }),
    on('Accounting', 'axis_cloud_functions', { has: 'accounting' }),
    on('Collaboration', 'axis_cloud_functions', { has: 'collaboration' }),
    on('HR', 'axis_cloud_functions', { has: 'hr' }),
    on('Other', 'axis_cloud_functions', { has: 'other' }),
    text('Text3', ex('axis_cloud_functions_detail')),
    on('MS P Tech', ex('axis_network_access'), { has: 'msp' }),
    on('M SS P Security', 'axis_network_access', { has: 'mssp' }),
    on('Consultants', 'axis_network_access', { has: 'consultants' }),
    on('Other-0', 'axis_network_access', { has: 'other' }),
    { kind: 'text', f: 'Text4', q: ex('axis_network_access_other'), when: { q: 'axis_network_access', has: 'other' } },
    // C. Data
    text('Textfield-2', 'pii_record_count', 'number'),
    numbered('RadioButton', '', [ex('axis_sells_personal_info')], ans('axis_sells_personal_info')),
    numbered('RadioButton-0', '-0', ['restricted_industry_activities'], get => {
      const v = many(get('restricted_industry_activities')); return v.length ? (v.includes('data_hosting') ? 'yes' : 'no') : null }),
    named('5 Does Applicant storeprocess Corporate Informatio', [ex('axis_corporate_confidential')], ans('axis_corporate_confidential')),
    // D. Regulatory compliance
    on('PCI', 'collects_card_data', 'yes'),
    on('H I PAA', 'hipaa_compliant', { in: ['yes', 'no'] }),
    on('PCI-0', 'pci_compliant', 'yes'),
    on('H I PAA-0', 'hipaa_compliant', 'yes'),
    { kind: 'text', f: 'Textfield-3', q: 'card_txn_volume', fmt: 'number', when: { q: 'collects_card_data', eq: 'yes' } },
    named('6b If PCI is a payment processor', ['collects_card_data', 'outsource_payment_processing'],
      get => (one(get('collects_card_data')) === 'yes' && one(get('outsource_payment_processing')) === 'yes' ? 'yes' : null)),
    // E. Controls
    on('A written information security policy If yes has i', 'written_security_policies', 'yes'),
    on('A written incident response plan IR If yes when wa', 'incident_response_plan', 'yes'),
    { kind: 'text', f: 'Text6', q: ex('axis_policy_updated_2y'), fmt: 'yesno', when: { q: 'written_security_policies', eq: 'yes' } },
    { kind: 'text', f: 'Text7', q: ex('axis_ir_last_tested'), when: { q: 'incident_response_plan', eq: 'yes' } },
    on('Next Gen Antivirus', 'corvus_endpoint_types', { has: 'ngav' }),
    on('Endpoint Detection  Response EDR', 'corvus_endpoint_types', { has: 'edr' }),
    on('ManagedExtended Detection and response MDR or XDR', 'corvus_endpoint_types', { in: ['mdr', 'xdr'] }),
    { kind: 'compute', f: 'Name', qs: ['edr_used', 'edr_vendor', 'edr_other'], out: 'text',
      fn: get => {
        if (one(get('edr_used')) !== 'yes') return null
        const picked = many(get('edr_vendor'))
        const labels = picked.filter(x => x !== 'other').map(x => EDR_LABELS[x] ?? x)
        if (picked.includes('other') && one(get('edr_other'))) labels.push(one(get('edr_other')))
        return labels.length ? labels.join(', ') : null
      } },
    { kind: 'compute', f: 'covered', qs: ['edr_used', 'edr_all_endpoints'], out: 'text',
      fn: get => (one(get('edr_used')) === 'yes' && one(get('edr_all_endpoints')) === 'yes' ? '100' : null) },
    numbered('RadioButton-1', '-1', ['hfd_rdp_protection'], get => {
      const v = one(get('hfd_rdp_protection')); return !v || v === 'see_comments' ? null : v === 'disabled' ? 'no' : 'yes' }),
    on('Internally only', ex('axis_rdp_reach'), 'internal'),
    on('Externally public', 'axis_rdp_reach', 'public'),
    on('Only after remote connectionNPN', 'axis_rdp_reach', 'vpn'),
    on('Separate accts', 'corvus_priv_controls', { has: 'separate_admin_accounts' }),
    on('Vault', 'corvus_priv_controls', { has: 'password_vault' }),
    on('PAM', 'atbay_pam', { in: ['credentials', 'credentials_and_monitoring'] }),
    { kind: 'compute', f: 'zero day', qs: ['patch_critical_timeframe'], out: 'state',
      fn: get => ({ automatic: '24', week: '1-7', longer: '14' } as Record<string, string>)[one(get('patch_critical_timeframe'))] ?? null },
    on('SPF', 'tmhcc_email_auth', { has: 'spf' }),
    on('DKIM', 'tmhcc_email_auth', { has: 'dkim' }),
    on('DMARC', 'tmhcc_email_auth', { has: 'dmarc' }),
    { kind: 'text', f: '3rd parry email service if any', q: 'tmhcc_email_filter_vendor', when: { q: 'tmhcc_email_filter_addon', eq: 'yes' } },
    { kind: 'compute', f: 'EOL', qs: ['eol_software'], out: 'state',
      fn: get => ({ yes: 'Yes', no: 'No' } as Record<string, string>)[one(get('eol_software'))] ?? null },
    on('Segmented', 'atbay_eol_mitigations', { has: 'segmented' }),
    on('Other-3', 'atbay_eol_mitigations', { in: ['extended_support', 'not_internet'] }),
    { kind: 'compute', f: 'Text9', qs: ['atbay_eol_mitigations'], out: 'text',
      fn: get => {
        const v = many(get('atbay_eol_mitigations'))
        const parts = [v.includes('extended_support') ? 'Extended support bought' : '', v.includes('not_internet') ? 'Not reachable from the internet' : '']
          .filter(Boolean)
        return parts.length ? parts.join('; ') : null
      } },
    { kind: 'state', f: 'phishing comp', q: 'phishing_training_frequency', rules: [
      [{ in: ['semiannually', 'quarterly', 'monthly'] }, '2x'], [{ in: ['annually', 'ad_hoc'] }, 'Yes'], [{ eq: 'never' }, 'no']] },
    check('CheckBox15', 'tmhcc_soc', 'yes'),
    check('CheckBox16', 'atbay_siem', { in: ['yes_90_100', 'yes_75_90', 'yes_under_75'] }),
    on('All AdminPrivileged access Onprem AND', 'mfa_privileged', 'yes'),
    on('All access to cloudbased solutions', 'tmhcc_mfa_cloud_services', 'yes'),
    on('Remote access into network', 'mfa_remote_access', 'yes'),
    on('Remote access by vendorscontractors', 'mfa_remote_access', 'yes'),
    on('Access to backups', 'corvus_backup_controls', { in: ['mfa_console', 'mfa_files'] }),
    on('Access to RDP or similar', 'hfd_rdp_protection', 'mfa'),
    on('Access to cloud email ieMS365', 'mfa_email', 'yes'),
    text('Textfield-5', 'tmhcc_security_comments'),
    // F. Back up & recovery
    { kind: 'state', f: 'backup freq', q: 'backup_frequency', rules: [
      [{ in: ['continuous', 'daily'] }, 'daily'], [{ eq: 'weekly' }, 'week'], [{ eq: 'monthly' }, 'month'], [{ eq: 'less' }, 'greater month']] },
    on('Encryption', 'backup_encrypted', 'yes'),
    on('Malware scanning', 'tmhcc_backup_malware_check', 'yes'),
    on('Separate accounts to access', 'corvus_backup_controls', { has: 'unique_credentials' }),
    on('On premises', ex('axis_backup_locations'), { has: 'onprem' }),
    on('Offline storage', 'axis_backup_locations', { has: 'offline' }),
    on('Offsite storagecloud', 'axis_backup_locations', { has: 'offsite' }),
    named(Q20, ['rto_hours'], get => (['0-12', '12-24', '24-72'].includes(one(get('rto_hours'))) ? 'yes' : null)),
    numbered('RadioButton-2', '-2', ['bcp_drp_tested'], ans('bcp_drp_tested')),
    // G. Crime
    named(Q22, ['fundstransfer_oob_verify', 'dual_approval_wire'], get => {
      const a = one(get('fundstransfer_oob_verify')), b = one(get('dual_approval_wire'))
      if (a === 'yes' || b === 'yes') return 'yes'
      return a === 'no' && b === 'no' ? 'no' : null
    }),
    text('Textfield-6', ex('axis_transfer_verify_detail')),
    // H. Media
    on('Content created by the Applicant', ex('axis_website_content'), { has: 'own' }),
    on('Licensed third party content', 'axis_website_content', { has: 'licensed' }),
    on('Streaming video or music content', 'axis_website_content', { has: 'streaming' }),
    on('No website', 'axis_website_content', { has: 'none' }),
    on('Unlicensed thirdparty content message boards revie', 'axis_website_content', { has: 'user' }),
    numbered('RadioButton-3', '-3', ['media_legal_review', 'bzl_media_attorney_review'], get => {
      const m = one(get('media_legal_review'))
      if (m === 'no') return 'no'
      return m === 'yes' ? ans('bzl_media_attorney_review')(get) : null
    }),
    // I. Tech E&O and MPL (questions only shown when that cover is wanted)
    text('Previous FY', ex('axis_tech_revenue_prev'), 'currency'),
    text('Current FY', ex('axis_tech_revenue_curr'), 'currency'),
    text('Previous FY-0', ex('axis_mpl_revenue_prev'), 'currency'),
    text('Current FY-0', ex('axis_mpl_revenue_curr'), 'currency'),
    text('Textfield-7', ex('axis_tech_services_desc')),
    text('Textfield-8', ex('axis_mpl_services_desc')),
    named('27 Does the Applicant use subcontractors independe', [ex('axis_uses_subcontractors')], ans('axis_uses_subcontractors')),
    text('Textfield-9', ex('axis_outsourced_pct'), 'percent%'),
    named('28 Does the Applicant have standard written agreem', [ex('axis_vendor_agreements')], ans('axis_vendor_agreements')),
    named('28a Do the standard agreements require vendor to d', [ex('axis_vendor_indemnify')], ans('axis_vendor_indemnify')),
    named('28b Do the standard agreements require vendor to p', [ex('axis_vendor_additional_insured')], ans('axis_vendor_additional_insured')),
    text('Textfield-10', ex('axis_client_agreement_pct'), 'percent%'),
    numbered('RadioButton-4', '-4', [ex('axis_disclaim_consequential')], ans('axis_disclaim_consequential')),
    radio('Disclaimer of warranties-0', [ex('axis_disclaim_warranties')], ans('axis_disclaim_warranties'),
      'Disclaimer of warranties_Yes_On', 'Disclaimer of warranties_No_On'),
    named('30 Are non standard agreements or deviations from', [ex('axis_nonstandard_attorney_review')], ans('axis_nonstandard_attorney_review')),
    named('31 Does the Applicant use third party or open sour', [ex('axis_uses_third_party_code')], ans('axis_uses_third_party_code')),
    numbered('RadioButton-5', '-5', [ex('axis_code_legal_review')], ans('axis_code_legal_review')),
    text('Textfield-11', ex('axis_code_review_desc')),
    // J. Claims and events (past 3 years)
    { kind: 'check', f: 'CheckBox27', q: ex('axis_fraud_attack_3y'), when: { eq: 'yes' } },
    { kind: 'check', f: 'No-0', q: 'axis_fraud_attack_3y', when: { eq: 'no' }, on: 'On' },
    named('Experienced any privacysecurity or crime incident',
      ['cyber_incident_3y', 'media_complaints_3y', 'chubb_prof_claims_3y', 'axis_fraud_attack_3y'], get => {
        const vs = ['cyber_incident_3y', 'media_complaints_3y', 'chubb_prof_claims_3y', 'axis_fraud_attack_3y'].map(q => one(get(q)))
        if (vs.includes('yes')) return 'yes'
        return vs.every(v => v === 'no') ? 'no' : null
      }),
    named('Received notice of any claim complaint or demand a', ['claims_3y', 'media_complaints_3y', 'chubb_prof_claims_3y'], get => {
      const a = one(get('claims_3y')), b = one(get('media_complaints_3y')), p = one(get('chubb_prof_claims_3y'))
      if (a === 'yes' || b === 'yes') return 'yes'
      return a === 'no' && b === 'no' && p === 'no' ? 'no' : null
    }),
    named('33 Does any director officer or employee of the Ap', ['known_circumstances'],
      get => (one(get('known_circumstances')) === 'yes' ? 'yes' : null)),
    numbered('RadioButton-6', '-6', [ex('axis_reported_other_insurer')], ans('axis_reported_other_insurer')),
    { kind: 'text', f: 'Additional Comments If Yes to the above please pro', q: 'cyber_incident_description', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    // Representations and signature: printed name and title only.
    text('Name-0', 'signer_name'),
    text('Title', 'signer_title'),
  ],
  sheet: [
    s('A', 'applicant_name'), s('A', 'website_domains'), s('A', 'website_domains_additional'),
    s('A', 'address_street'), s('A', 'address_city'), s('A', 'address_state'), s('A', 'address_zip'),
    s('A', 'contact_name', 'risk manager contact'), s('A', 'business_description'),
    s('A', 'revenue_last_fy'), s('A', 'revenue_current_fy', 'projected'),
    s('A', 'axis_operating_cost'), s('A', 'axis_it_budget'), s('A', 'axis_security_budget'),
    s('A', 'employee_count'), s('A', 'pct_revenue_foreign', 'form asks % US and % non-US'),
    s('1', 'axis_environment'), s('1a', 'axis_cloud_functions'), s('1a', 'axis_cloud_functions_detail'),
    s('1b', 'axis_network_access'), s('1b', 'axis_network_access_other'),
    s('2', 'pii_record_count', 'combined total of people whose personal information you hold'),
    s('3', 'axis_sells_personal_info'),
    s('4', 'restricted_industry_activities', 'form asks whether you store or process personal information for others'),
    s('5', 'axis_corporate_confidential'),
    s('6', 'collects_card_data', 'PCI applies when you take cards'), s('6', 'pci_compliant'), s('6', 'hipaa_compliant'),
    s('6a', 'card_txn_volume'), s('6b', 'outsource_payment_processing'),
    s('7', 'written_security_policies'), s('7', 'axis_policy_updated_2y'),
    s('7', 'incident_response_plan'), s('7', 'axis_ir_last_tested'),
    s('8', 'corvus_endpoint_types'), s('8a', 'edr_vendor'), s('8a', 'edr_all_endpoints', 'form asks the % of endpoints covered'),
    s('9', 'hfd_rdp_protection', 'form asks whether RDP or similar is enabled'), s('9a', 'axis_rdp_reach'),
    s('10', 'corvus_priv_controls'), s('10', 'atbay_pam'),
    s('11', 'patch_critical_timeframe', 'form asks about zero-day and critical vulnerabilities'),
    s('12', 'tmhcc_email_auth'), s('12', 'tmhcc_email_filter_vendor', 'third-party email service'),
    s('13', 'eol_software'), s('13a', 'atbay_eol_mitigations', 'form also offers "decommission plans in place"'),
    s('14', 'phishing_training_frequency', 'form asks about phishing simulations'),
    s('15', 'tmhcc_soc'), s('15', 'atbay_siem'),
    s('16', 'mfa_privileged', 'form: all admin access, on-premises and remote'), s('16', 'tmhcc_mfa_cloud_services'),
    s('16', 'mfa_remote_access'), s('16', 'corvus_backup_controls', 'MFA on backups'),
    s('16', 'hfd_rdp_protection', 'MFA on RDP'), s('16', 'mfa_email'),
    s('Comments', 'tmhcc_security_comments'),
    s('17', 'backup_frequency'), s('18', 'backup_encrypted'), s('18', 'tmhcc_backup_malware_check'),
    s('18', 'corvus_backup_controls', 'separate accounts for backups'), s('19', 'axis_backup_locations'),
    s('20', 'rto_hours', 'form asks whether recovery takes 10 days or less'),
    s('21', 'bcp_drp_tested'),
    s('22', 'fundstransfer_oob_verify'), s('22', 'dual_approval_wire', 'form also accepts a second approval'),
    s('22a', 'axis_transfer_verify_detail'),
    s('23', 'axis_website_content'),
    s('23a', 'media_legal_review'), s('23a', 'bzl_media_attorney_review'),
    s('I', 'axis_eo_coverage', 'section I only applies to Tech E&O / MPL'),
    s('24', 'axis_tech_revenue_prev'), s('24', 'axis_tech_revenue_curr'),
    s('24a', 'axis_mpl_revenue_prev'), s('24a', 'axis_mpl_revenue_curr'),
    s('25', 'axis_top_clients', 'write into the table'),
    s('26', 'axis_tech_services_desc'), s('26a', 'axis_mpl_services_desc'),
    s('27', 'axis_uses_subcontractors'), s('27a', 'axis_outsourced_pct'),
    s('28', 'axis_vendor_agreements'), s('28a', 'axis_vendor_indemnify'), s('28b', 'axis_vendor_additional_insured'),
    s('29', 'axis_client_agreement_pct'), s('29a', 'axis_disclaim_consequential'), s('29a', 'axis_disclaim_warranties'),
    s('30', 'axis_nonstandard_attorney_review'),
    s('31', 'axis_uses_third_party_code'), s('31a', 'axis_code_legal_review'), s('31b', 'axis_code_review_desc'),
    s('32', 'axis_fraud_attack_3y'),
    s('32', 'cyber_incident_3y'), s('32', 'media_complaints_3y'), s('32', 'chubb_prof_claims_3y'),
    s('32', 'claims_3y', 'claim, complaint or demand'),
    s('33', 'known_circumstances', 'form also covers tech and professional liability'),
    s('34', 'axis_reported_other_insurer'),
    s('Comments', 'cyber_incident_description'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}
