// Tokio Marine HCC - NetGuard Plus & MEDEFENSE Plus Insurance Application
// Form CBO-NBA, edition 4.2026. Field listing: research/pdf-fields/tmhcc-CBONBA-42026-netguard-plus-medefense-plus.json
// Questions are on pp 1-4, signature on p 5. MEDEFENSE Plus is regulatory cover for medical billing;
// its two sections (7 billing and compliance, 13 regulatory loss history) are only asked, and only
// filled, when the visitor says they want that cover (tmhcc_medefense_wanted).
//
// Fills 149 of 162 fields. Left blank on purpose: the signature and its date; the 12 "top three
// critical vendors" table (nine cells: name, services, website for each; listed on the answer sheet
// instead); and two small text fields ('a Current Full Financial Year', 'Text9') that sit on top of
// the printed revenue labels, left of the "$" where the amounts go ('fill_4', 'fill_5').
//
// Field names are mostly generic. Placed by widget position against the printed questions:
//   p1: '1 GENERAL INFORMATION' applicant name, Text1 business address, Text2 phone, Text3 description
//       of operations, Text4 employees. 'dropdown1.0'..'1.4' record counts (basic, PII, PHI, payment
//       card, total). 'undefined_4' projected billings; 'If Yes when was it implemented' 7b.
//   p2: Text14 7g billing-compliance person; 'Check Box17.0'..'.5' tracking tools (Flash cookies,
//       TikTok, Google Analytics, Meta Pixel, Microsoft Clarity, Other) with 'undefined_12' = Other.
//   p3: 'dropdown6' backup frequency, 'dropdown7' restore time; 'Check Box28.0'..'.2' immutable /
//       separate / MFA on backups.
//   p4: Text39 name, Text40 phone, Text41 title, Text42 email of the network-security person;
//       'Check Box45' outsourced with Text43 provider name, 'Check Box46' in-house; Text44 main
//       contact if not this person; Text47 additional comments.
// Yes/No pairs are separate checkboxes (on-state 'Yes'): 'Check BoxN.k.0' = Yes and '.1' = No; the
// single-numbered pairs (5/6, 7/8, 15/16, 20/21, 24/25, 26/27, 32/33, 1/2, 35/36, 37/38) put Yes first.
// Page 4 pairs: 1/2 = 13b; 3.0-3.2 = 14a(1)-(3); 4.0-4.2 = 14a(4)-(6); 9.0-9.2 = 14a(7)-(9);
// 14.0/14.1 = 14b; 35/36 = 14c; 37/38 = 15c.
//
// Judgement calls:
//   - Record-count dropdowns are filled from numbers: total from pii_record_count, the four kinds
//     from tmhcc_records_* extras, each put in the form's range.
//   - 8b third-party materials and rights come from corvus_media_rights: "not applicable" (we do not
//     publish others' material) = No to 8b; yes/no = Yes to 8b and that answer for the rights question.
//   - Remote access (9a) is worked out from remote_access_methods; 9a(1)-(2) only when there is some.
//   - 9b uses edr_used both ways (the form also asks that the EDR contains threats automatically).
//   - 9c(2) remote privileged access uses mfa_privileged; 9c(1) local: mfa_privileged "no" = no,
//     otherwise tmhcc_mfa_privileged_local.
//   - 11b(1) needs all three wire controls: yes when the request form, written approval and
//     dual approval are all yes; no when the request form or written approval is no.
//   - 14a(1) yes when claims_3y or media_complaints_3y is yes; 14a(7) (outage over 4 hours) yes when
//     network_outage_6h is yes, no when tmhcc_network_outage_3y (any outage) is no.
//   - Restore time: "More than 3 days" fits two options and "less often than monthly" backups have
//     no option; both leave the dropdown for the visitor.
//
// One-directional mappings: 6b(attorney) <- biometric_legal_review "no" only; 11b(2)/(3) call-back
// <- fundstransfer_oob_verify / vendor_bank_change_verify "no" only; 14a(5),(6),(8) breach notice /
// extortion / attack or failure losses <- cyber_incident_3y "no" only.
import type { Cond, Fill, FormMap, Question } from '../types'
import { check, fullAddress, join, s, text } from './helpers'
import {
  T, ans, anyYes, edrDropdown, gate, gateTri, noElseExtra, noIfAllNo, one, onlyNo, pair, remoteAccess,
  tmhcc_email_web_or_personal_device, tmhcc_fraud_loss_3y, tmhcc_mfa_provider, tmhcc_mfa_provider_other,
  tmhcc_netsec_managed, tmhcc_network_outage_3y, tmhcc_privacy_regulator_3y, tmhcc_provider_outage_3y,
  tmhcc_provider_outage_3y_bi, tmhcc_security_comments, tmhcc_security_contact_title,
} from './tmhcc_shared'
import type { Tri } from './tmhcc_shared'

// ------------------------------------------------------------------ CBO-only questions
const yesno = { type: 'yesno' as const }
const MED = { q: 'tmhcc_medefense_wanted', eq: 'yes' } as const
const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))

const records = (id: string, label: string): Question => ({
  id, section: 'data', type: 'number', label, showIf: { q: 'tmhcc_holds_private_info', eq: 'yes' },
})

const CBO_EXTRAS: Question[] = [
  { id: 'tmhcc_answers_cover_all_entities', section: 'basics', ...yesno,
    label: 'Do your answers on this application cover every business you want insured, including subsidiaries (their revenue, records, security, vendors and past incidents)?',
    help: 'Some applications ask you to confirm that one set of answers describes all the businesses to be covered together.' },
  records('tmhcc_records_basic', 'About how many people’s basic contact details (name, email, address) does the business hold?'),
  records('tmhcc_records_pii', 'About how many people’s identifying information (such as Social Security, driver’s licence or account numbers) does it hold?'),
  records('tmhcc_records_phi', 'About how many people’s health information does it hold?'),
  records('tmhcc_records_card', 'About how many people’s payment card details does it hold?'),
  { id: 'tmhcc_medefense_wanted', section: 'coverage', ...yesno,
    label: 'Do you also want Tokio Marine HCC’s MEDEFENSE Plus cover for medical billing investigations?',
    help: 'MEDEFENSE Plus is regulatory cover for healthcare providers: it helps with the cost of billing audits and investigations by government or private payers. It only applies to businesses that bill for medical services.' },
  { id: 'tmhcc_med_billings', section: 'basics', type: 'currency', label: 'Projected yearly medical billings', showIf: MED },
  { id: 'tmhcc_med_billing_program', section: 'people', ...yesno, label: 'Is there a billing compliance program?',
    help: 'A set of written procedures and checks to make sure claims sent to payers are coded and billed correctly.', showIf: MED },
  { id: 'tmhcc_med_billing_program_since', section: 'people', type: 'year', label: 'Year the billing compliance program started',
    showIf: { q: 'tmhcc_med_billing_program', eq: 'yes' } },
  { id: 'tmhcc_med_billing_outsourced', section: 'vendors', ...yesno, label: 'Is billing handled by an outside billing company?',
    showIf: { q: 'tmhcc_med_billing_program', eq: 'no' } },
  { id: 'tmhcc_med_credentialed_staff', section: 'people', ...yesno, label: 'Is billing done by staff with a billing or coding credential?',
    help: 'For example a certified professional coder (CPC) or certified billing specialist.', showIf: MED },
  { id: 'tmhcc_med_bill_own_npi', section: 'people', ...yesno,
    label: 'Is every service billed under the National Provider Identifier (NPI) of the person who actually performed it?',
    help: 'The NPI is the 10-digit number that identifies each healthcare provider in US billing.', showIf: MED },
  { id: 'tmhcc_med_physician_present', section: 'people', ...yesno,
    label: 'When a mid-level provider’s services are billed under a physician’s NPI, is that physician present while the service is given?',
    help: 'Mid-level providers include nurse practitioners and physician assistants.',
    showIf: { q: 'tmhcc_med_bill_own_npi', eq: 'no' } },
  { id: 'tmhcc_med_cpt_current', section: 'people', ...yesno, label: 'Do you use the current edition of the CPT coding manual?',
    help: 'CPT is the code set used to describe medical procedures on bills; it is updated every year.', showIf: MED },
  { id: 'tmhcc_med_billing_software', section: 'people', ...yesno, label: 'Is software used to check billing compliance?', showIf: MED },
  { id: 'tmhcc_med_compliance_person', section: 'people', type: 'textarea',
    label: 'Who is responsible for billing compliance? Name, title, qualifications, date they took on the role, and how often they review billing',
    showIf: MED },
  { id: 'tmhcc_med_refunds_3y', section: 'history', ...yesno,
    label: 'In the past 3 years, has the business (or anyone it bills for) had to refund money to a government or private payer?', showIf: MED },
  { id: 'tmhcc_med_refunds_2pct', section: 'history', ...yesno, label: 'Were those refunds 2% or more of yearly gross billings?',
    showIf: { q: 'tmhcc_med_refunds_3y', eq: 'yes' } },
  { id: 'tmhcc_med_refunds_audit', section: 'history', ...yesno,
    label: 'Were the refunds the result of an audit, an allegation of improper billing, or a voluntary self-disclosure?',
    showIf: { q: 'tmhcc_med_refunds_3y', eq: 'yes' } },
  { id: 'tmhcc_med_refunds_routine', section: 'history', ...yesno, label: 'Were the refunds routine?',
    help: 'For example ordinary overpayment corrections that come up in normal billing.',
    showIf: { q: 'tmhcc_med_refunds_audit', eq: 'no' } },
  { id: 'tmhcc_med_prepayment_review', section: 'history', ...yesno,
    label: 'Has the business ever been put on prepayment review by a government agency or private payer?',
    help: 'Prepayment review means the payer checks each claim before paying it.', showIf: MED },
  { id: 'tmhcc_med_audited', section: 'history', ...yesno,
    label: 'Has the business ever been audited, investigated, sanctioned, sued or dropped by a government agency, private payer or state medical board over billing, Medicare/Medicaid use or reimbursement?',
    showIf: MED },
  { id: 'tmhcc_med_hipaa_stark', section: 'history', ...yesno,
    label: 'Has the business ever been investigated for HIPAA, EMTALA, or Stark / anti-kickback violations?',
    help: 'EMTALA covers emergency treatment duties; the Stark law and anti-kickback rules cover referrals and payments between providers.',
    showIf: MED },
  { id: 'tmhcc_med_known_circumstances', section: 'history', ...yesno,
    label: 'Is anyone aware of facts or events that could lead to a medical regulatory action, investigation or demand for repayment?',
    showIf: MED },
  { id: 'tmhcc_web_tracking', section: 'data', ...yesno,
    label: 'Does (or did) your website use any tool that tracks or records visitors’ activity?',
    help: 'For example Google Analytics, Meta Pixel, TikTok pixel, Microsoft Clarity or Flash cookies.' },
  { id: 'tmhcc_web_tracking_tools', section: 'data', type: 'multi', label: 'Which tracking tools are used, or will be?',
    showIf: { q: 'tmhcc_web_tracking', eq: 'yes' },
    choices: c([['flash_cookies', 'Flash cookies'], ['tiktok', 'TikTok pixel (web beacon)'], ['google_analytics', 'Google Analytics'],
      ['meta_pixel', 'Meta Pixel'], ['ms_clarity', 'Microsoft Clarity'], ['other', 'Other']]) },
  { id: 'tmhcc_web_tracking_other', section: 'data', type: 'text', label: 'Other tracking tools',
    showIf: { q: 'tmhcc_web_tracking_tools', has: 'other' } },
  { id: 'tmhcc_ssl_vpn', section: 'access', ...yesno, label: 'Do people connect remotely through an SSL VPN (a VPN signed into through a web page)?',
    help: 'An SSL VPN (or web VPN) is reached through a login page in a browser rather than a separate VPN app.' },
  { id: 'tmhcc_ssl_vpn_domains', section: 'access', ...yesno,
    label: 'Are all of those SSL VPN login pages on your own website domains (the ones you listed)?',
    showIf: { q: 'tmhcc_ssl_vpn', eq: 'yes' } },
  { id: 'tmhcc_mfa_privileged_local', section: 'access', ...yesno,
    label: 'Is MFA also required when administrators sign in locally (sitting at the computer or server)?',
    showIf: { q: 'mfa_privileged', eq: 'yes' } },
  { id: 'tmhcc_account_lockout', section: 'access', ...yesno,
    label: 'Are accounts locked after a set number of failed sign-in attempts, for every user and admin on email, firewall, VPN and other remote-access apps?' },
  { id: 'tmhcc_lockout_threshold', section: 'access', type: 'text', label: 'Lockout setting (number of failed attempts)',
    placeholder: 'e.g. 5 attempts', showIf: { q: 'tmhcc_account_lockout', eq: 'yes' } },
  { id: 'tmhcc_all_staff_phishing_sim', section: 'people', ...yesno,
    label: 'Must every employee complete social-engineering training that includes simulated phishing emails?',
    help: 'A phishing simulation sends harmless fake phishing emails to staff to see who clicks, as part of training.' },
  { id: 'tmhcc_indemnity_demands_3y', section: 'history', ...yesno,
    label: 'In the past 3 years, has anyone asked the business to defend or compensate them (indemnify them) over a privacy or security matter?' },
  { id: 'tmhcc_restitution_demands_3y', section: 'history', ...yesno,
    label: 'In the past 3 years, has anyone demanded money back, a return of fees, or ended a contract with the business over a privacy or security matter?' },
  { id: 'tmhcc_netsec_provider', section: 'vendors', type: 'text', label: 'Name of the outside network security provider',
    showIf: { q: 'tmhcc_netsec_managed', eq: 'outsourced' } },
  { id: 'tmhcc_netsec_main_contact', section: 'vendors', ...yesno,
    label: 'Is your IT security contact (named above) the main contact for that provider?',
    showIf: { q: 'tmhcc_netsec_managed', eq: 'outsourced' } },
  { id: 'tmhcc_netsec_contact_other', section: 'vendors', type: 'text', label: 'Name and email of the main contact for that provider',
    showIf: { q: 'tmhcc_netsec_main_contact', eq: 'no' } },
]
const ex = (id: string): string => {
  if (!CBO_EXTRAS.some(q => q.id === id)) throw new Error(`unknown cbo extra ${id}`)
  return id
}

// ------------------------------------------------------------------ Fill helpers
const RANGES: Array<[Cond, string]> = [
  [{ range: [0, 0] }, '0'], [{ range: [1, 249999] }, '1 - 249,999'], [{ range: [250000, 499999] }, '250,000 - 499,999'],
  [{ range: [500000, 999999] }, '500,000 - 999,999'], [{ range: [1000000, 1999999] }, '1,000,000 - 1,999,999'],
  [{ range: [2000000, 4999999] }, '2,000,000 - 4,999,999'], [{ range: [5000000, null] }, '5M+'],
]
const range = (f: string, q: string): Fill => ({ kind: 'select', f, q, rules: RANGES })

/** Yes/No checkbox pair numbered 'Check BoxN.k.0' / '.1'. */
const yn2 = (base: string, qs: string[], t: Tri): Fill[] => pair(`${base}.0`, `${base}.1`, qs, t)
/** Same, from one plain yes/no question. */
const yn2q = (base: string, q: string): Fill[] => yn2(base, [q], ans(q))
/** Pair for a MEDEFENSE question (only when that cover is wanted). */
const med = (fYes: string, fNo: string, q: string, gq?: string, gv?: string): Fill[] => {
  const inner = gq ? gate(gq, gv!, ans(q)) : ans(q)
  return pair(fYes, fNo, ['tmhcc_medefense_wanted', q, ...(gq ? [gq] : [])], gate('tmhcc_medefense_wanted', 'yes', inner))
}
const wired = (t: Tri): Tri => gate('tmhcc_wire_transfers', 'yes', t)

const EDR_OPTS_2026: Record<string, string> = {
  microsoft_defender: 'Microsoft Defender Business', crowdstrike: 'CrowdStrike Defense Platform', sentinelone: 'SentinelOne',
  sophos: 'Sophos Intercept X', carbon_black: 'Carbon Black', bitdefender: 'BitDefender', symantec: 'Symantec Endpoint Security EDR',
  trellix: 'McAfee MVision EDR', cisco: 'Cisco AMP', fortinet: 'Fortinet FortiEDR',
  malwarebytes: 'Malwarebytes Endpoint Protection and Response',
}

export const tmhcc_cbonba_2026: FormMap = {
  id: 'tmhcc_cbonba_2026',
  carrier: 'Tokio Marine HCC',
  title: 'NetGuard Plus & MEDEFENSE Plus Insurance Application',
  formNumber: 'CBO-NBA',
  edition: '4.2026',
  kind: 'new_business',
  sourceUrl: 'https://www.tmhcc.com/en-us/-/media/project/tokio-marine/tmhcc-us/documents/cbonba-42026.pdf',
  recognize: {
    sha256: ['e9e556439013b280d5416fb9bafadc0672ba477c91d8f924c5c7efe8c0309586'],
    fieldSignature: ['1 GENERAL INFORMATION', '2 ADDITIONAL ENTITIES', '3 WEBSITES  DOMAINS', 'If Yes when was it implemented',
      'If Yes provide the lockout threshold setting', 'WebsitesDomainsRow1', 'Print or Type Applicants Name', 'Check Box31.3.1'],
  },
  fillable: true,
  totalFields: 162,
  coverageNote: 'Signature and date are left for you, and so is the "top three critical vendors" table. MEDEFENSE Plus (medical billing) sections are only filled if you ask for that cover. Some yes/no boxes are only filled when your answers settle them; the rest are listed on the answer sheet.',
  extraQuestions: [
    T.holds_private_info, T.wire_transfers, T.wire_request_form, T.wire_written_authorization,
    tmhcc_security_contact_title, tmhcc_netsec_managed, tmhcc_email_web_or_personal_device, tmhcc_mfa_provider,
    tmhcc_mfa_provider_other, tmhcc_security_comments, tmhcc_privacy_regulator_3y, tmhcc_network_outage_3y,
    tmhcc_fraud_loss_3y, tmhcc_provider_outage_3y, tmhcc_provider_outage_3y_bi,
    ...CBO_EXTRAS,
  ],
  fills: [
    // 1-3. General information, additional entities, websites
    text('1 GENERAL INFORMATION', 'applicant_name'),
    fullAddress('Text1'),
    text('Text2', 'phone'),
    text('Text3', 'business_description'),
    text('Text4', 'employee_count', 'number'),
    text('2 ADDITIONAL ENTITIES', 'subsidiaries_list'),
    join('3 WEBSITES  DOMAINS', ['website_domains', 'website_domains_additional']),
    // 4. Confirmation of entities
    ...pair('Check Box5', 'Check Box6', [ex('tmhcc_answers_cover_all_entities')], ans('tmhcc_answers_cover_all_entities')),
    // 5. Revenues
    text('fill_4', 'revenue_current_fy', 'currency'),
    text('fill_5', 'revenue_last_fy', 'currency'),
    // 6. Records
    ...pair('Check Box7', 'Check Box8', ['tmhcc_holds_private_info'], ans('tmhcc_holds_private_info')),
    range('dropdown1.0', ex('tmhcc_records_basic')),
    range('dropdown1.1', ex('tmhcc_records_pii')),
    range('dropdown1.2', ex('tmhcc_records_phi')),
    range('dropdown1.3', ex('tmhcc_records_card')),
    range('dropdown1.4', 'pii_record_count'),
    ...yn2q('Check Box10.0', 'biometric_data'),
    ...yn2('Check Box10.1', ['biometric_legal_review'], onlyNo(ans('biometric_legal_review'))),
    // 7. Billing and compliance (MEDEFENSE Plus only)
    { kind: 'text', f: 'undefined_4', q: ex('tmhcc_med_billings'), fmt: 'currency', when: MED },
    ...med('Check Box11.0.0', 'Check Box11.0.1', ex('tmhcc_med_billing_program')),
    { kind: 'text', f: 'If Yes when was it implemented', q: ex('tmhcc_med_billing_program_since'), fmt: 'year', when: { q: 'tmhcc_med_billing_program', eq: 'yes' } },
    ...med('Check Box11.1.0', 'Check Box11.1.1', ex('tmhcc_med_billing_outsourced'), 'tmhcc_med_billing_program', 'no'),
    ...med('Check Box12.0.0', 'Check Box12.0.1', ex('tmhcc_med_credentialed_staff')),
    ...med('Check Box12.1.0', 'Check Box12.1.1', ex('tmhcc_med_bill_own_npi')),
    ...med('Check Box13.0.0', 'Check Box13.0.1', ex('tmhcc_med_physician_present'), 'tmhcc_med_bill_own_npi', 'no'),
    ...med('Check Box13.1.0', 'Check Box13.1.1', ex('tmhcc_med_cpt_current')),
    ...med('Check Box13.2.0', 'Check Box13.2.1', ex('tmhcc_med_billing_software')),
    { kind: 'text', f: 'Text14', q: ex('tmhcc_med_compliance_person'), when: MED },
    // 8. Digital marketing and content
    ...pair('Check Box15', 'Check Box16', [ex('tmhcc_web_tracking')], ans('tmhcc_web_tracking')),
    check('Check Box17.0', ex('tmhcc_web_tracking_tools'), { has: 'flash_cookies' }),
    check('Check Box17.1', 'tmhcc_web_tracking_tools', { has: 'tiktok' }),
    check('Check Box17.2', 'tmhcc_web_tracking_tools', { has: 'google_analytics' }),
    check('Check Box17.3', 'tmhcc_web_tracking_tools', { has: 'meta_pixel' }),
    check('Check Box17.4', 'tmhcc_web_tracking_tools', { has: 'ms_clarity' }),
    check('Check Box17.5', 'tmhcc_web_tracking_tools', { has: 'other' }),
    { kind: 'text', f: 'undefined_12', q: ex('tmhcc_web_tracking_other'), when: { q: 'tmhcc_web_tracking_tools', has: 'other' } },
    ...yn2('Check Box18.0', ['corvus_media_rights'], get => {
      const v = one(get('corvus_media_rights'))
      return v === 'yes' || v === 'no' ? 'yes' : v === 'na' ? 'no' : null
    }),
    ...yn2q('Check Box18.1', 'corvus_media_rights'),
    // 9. Internal security controls
    ...yn2('Check Box19.0', ['remote_access_methods'], remoteAccess),
    ...yn2('Check Box19.1', ['remote_access_methods', ex('tmhcc_ssl_vpn')], gateTri(remoteAccess, ans('tmhcc_ssl_vpn'))),
    ...yn2('Check Box19.2', ['remote_access_methods', 'tmhcc_ssl_vpn', ex('tmhcc_ssl_vpn_domains')],
      gateTri(remoteAccess, gate('tmhcc_ssl_vpn', 'yes', ans('tmhcc_ssl_vpn_domains')))),
    ...pair('Check Box20', 'Check Box21', ['remote_access_methods', 'mfa_remote_access'], gateTri(remoteAccess, ans('mfa_remote_access'))),
    { kind: 'select', f: 'MFA provider', q: 'tmhcc_mfa_provider', map: {
      auth0: 'AuthO', duo: 'Duo', google_authenticator: 'Google Authenticator', lastpass: 'LastPass',
      microsoft_authenticator: 'Microsoft Authenticator', okta: 'Okta', onelogin: 'OneLogin', other: 'Other' } },
    { kind: 'text', f: 'If Other provide the name of your MFA provider', q: 'tmhcc_mfa_provider_other', when: { q: 'tmhcc_mfa_provider', eq: 'other' } },
    ...yn2q('Check Box22.0', 'edr_used'),
    ...edrDropdown('EDR provider', 'If Other provide the name of your EDR provider', EDR_OPTS_2026),
    ...yn2('Check Box22.1', ['edr_used', 'edr_all_endpoints'], gate('edr_used', 'yes', ans('edr_all_endpoints'))),
    ...yn2('Check Box23.0', ['mfa_privileged', ex('tmhcc_mfa_privileged_local')], noElseExtra('mfa_privileged', 'tmhcc_mfa_privileged_local')),
    ...yn2q('Check Box23.1', 'mfa_privileged'),
    ...yn2q('Check Box23.2', 'tmhcc_email_web_or_personal_device'),
    ...yn2('Check Box23.3', ['tmhcc_email_web_or_personal_device', 'mfa_email'], gate('tmhcc_email_web_or_personal_device', 'yes', ans('mfa_email'))),
    ...pair('Check Box24', 'Check Box25', [ex('tmhcc_account_lockout')], ans('tmhcc_account_lockout')),
    text('If Yes provide the lockout threshold setting', ex('tmhcc_lockout_threshold')),
    // 10. Backup and recovery
    ...pair('Check Box26', 'Check Box27', ['backups_exist'], ans('backups_exist')),
    check('Check Box28.0', 'backup_immutable', 'yes'),
    check('Check Box28.1', 'backup_separated', 'yes'),
    check('Check Box28.2', 'corvus_backup_controls', { in: ['mfa_console', 'mfa_files'] }),
    { kind: 'select', f: 'dropdown6', q: 'backup_frequency', map: { continuous: 'Daily', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } },
    { kind: 'select', f: 'dropdown7', q: 'rto_hours', map: { '0-12': '0-24 hours', '12-24': '0-24 hours', '24-72': '1-3 days' } },
    // 11. Phishing controls
    ...yn2q('Check Box29.0', ex('tmhcc_all_staff_phishing_sim')),
    ...yn2q('Check Box29.1', 'tmhcc_wire_transfers'),
    ...yn2('Check Box30.0', ['tmhcc_wire_transfers', 'tmhcc_wire_request_form', 'tmhcc_wire_written_authorization', 'dual_approval_wire'],
      wired(get => {
        const a = one(get('tmhcc_wire_request_form')), b = one(get('tmhcc_wire_written_authorization')), d = one(get('dual_approval_wire'))
        if (a === 'yes' && b === 'yes' && d === 'yes') return 'yes'
        if (a === 'no' || b === 'no') return 'no'
        return null
      })),
    ...yn2('Check Box30.1', ['tmhcc_wire_transfers', 'fundstransfer_oob_verify'], wired(onlyNo(ans('fundstransfer_oob_verify')))),
    ...yn2('Check Box30.2', ['tmhcc_wire_transfers', 'vendor_bank_change_verify'], wired(onlyNo(ans('vendor_bank_change_verify')))),
    // 13. Regulatory loss history (MEDEFENSE Plus only)
    ...med('Check Box31.0.0', 'Check Box31.0.1', ex('tmhcc_med_refunds_3y')),
    ...med('Check Box31.1.0', 'Check Box31.1.1', ex('tmhcc_med_refunds_2pct'), 'tmhcc_med_refunds_3y', 'yes'),
    ...med('Check Box31.2.0', 'Check Box31.2.1', ex('tmhcc_med_refunds_audit'), 'tmhcc_med_refunds_3y', 'yes'),
    ...med('Check Box31.3.0', 'Check Box31.3.1', ex('tmhcc_med_refunds_routine'), 'tmhcc_med_refunds_audit', 'no'),
    ...med('Check Box32', 'Check Box33', ex('tmhcc_med_prepayment_review')),
    ...med('Check Box34.0.0', 'Check Box34.0.1', ex('tmhcc_med_audited')),
    ...med('Check Box34.1.0', 'Check Box34.1.1', ex('tmhcc_med_hipaa_stark')),
    ...med('Check Box1', 'Check Box2', ex('tmhcc_med_known_circumstances')),
    // 14. Cyber / privacy loss history (past 3 years)
    ...yn2('Check Box3.0', ['claims_3y', 'media_complaints_3y'], anyYes(['claims_3y', 'media_complaints_3y'])),
    ...yn2q('Check Box3.1', ex('tmhcc_indemnity_demands_3y')),
    ...yn2q('Check Box3.2', ex('tmhcc_restitution_demands_3y')),
    ...yn2q('Check Box4.0', 'tmhcc_privacy_regulator_3y'),
    ...yn2('Check Box4.1', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    ...yn2('Check Box4.2', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    ...yn2('Check Box9.0', ['network_outage_6h', 'tmhcc_network_outage_3y'], get =>
      one(get('network_outage_6h')) === 'yes' ? 'yes' : one(get('tmhcc_network_outage_3y')) === 'no' ? 'no' : null),
    ...yn2('Check Box9.1', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    ...yn2q('Check Box9.2', 'tmhcc_fraud_loss_3y'),
    ...yn2q('Check Box14.0', 'tmhcc_provider_outage_3y'),
    ...yn2('Check Box14.1', ['tmhcc_provider_outage_3y', 'tmhcc_provider_outage_3y_bi'],
      gate('tmhcc_provider_outage_3y', 'yes', ans('tmhcc_provider_outage_3y_bi'))),
    ...pair('Check Box35', 'Check Box36', ['known_circumstances'], ans('known_circumstances')),
    // 15. IT department
    text('Text39', 'security_contact_name'),
    text('Text40', 'security_contact_phone'),
    text('Text41', 'tmhcc_security_contact_title'),
    text('Text42', 'security_contact_email'),
    check('Check Box45', 'tmhcc_netsec_managed', 'outsourced'),
    check('Check Box46', 'tmhcc_netsec_managed', 'inhouse'),
    { kind: 'text', f: 'Text43', q: ex('tmhcc_netsec_provider'), when: { q: 'tmhcc_netsec_managed', eq: 'outsourced' } },
    ...pair('Check Box37', 'Check Box38', ['tmhcc_netsec_managed', ex('tmhcc_netsec_main_contact')],
      gate('tmhcc_netsec_managed', 'outsourced', ans('tmhcc_netsec_main_contact'))),
    { kind: 'text', f: 'Text44', q: ex('tmhcc_netsec_contact_other'), when: { q: 'tmhcc_netsec_main_contact', eq: 'no' } },
    text('Text47', 'tmhcc_security_comments'),
    // Signature block: printed name and title only.
    text('Print or Type Applicants Name', 'signer_name'),
    text('Title of Applicant', 'signer_title'),
  ],
  sheet: [
    s('1', 'applicant_name'), s('1', 'address_street'), s('1', 'address_city'), s('1', 'address_state'), s('1', 'address_zip'),
    s('1', 'phone'), s('1', 'business_description'), s('1', 'employee_count'),
    s('2', 'subsidiaries_list', 'what each does, how related, % owned'),
    s('3', 'website_domains'), s('3', 'website_domains_additional'),
    s('4', 'tmhcc_answers_cover_all_entities'),
    s('5a', 'revenue_current_fy'), s('5b', 'revenue_last_fy'),
    s('6a', 'tmhcc_holds_private_info'), s('6a', 'tmhcc_records_basic'), s('6a', 'tmhcc_records_pii'), s('6a', 'tmhcc_records_phi'),
    s('6a', 'tmhcc_records_card'), s('6a', 'pii_record_count', 'total unique records'),
    s('6b', 'biometric_data', 'form also asks about the past and the future'),
    s('6b', 'biometric_legal_review', 'form also asks that compliance with the law was confirmed'),
    s('7', 'tmhcc_medefense_wanted', 'sections 7 and 13 are only for MEDEFENSE Plus'),
    s('7a', 'tmhcc_med_billings'), s('7b', 'tmhcc_med_billing_program'), s('7b', 'tmhcc_med_billing_program_since'),
    s('7b', 'tmhcc_med_billing_outsourced'), s('7c', 'tmhcc_med_credentialed_staff'), s('7d', 'tmhcc_med_bill_own_npi'),
    s('7d', 'tmhcc_med_physician_present'), s('7e', 'tmhcc_med_cpt_current'), s('7f', 'tmhcc_med_billing_software'),
    s('7g', 'tmhcc_med_compliance_person'),
    s('8a', 'tmhcc_web_tracking'), s('8a', 'tmhcc_web_tracking_tools'), s('8a', 'tmhcc_web_tracking_other'),
    s('8b', 'corvus_media_rights', 'form: uses material made by others, and always gets the rights'),
    s('9a', 'remote_access_methods', 'form asks whether remote access to the network is allowed'),
    s('9a(1)', 'tmhcc_ssl_vpn'), s('9a(1)', 'tmhcc_ssl_vpn_domains'),
    s('9a(2)', 'mfa_remote_access'), s('9a(3)', 'tmhcc_mfa_provider'), s('9a(3)', 'tmhcc_mfa_provider_other'),
    s('9b', 'edr_used', 'form: EDR with central monitoring that contains threats automatically'), s('9b(1)', 'edr_vendor'),
    s('9b(2)', 'edr_all_endpoints'),
    s('9c(1)', 'mfa_privileged'), s('9c(1)', 'tmhcc_mfa_privileged_local'), s('9c(2)', 'mfa_privileged'),
    s('9d', 'tmhcc_email_web_or_personal_device'), s('9d', 'mfa_email'),
    s('9e', 'tmhcc_account_lockout'), s('9e', 'tmhcc_lockout_threshold'),
    s('10', 'backups_exist'), s('10a', 'backup_immutable'), s('10a', 'backup_separated'),
    s('10a', 'corvus_backup_controls', 'MFA to reach backups'), s('10b', 'backup_frequency'), s('10c', 'rto_hours'),
    s('11a', 'tmhcc_all_staff_phishing_sim'),
    s('11b', 'tmhcc_wire_transfers'),
    s('11b(1)', 'tmhcc_wire_request_form'), s('11b(1)', 'tmhcc_wire_written_authorization'),
    s('11b(1)', 'dual_approval_wire', 'form asks about a separation-of-authority procedure'),
    s('11b(2)', 'fundstransfer_oob_verify', 'form asks for a phone call to a number already on file'),
    s('11b(3)', 'vendor_bank_change_verify', 'form also covers changes to contact details and mailing addresses, by phone'),
    s('12', 'msp_names', 'form wants your three most critical vendors (IT, cloud, web): name, services and website'),
    s('13a(1)', 'tmhcc_med_refunds_3y'), s('13a(1)i', 'tmhcc_med_refunds_2pct'), s('13a(1)ii', 'tmhcc_med_refunds_audit'),
    s('13a(1)iii', 'tmhcc_med_refunds_routine'), s('13a(2)', 'tmhcc_med_prepayment_review'), s('13a(3)', 'tmhcc_med_audited'),
    s('13a(4)', 'tmhcc_med_hipaa_stark'), s('13b', 'tmhcc_med_known_circumstances'),
    s('14a(1)', 'claims_3y'), s('14a(1)', 'media_complaints_3y'),
    s('14a(2)', 'tmhcc_indemnity_demands_3y'), s('14a(3)', 'tmhcc_restitution_demands_3y'),
    s('14a(4)', 'tmhcc_privacy_regulator_3y'),
    s('14a(5)', 'cyber_incident_3y', 'form: notified anyone of a breach'),
    s('14a(6)', 'cyber_incident_3y', 'form: extortion demand or threat'),
    s('14a(7)', 'network_outage_6h', 'form asks about outages over 4 hours, not counting weather or routine maintenance'),
    s('14a(7)', 'tmhcc_network_outage_3y'),
    s('14a(8)', 'cyber_incident_3y', 'form: damage or business-interruption loss from an attack or system failure'),
    s('14a(9)', 'tmhcc_fraud_loss_3y'),
    s('14b', 'tmhcc_provider_outage_3y'), s('14b', 'tmhcc_provider_outage_3y_bi'),
    s('14c', 'known_circumstances'),
    s('15a', 'security_contact_name'), s('15a', 'tmhcc_security_contact_title'), s('15a', 'security_contact_phone'),
    s('15a', 'security_contact_email'),
    s('15b', 'tmhcc_netsec_managed'), s('15b', 'tmhcc_netsec_provider'),
    s('15c', 'tmhcc_netsec_main_contact'), s('15c', 'tmhcc_netsec_contact_other'),
    s('Comments', 'tmhcc_security_comments'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}

