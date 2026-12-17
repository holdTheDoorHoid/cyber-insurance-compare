// Beazley - Beazley Breach Response Application (full form)
// Form F00657, edition 11/2017 (fillable copy). Field listing:
// research/pdf-fields/beazley-F00657-bbr-full-application.json
// Seven pages: general information and revenue (p1), business changes, privacy, payment cards (p2),
// computer & network security and business continuity (p3), logs, backups, media and e-crime (p4),
// telecoms and prior claims (p5), declarations (p6), signature (p7).
//
// Fills 214 of 223 fields. Left blank on purpose:
//   - the signature ('Signed') and its date ('Date'), and the agent's section ('Agents Printed Name',
//     'Florida Agents License Number'; the agent signature is a signature field and not counted);
//   - four stray text boxes with no question of their own: 'Previous Year' (sits over the column
//     heading) and 'US Revenue', 'NonUS Revenue', 'Total' (sit between the row labels and the USD
//     columns);
//   - 'Check Box45', the N/A box of the media review question: our media_legal_review has no
//     "not applicable" answer.
//
// The form has no printed question numbers except a-f under prior claims, so the answer sheet uses
// its section headings. Most fields have generic names (Check Box1..78, Text1..16, undefined_N);
// each was placed by widget position against the printed text (pdftotext -bbox-layout):
//   p1: Text1/Text2 month and two-digit year "ending ( / )"; USD/USD_2/USD_3 US revenue for most
//       recent 12 months / previous year / next year, USD_4-6 non-US, USD_7-9 totals; Check Box18/19
//       data-hosting Yes/No.
//   p2: Text13/Text14 % B2B / % direct to consumer; Check Box20/21 business change, 22/23 merger;
//       privacy grid rows (type box + six record-count boxes); undefined_4 "Other" type;
//       Check Box24/25 chief privacy officer, text 'Has the Applicant designated a Chief Privacy
//       Officer' = the "if No, which position" line; Check Box26/27 third-party indemnity;
//       Check Box1/2 accepts cards, Text15 card transactions per year, Check Box3/4 PCI,
//       Check Box28/29 encryption at the point of sale, Text16 PCI remediation status;
//       Check Box30/31 CISO.
//   p3: Text3 position responsible for security; Check Box5/6 written policies, 7/9 training,
//       10/11 patch process, 12/13 critical patches in 30 days, 14/15 restricted user rights;
//       Check Box17 firewall at perimeter, Check Box16 firewall internally; testing grid;
//       undefined_16 other testing; Check Box32/33 intrusion detection; encryption grid;
//       undefined_18/19/20 outsourced hosting / managed security / log monitoring with vendor text;
//       Check Box34/35 + Text4 disaster recovery plan, 36/38 + Text5 business continuity plan,
//       37/39 + Text6 incident response plan; Check Box40/41 recovery time objectives, text
//       'Yes No' = the RTO description.
//   p4: radio undefined_23 central logging (Yes_20/No_20), Text7 log retention; backup type boxes;
//       Text9 backup frequency; backup location boxes; Text8 restore time; media boxes
//       ('undefined_24' is the Marketing Materials box, wrapped to the end of the first row);
//       Text10 other media; Check Box42/43 formal review, 44/46/47 attorney (Yes/No/N/A), 48/49/50
//       user content (Yes/No/N/A); e-crime pairs 51/56, 52/57, 53/58, 54/59, 55/60, 61/62, 63/64.
//   p5: telecom carrier text, radio undefined_33 (Yes_31/No_31), two "disable" boxes;
//       Check Box65/72 + Text12 circumstances; a-f pairs 66/73, 67/74, 68/75, 69/76, 70/77, 71/78.
//
// Judgement calls (following beazley_f00659.ts where the questions match):
//   - Authorized officer uses the application contact person; breach response contact uses the IT
//     security contact. Revenue columns, the "months ending" date and the US / non-US split work
//     exactly as on F00659.
//   - Privacy grid: each row's type box is ticked when the visitor's count for that kind of record
//     is 1 or more, and the count picks the range box. Card, health and identifying-number counts
//     reuse the Tokio Marine HCC record counts; SSN, consumer-financial and biometric counts are new.
//   - Encryption grid: the laptop and portable-media rows both come from encryption_endpoints
//     (laptops, desktops and portable drives); the backup-tapes row is used only when backups are
//     made on tape or other physical media (bzl659_backup_format), with backup_encrypted; the
//     database row comes from encryption_at_rest ("not applicable" leaves the row blank).
//   - Disaster recovery and business continuity plans: bcp_drp_plan says whether either exists and
//     bzl657_continuity_plans says which. Both "date last tested" boxes use
//     markel_bcp_drp_tested_date (one date for both plans); the incident response date uses
//     axis_ir_last_tested.
//   - "How quickly can backed up data be restored" uses rto_hours.
//   - Every-employee security training uses security_training_annual (the form gives no frequency).
//   - E-crime: internal transfer requests confirmed another way = fundstransfer_oob_verify;
//     supervisor review of transfers = trv_se_internal_supervisor; the Yes/No beside the vendor
//     change lead-in = trv_se_vendor_change_callback; confirming with someone other than the
//     requester = trv_se_vendor_cb_other_contact; another method = vendor_bank_change_verify;
//     supervisor review of vendor changes = trv_se_vendor_cb_supervisor.
//   - Restricted user rights uses cna_need_to_know; CISO / CPO and the responsible roles reuse the
//     Markel questions.
import type { AnswerValue, Cond, Fill, FormMap, Question } from '../types'
import { check, join, s, text, yn, ynPair } from './helpers'
import {
  bzl_breach_notified_5y, bzl_claims_5y, bzl_extortion_5y, bzl_gov_action_5y, bzl_known_circumstances_detail,
  bzl_media_attorney_review, bzl_mna_detail, bzl_mna_planned, bzl_prior_claims_detail,
} from './beazley_shared'

// ------------------------------------------------------------------ Extra questions
const yesno = { type: 'yesno' as const }
const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const HOLDS = { q: 'tmhcc_holds_private_info', eq: 'yes' } as const
const BACKUPS = { q: 'backups_exist', eq: 'yes' } as const

const RECORDS_HELP = 'Count each person once. Include employees and records an outside company keeps for you. 0 if none.'

export const bzl657_records_ssn: Question = {
  id: 'bzl657_records_ssn', section: 'data', type: 'number', showIf: HOLDS,
  label: 'About how many people’s Social Security numbers does the business hold (including employees)?', help: RECORDS_HELP,
}
export const bzl657_records_financial: Question = {
  id: 'bzl657_records_financial', section: 'data', type: 'number', showIf: HOLDS,
  label: 'About how many people’s consumer financial details (bank accounts, loans, credit history) does the business hold?',
  help: RECORDS_HELP + ' Card numbers are counted separately.',
}
export const bzl657_records_biometric: Question = {
  id: 'bzl657_records_biometric', section: 'data', type: 'number', showIf: HOLDS,
  label: 'About how many people’s biometric data (fingerprints, face scans, voiceprints) does the business hold?', help: RECORDS_HELP,
}
const bzl657_other_pii: Question = {
  id: 'bzl657_other_pii', section: 'data', type: 'text', showIf: HOLDS,
  label: 'Any other kinds of personal information the business holds about people (leave blank if none)',
  placeholder: 'e.g. driver’s licence numbers, passport details',
}
const bzl657_vendor_indemnity: Question = {
  id: 'bzl657_vendor_indemnity', section: 'vendors', ...yesno,
  label: 'When the business shares personal or confidential information with another company, must that company agree to cover the business’s legal costs if the information leaks through its fault?',
  help: 'This kind of contract term is called an indemnity: one party agrees to pay for losses or claims the other suffers because of it.',
}
const bzl657_pci_remediation: Question = {
  id: 'bzl657_pci_remediation', section: 'data', type: 'textarea',
  label: 'If the business is not yet PCI compliant: where does the work to become compliant stand, and when should it finish?',
  showIf: { q: 'pci_compliant', eq: 'no' },
}
const bzl657_firewall_locations: Question = {
  id: 'bzl657_firewall_locations', section: 'devices', type: 'multi',
  label: 'Where are firewalls used?', help: 'Pick every one that applies. An internal firewall separates sensitive systems from the rest of your own network.',
  choices: c([['perimeter', 'Between the network and the internet'], ['internal', 'Inside the network, around sensitive systems'], ['none', 'Neither']]),
}
const SCAN_CHOICES = c([['continuous', 'Continuously'], ['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['less', 'Less often'], ['none', 'Not done']])
const bzl657_internal_scan_freq: Question = {
  id: 'bzl657_internal_scan_freq', section: 'devices', type: 'choice', choices: SCAN_CHOICES,
  label: 'How often is the inside of your network scanned for security weaknesses?',
  help: 'A vulnerability scan is an automatic check for known security weaknesses. An internal scan looks at systems from inside your network.',
}
const bzl657_external_scan_freq: Question = {
  id: 'bzl657_external_scan_freq', section: 'devices', type: 'choice', choices: SCAN_CHOICES,
  label: 'How often are your internet-facing addresses scanned for security weaknesses?',
  help: 'An external scan checks what an outsider can see and reach from the internet.',
}
const bzl657_pentest_freq: Question = {
  id: 'bzl657_pentest_freq', section: 'devices', type: 'choice',
  label: 'How often is a penetration test done?',
  help: 'In a penetration test, security specialists try to break in the way a real attacker would, then report what they found.',
  choices: c([['quarterly', 'Quarterly'], ['semiannually', 'Twice a year'], ['annually', 'Once a year'], ['less', 'Less often'], ['none', 'Not done']]),
}
const bzl657_other_testing: Question = {
  id: 'bzl657_other_testing', section: 'devices', type: 'text',
  label: 'Any other ways you test your security controls (leave blank if none)',
}
const bzl657_hosting_vendor: Question = {
  id: 'bzl657_hosting_vendor', section: 'vendors', type: 'text',
  label: 'If an outside company hosts your servers or data centre: its name (leave blank if none)',
}
const bzl657_mssp_vendor: Question = {
  id: 'bzl657_mssp_vendor', section: 'vendors', type: 'text',
  label: 'If an outside company manages your security: its name (leave blank if none)',
  help: 'A managed security service provider (MSSP) runs security tools such as firewalls or endpoint protection for you.',
}
const bzl657_log_monitoring_vendor: Question = {
  id: 'bzl657_log_monitoring_vendor', section: 'vendors', type: 'text',
  label: 'If an outside company watches your security alerts and logs: its name (leave blank if none)',
}
const bzl657_continuity_plans: Question = {
  id: 'bzl657_continuity_plans', section: 'backups', type: 'multi',
  label: 'Which of these plans do you have?',
  help: 'A disaster recovery plan covers getting computer systems and data back. A business continuity plan covers keeping the business itself running during and after a disruption.',
  showIf: { q: 'bcp_drp_plan', eq: 'yes' },
  choices: c([['drp', 'Disaster recovery plan'], ['bcp', 'Business continuity plan']]),
}
const bzl657_bcp_rto: Question = {
  id: 'bzl657_bcp_rto', section: 'backups', ...yesno,
  label: 'Does the business continuity plan set target times for getting each business process running again?',
  help: 'These targets are called recovery time objectives (RTOs).',
  showIf: { q: 'bzl657_continuity_plans', has: 'bcp' },
}
const bzl657_rto_detail: Question = {
  id: 'bzl657_rto_detail', section: 'backups', type: 'textarea',
  label: 'What are those target times, and have they been tested?', showIf: { q: 'bzl657_bcp_rto', eq: 'yes' },
}
const bzl657_log_retention: Question = {
  id: 'bzl657_log_retention', section: 'devices', type: 'text',
  label: 'How long are those logs kept?', placeholder: 'e.g. 90 days', showIf: { q: 'logging_monitoring', eq: 'yes' },
}
const bzl657_backup_types: Question = {
  id: 'bzl657_backup_types', section: 'backups', type: 'multi', showIf: BACKUPS,
  label: 'Which kinds of backup do you make?',
  help: 'Pick every one that applies. Full: a complete copy each time. Incremental: only what changed since the last backup of any kind. Differential: what changed since the last full backup. Mirror: a live copy kept in step with the original.',
  choices: c([['full', 'Full'], ['incremental', 'Incremental'], ['differential', 'Differential'], ['mirror', 'Mirror'], ['other', 'Other']]),
}
const bzl657_backup_locations: Question = {
  id: 'bzl657_backup_locations', section: 'backups', type: 'multi', showIf: BACKUPS,
  label: 'Where are backups stored?', help: 'Pick every one that applies.',
  choices: c([['offsite', 'A secure off-site location'], ['secondary_dc', 'A second data centre'], ['other', 'Somewhere else']]),
}
const bzl657_media_other: Question = {
  id: 'bzl657_media_other', section: 'people', type: 'text',
  label: 'Describe the other places you publish or advertise', showIf: { q: 'bzl659_media_activities', has: 'other' },
}
const bzl657_telecom_carrier: Question = {
  id: 'bzl657_telecom_carrier', section: 'vendors', type: 'text',
  label: 'Which company provides your business phone service?',
}
const bzl657_telecom_admin_passwords: Question = {
  id: 'bzl657_telecom_admin_passwords', section: 'devices', ...yesno,
  label: 'Do the administrator settings of your phone system use strong passwords (letters and numbers, not the default)?',
  help: 'A business phone system (PBX or VoIP) has an administrator login. Criminals who get in can run up large call charges.',
}
const bzl657_telecom_disabled: Question = {
  id: 'bzl657_telecom_disabled', section: 'devices', type: 'multi',
  label: 'Which of these features are switched off on your phone system?',
  help: 'Pick every one that is switched off. DISA (direct inward system access) lets callers dial in and then make outgoing calls through your system.',
  choices: c([['remote_admin', 'Remote administration and internet (IP) access'], ['disa', 'Dial-in access to outside lines (DISA)'], ['neither', 'Neither']]),
}
const bzl657_media_complaints_5y: Question = {
  id: 'bzl657_media_complaints_5y', section: 'history', ...yesno,
  label: 'In the past 5 years, has anyone complained about, or demanded that the business stop using, content it published, claiming trademark or copyright infringement, invasion of privacy or defamation?',
  help: 'A cease and desist letter is a formal demand to stop doing something. This covers 5 years, not the 3 years asked elsewhere.',
}
const bzl657_outage_4h_5y: Question = {
  id: 'bzl657_outage_4h_5y', section: 'history', ...yesno,
  label: 'In the past 5 years, has a network, application or system had an unexpected outage lasting more than 4 hours?',
}

// ------------------------------------------------------------------ Local builders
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

/** Checkbox ticked ('On') when the condition holds. */
const on = (f: string, q: string, when: Cond | string): Fill => check(f, q, when, 'On')

/** One privacy-grid row: the type box plus the six record-count boxes. */
const RANGES: Array<[number, number | null]> = [[1, 99_999], [100_000, 499_999], [500_000, 999_999], [1_000_000, 1_999_999], [2_000_000, 4_999_999], [5_000_000, null]]
const recordRow = (typeBox: string, suffix: string, q: string): Fill[] => [
  on(typeBox, q, { range: [1, null] }),
  ...['100K', '100K500K', '500K1M', '1M2M', '2M5M', '5M'].map((b, i) => on(b + suffix, q, { range: RANGES[i] })),
]

/** Paired Yes/No checkboxes driven by a computed yes/no (null = leave both alone). */
const computedPair = (fYes: string, fNo: string, qs: string[], fn: (get: (id: string) => AnswerValue | undefined) => 'yes' | 'no' | null): Fill[] => [
  { kind: 'compute', f: fYes, qs, out: 'state', fn: get => { const r = fn(get); return r == null ? null : r === 'yes' ? 'Yes' : 'Off' } },
  { kind: 'compute', f: fNo, qs, out: 'state', fn: get => { const r = fn(get); return r == null ? null : r === 'no' ? 'Yes' : 'Off' } },
]

/** Whether one of the two continuity plans exists. */
const hasPlan = (which: 'drp' | 'bcp') => (get: (id: string) => AnswerValue | undefined): 'yes' | 'no' | null => {
  const p = str(get('bcp_drp_plan'))
  if (p === 'no') return 'no'
  if (p !== 'yes') return null
  const m = get('bzl657_continuity_plans')
  if (!Array.isArray(m) || !m.length) return null
  return m.includes(which) ? 'yes' : 'no'
}

/** Backup-tapes row of the encryption grid: only when backups go to tape or other physical media. */
const tapeEncrypted = (want: 'yes' | 'no') => (get: (id: string) => AnswerValue | undefined): string | null => {
  const fmt = get('bzl659_backup_format'), enc = str(get('backup_encrypted'))
  if (!Array.isArray(fmt) || !fmt.length || !enc) return null
  return fmt.includes('tape') && enc === want ? 'On' : 'Off'
}

const SCANNED = ['continuous', 'monthly', 'quarterly', 'less']

export const beazley_bbr_full_f00657: FormMap = {
  id: 'beazley_bbr_full_f00657',
  carrier: "Beazley",
  title: "Beazley Breach Response Application (full, 2022 fillable copy)",
  formNumber: "F00657",
  edition: "112017 ed. (Alliant copy dated 01/10/22 in filename)",
  kind: 'new_business',
  sourceUrl: "https://alliant.com/media/bxdnaf4t/beazley-new-business-bbr-cyber-app_fillable_-011022.pdf",
  recognize: {
    sha256: ['463d0982f4341acbb91e88400727831a535625c16de0a078e97d6731473c2561'],
    fieldSignature: [
      'Breach Response Contact 2', 'Social Security Numbers', 'Consumer Financial Information', 'Biometric Information',
      'External Vulnerability Scanning against internetfacing IP addresses', 'Alert Log Monitoring',
      'Please identify your telecommunications carrier', 'Dialing via remote system access DISA',
    ],
  },
  fillable: true,
  totalFields: 223,
  coverageNote: 'Signature, date and the agent’s section are left blank. US and non-US revenue are worked out from your totals and your share of revenue from outside the US; check them. The record-count boxes are ticked from the counts you give.',
  fills: [
    // ---------------------------------------------------------------- General information (p1)
    text('Full Name', 'applicant_name'),
    text('Mailing Address', 'address_street'),
    text('State of Incorporation', 'state_of_incorporation'),
    text('City', 'address_city'),
    join('State  Zip', ['address_state', 'address_zip'], ' '),
    text(' of Employees', 'employee_count', 'number'),
    text('Date Established', 'year_established', 'year'),
    join('Website URLs', ['website_domains', 'website_domains_additional'], ', '),
    text('Authorized Officer 1', 'contact_name'),
    text('Telephone', 'contact_phone'),
    text('Email', 'contact_email'),
    text('Breach Response Contact 2', 'security_contact_name'),
    text('Telephone_2', 'security_contact_phone'),
    text('Email_2', 'security_contact_email'),
    text('Business Description', 'business_description'),
    ...computedPair('Check Box18', 'Check Box19', ['restricted_industry_activities'], get => {
      const v = get('restricted_industry_activities')
      if (!Array.isArray(v) || !v.length) return null
      return v.includes('data_hosting') ? 'yes' : 'no'
    }),
    // Revenue
    {
      kind: 'compute', f: 'Text1', qs: ['bzl659_revenue_period_end'], out: 'text',
      fn: get => { const m = /^\d{4}-(\d{2})-\d{2}$/.exec(str(get('bzl659_revenue_period_end'))); return m ? m[1] : null },
    },
    {
      kind: 'compute', f: 'Text2', qs: ['bzl659_revenue_period_end'], out: 'text',
      fn: get => { const m = /^\d{2}(\d{2})-\d{2}-\d{2}$/.exec(str(get('bzl659_revenue_period_end'))); return m ? m[1] : null },
    },
    revenueSplit('USD', 'revenue_last_fy', 'us'),
    revenueSplit('USD_4', 'revenue_last_fy', 'foreign'),
    text('USD_7', 'revenue_last_fy', 'currency'),
    revenueSplit('USD_2', 'bzl659_revenue_prior_fy', 'us'),
    revenueSplit('USD_5', 'bzl659_revenue_prior_fy', 'foreign'),
    text('USD_8', 'bzl659_revenue_prior_fy', 'currency'),
    revenueSplit('USD_3', 'revenue_next_12m', 'us'),
    revenueSplit('USD_6', 'revenue_next_12m', 'foreign'),
    text('USD_9', 'revenue_next_12m', 'currency'),

    // ---------------------------------------------------------------- Changes (p2)
    text('Text13', 'bzl659_pct_b2b', 'percent'),
    text('Text14', 'bzl659_pct_b2c', 'percent'),
    ...ynPair('Check Box20', 'Check Box21', 'bzl659_business_change'),
    { kind: 'text', f: 'If Yes please explain', q: 'bzl659_business_change_detail', when: { q: 'bzl659_business_change', eq: 'yes' } },
    ...computedPair('Check Box22', 'Check Box23', ['mna_12m', 'bzl_mna_planned'], get => {
      const a = str(get('mna_12m')), b = str(get('bzl_mna_planned'))
      if (a === 'yes' || b === 'yes') return 'yes'
      return a === 'no' && b === 'no' ? 'no' : null
    }),
    text('If Yes please explain_2', 'bzl_mna_detail'),

    // ---------------------------------------------------------------- Privacy (p2)
    ...recordRow('Social Security Numbers', '', 'bzl657_records_ssn'),
    ...recordRow('Consumer Financial Information', '_2', 'bzl657_records_financial'),
    ...recordRow('Payment Card Information', '_3', 'tmhcc_records_card'),
    ...recordRow('Protected Health Information', '_4', 'tmhcc_records_phi'),
    ...recordRow('Biometric Information', '_5', 'bzl657_records_biometric'),
    on('undefined_4', 'bzl657_other_pii', { answered: true }),
    text('Other please describe', 'bzl657_other_pii'),
    ...ynPair('Check Box24', 'Check Box25', 'markel_cpo'),
    { kind: 'text', f: 'Has the Applicant designated a Chief Privacy Officer', q: 'markel_privacy_responsible_role', when: { q: 'markel_cpo', eq: 'no' } },
    ...ynPair('Check Box26', 'Check Box27', 'bzl657_vendor_indemnity'),

    // ---------------------------------------------------------------- Payment cards (p2)
    ...ynPair('Check Box1', 'Check Box2', 'collects_card_data'),
    { kind: 'text', f: 'Text15', q: 'card_txn_volume', fmt: 'number', when: { q: 'collects_card_data', eq: 'yes' } },
    ...ynPair('Check Box3', 'Check Box4', 'pci_compliant'),       // 'na' leaves both clear
    ...ynPair('Check Box28', 'Check Box29', 'trv_card_p2pe'),
    { kind: 'text', f: 'Text16', q: 'bzl657_pci_remediation', when: { q: 'pci_compliant', eq: 'no' } },

    // ---------------------------------------------------------------- Computer & network security (p2-p3)
    ...ynPair('Check Box30', 'Check Box31', 'markel_ciso'),
    { kind: 'text', f: 'Text3', q: 'markel_security_responsible_role', when: { q: 'markel_ciso', eq: 'no' } },
    ...ynPair('Check Box5', 'Check Box6', 'written_security_policies'),
    ...ynPair('Check Box7', 'Check Box9', 'security_training_annual'),
    ...ynPair('Check Box10', 'Check Box11', 'patch_process'),
    ...computedPair('Check Box12', 'Check Box13', ['patch_critical_timeframe'], get => {
      const v = str(get('patch_critical_timeframe'))
      return ['automatic', 'week', 'month'].includes(v) ? 'yes' : v === 'longer' ? 'no' : null
    }),
    ...ynPair('Check Box14', 'Check Box15', 'cna_need_to_know'),
    check('Check Box17', 'bzl657_firewall_locations', { has: 'perimeter' }),
    check('Check Box16', 'bzl657_firewall_locations', { has: 'internal' }),
    // Testing grid
    on('Internal Vulnerability Scanning', 'bzl657_internal_scan_freq', { in: SCANNED }),
    on('Continuously', 'bzl657_internal_scan_freq', 'continuous'),
    on('Monthly', 'bzl657_internal_scan_freq', 'monthly'),
    on('Quarterly_2', 'bzl657_internal_scan_freq', 'quarterly'),
    on('External Vulnerability Scanning against internetfacing IP addresses', 'bzl657_external_scan_freq', { in: SCANNED }),
    on('Continuously_2', 'bzl657_external_scan_freq', 'continuous'),
    on('Monthly_2', 'bzl657_external_scan_freq', 'monthly'),
    on('Quarterly_3', 'bzl657_external_scan_freq', 'quarterly'),
    on('Penetration Testing', 'bzl657_pentest_freq', { in: ['quarterly', 'semiannually', 'annually', 'less'] }),
    on('Quarterly', 'bzl657_pentest_freq', 'quarterly'),
    on('Semiannually', 'bzl657_pentest_freq', 'semiannually'),
    on('Annually', 'bzl657_pentest_freq', 'annually'),
    on('undefined_16', 'bzl657_other_testing', { answered: true }),
    text('Other please describe_2', 'bzl657_other_testing'),
    ...ynPair('Check Box32', 'Check Box33', 'ids_ips'),
    { kind: 'text', f: 'If Yes please describe', q: 'atbay_ids_vendors', when: { q: 'ids_ips', eq: 'yes' } },
    // Encryption grid
    on('Laptops', 'encryption_endpoints', { in: ['yes', 'no'] }),
    on('Encrypted', 'encryption_endpoints', 'yes'),
    on('Not Encrypted', 'encryption_endpoints', 'no'),
    on('Portable Media', 'encryption_endpoints', { in: ['yes', 'no'] }),
    on('Encrypted_2', 'encryption_endpoints', 'yes'),
    on('Not Encrypted_2', 'encryption_endpoints', 'no'),
    on('Backup Tapes', 'bzl659_backup_format', { has: 'tape' }),
    { kind: 'compute', f: 'Encrypted_3', qs: ['bzl659_backup_format', 'backup_encrypted'], out: 'state', fn: tapeEncrypted('yes') },
    { kind: 'compute', f: 'Not Encrypted_3', qs: ['bzl659_backup_format', 'backup_encrypted'], out: 'state', fn: tapeEncrypted('no') },
    on('at rest within computer databases', 'encryption_at_rest', { in: ['yes', 'no'] }),
    on('Encrypted_4', 'encryption_at_rest', 'yes'),
    on('Not Encrypted_4', 'encryption_at_rest', 'no'),
    // Outsourcing
    on('undefined_18', 'bzl657_hosting_vendor', { answered: true }),
    text('Data Center Hosting', 'bzl657_hosting_vendor'),
    on('undefined_19', 'bzl657_mssp_vendor', { answered: true }),
    text('Managed Security', 'bzl657_mssp_vendor'),
    on('undefined_20', 'bzl657_log_monitoring_vendor', { answered: true }),
    text('Alert Log Monitoring', 'bzl657_log_monitoring_vendor'),

    // ---------------------------------------------------------------- Business continuity (p3)
    ...computedPair('Check Box34', 'Check Box35', ['bcp_drp_plan', 'bzl657_continuity_plans'], hasPlan('drp')),
    { kind: 'text', f: 'Text4', q: 'markel_bcp_drp_tested_date', fmt: 'date', when: { q: 'bcp_drp_plan', eq: 'yes' } },
    ...computedPair('Check Box36', 'Check Box38', ['bcp_drp_plan', 'bzl657_continuity_plans'], hasPlan('bcp')),
    { kind: 'text', f: 'Text5', q: 'markel_bcp_drp_tested_date', fmt: 'date', when: { q: 'bcp_drp_plan', eq: 'yes' } },
    ...ynPair('Check Box37', 'Check Box39', 'incident_response_plan'),
    { kind: 'text', f: 'Text6', q: 'axis_ir_last_tested', when: { q: 'incident_response_plan', eq: 'yes' } },
    ...ynPair('Check Box40', 'Check Box41', 'bzl657_bcp_rto'),
    { kind: 'text', f: 'Yes No', q: 'bzl657_rto_detail', when: { q: 'bzl657_bcp_rto', eq: 'yes' } },

    // ---------------------------------------------------------------- Logs and backups (p4)
    yn('undefined_23', 'logging_monitoring', { yes: 'Yes_20', no: 'No_20' }),
    { kind: 'text', f: 'Text7', q: 'bzl657_log_retention', when: { q: 'logging_monitoring', eq: 'yes' } },
    on('Full backup', 'bzl657_backup_types', { has: 'full' }),
    on('Incremental', 'bzl657_backup_types', { has: 'incremental' }),
    on('Differential', 'bzl657_backup_types', { has: 'differential' }),
    on('Mirror', 'bzl657_backup_types', { has: 'mirror' }),
    on('Other', 'bzl657_backup_types', { has: 'other' }),
    { kind: 'text', f: 'Text9', q: 'backup_frequency', fmt: 'label' },
    on('Secure offsite', 'bzl657_backup_locations', { has: 'offsite' }),
    on('Secondary Data Center', 'bzl657_backup_locations', { has: 'secondary_dc' }),
    on('Other_2', 'bzl657_backup_locations', { has: 'other' }),
    { kind: 'text', f: 'Text8', q: 'rto_hours', fmt: 'label' },

    // ---------------------------------------------------------------- Media liability (p4)
    on('Television', 'bzl659_media_activities', { has: 'tv' }),
    on('Radio', 'bzl659_media_activities', { has: 'radio' }),
    on('Print', 'bzl659_media_activities', { has: 'print' }),
    on('Applicants Websites', 'bzl659_media_activities', { has: 'website' }),
    on('Internet Advertising', 'bzl659_media_activities', { has: 'internet_ads' }),
    on('Social Media', 'bzl659_media_activities', { has: 'social' }),
    on('undefined_24', 'bzl659_media_activities', { has: 'marketing' }),
    on('Audio or Video Streaming', 'bzl659_media_activities', { has: 'streaming' }),
    on('Other please describe_3', 'bzl659_media_activities', { has: 'other' }),
    { kind: 'text', f: 'Text10', q: 'bzl657_media_other', when: { q: 'bzl659_media_activities', has: 'other' } },
    ...ynPair('Check Box42', 'Check Box43', 'media_legal_review'),
    ...ynPair('Check Box44', 'Check Box46', 'bzl_media_attorney_review'),
    check('Check Box47', 'bzl_media_attorney_review', 'na'),
    ...ynPair('Check Box48', 'Check Box49', 'arch_user_content'),
    check('Check Box50', 'arch_user_content', 'na'),

    // ---------------------------------------------------------------- E-crime (p4)
    ...ynPair('Check Box51', 'Check Box56', 'fundstransfer_training'),
    ...ynPair('Check Box52', 'Check Box57', 'fundstransfer_oob_verify'),
    ...ynPair('Check Box53', 'Check Box58', 'trv_se_internal_supervisor'),
    ...ynPair('Check Box54', 'Check Box59', 'trv_se_vendor_change_callback'),
    ...ynPair('Check Box55', 'Check Box60', 'trv_se_vendor_cb_other_contact'),
    ...ynPair('Check Box61', 'Check Box62', 'vendor_bank_change_verify'),
    ...ynPair('Check Box63', 'Check Box64', 'trv_se_vendor_cb_supervisor'),

    // ---------------------------------------------------------------- Telecoms (p5)
    text('Please identify your telecommunications carrier', 'bzl657_telecom_carrier'),
    yn('undefined_33', 'bzl657_telecom_admin_passwords', { yes: 'Yes_31', no: 'No_31' }),
    on('Remote system administration and Internet Protocol IP access', 'bzl657_telecom_disabled', { has: 'remote_admin' }),
    on('Dialing via remote system access DISA', 'bzl657_telecom_disabled', { has: 'disa' }),

    // ---------------------------------------------------------------- Prior claims and circumstances (p5)
    ...ynPair('Check Box65', 'Check Box72', 'known_circumstances'),
    { kind: 'text', f: 'Text12', q: 'bzl_known_circumstances_detail', when: { q: 'known_circumstances', eq: 'yes' } },
    ...ynPair('Check Box66', 'Check Box73', 'bzl_claims_5y'),
    ...ynPair('Check Box67', 'Check Box74', 'bzl_gov_action_5y'),
    ...ynPair('Check Box68', 'Check Box75', 'bzl657_media_complaints_5y'),
    ...ynPair('Check Box69', 'Check Box76', 'bzl_breach_notified_5y'),
    ...ynPair('Check Box70', 'Check Box77', 'bzl_extortion_5y'),
    ...ynPair('Check Box71', 'Check Box78', 'bzl657_outage_4h_5y'),
    text('If Yes to any of the above please provide details regarding such incidents or events', 'bzl_prior_claims_detail'),

    // ---------------------------------------------------------------- Signature section (p7; signature, date and agent left blank)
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
    s('Privacy', 'tmhcc_holds_private_info', 'if no, leave the record table blank'),
    s('Privacy', 'bzl657_records_ssn', 'tick the range box'), s('Privacy', 'bzl657_records_financial', 'tick the range box'),
    s('Privacy', 'tmhcc_records_card', 'payment card information; tick the range box'),
    s('Privacy', 'tmhcc_records_phi', 'protected health information; tick the range box'),
    s('Privacy', 'bzl657_records_biometric', 'tick the range box'),
    s('Privacy', 'bzl657_other_pii', 'other types'),
    s('Privacy', 'markel_cpo'), s('Privacy', 'markel_privacy_responsible_role', 'only if no chief privacy officer'),
    s('Privacy', 'bzl657_vendor_indemnity'),
    s('Payment cards', 'collects_card_data'), s('Payment cards', 'card_txn_volume', 'transactions per year'),
    s('Payment cards', 'pci_compliant'), s('Payment cards', 'trv_card_p2pe', 'encrypted from the card reader or payment page to the processor'),
    s('Payment cards', 'bzl657_pci_remediation'),
    s('Security', 'markel_ciso'), s('Security', 'markel_security_responsible_role', 'only if no CISO'),
    s('Security', 'written_security_policies', 'published and given to employees'),
    s('Security', 'security_training_annual', 'training for every employee with access to systems or sensitive data'),
    s('Security', 'patch_process'), s('Security', 'patch_critical_timeframe', 'critical patches within 30 days of release?'),
    s('Security', 'cna_need_to_know', 'user rights limited to what each person (or provider) needs'),
    s('Security', 'bzl657_firewall_locations'),
    s('Security testing', 'bzl657_internal_scan_freq'), s('Security testing', 'bzl657_external_scan_freq'),
    s('Security testing', 'bzl657_pentest_freq'), s('Security testing', 'bzl657_other_testing'),
    s('Security', 'ids_ips', 'with alerts someone can act on'), s('Security', 'atbay_ids_vendors', 'describe'),
    s('Encryption', 'encryption_endpoints', 'laptops and portable media rows'),
    s('Encryption', 'bzl659_backup_format', 'backup tapes row only if you back up to tape or other physical media'),
    s('Encryption', 'backup_encrypted', 'backup tapes row'),
    s('Encryption', 'encryption_at_rest', 'databases row; "not applicable" = leave the row blank'),
    s('Outsourcing', 'bzl657_hosting_vendor'), s('Outsourcing', 'bzl657_mssp_vendor'), s('Outsourcing', 'bzl657_log_monitoring_vendor'),
    s('Business continuity', 'bcp_drp_plan'), s('Business continuity', 'bzl657_continuity_plans', 'A = disaster recovery, B = business continuity'),
    s('Business continuity', 'markel_bcp_drp_tested_date', 'date last tested, A and B'),
    s('Business continuity', 'incident_response_plan', 'C'), s('Business continuity', 'axis_ir_last_tested', 'C, date last tested'),
    s('Business continuity', 'bzl657_bcp_rto'), s('Business continuity', 'bzl657_rto_detail'),
    s('Logs', 'logging_monitoring', 'logs collected in one place, covering all access and activity'), s('Logs', 'bzl657_log_retention'),
    s('Backups', 'backups_exist'), s('Backups', 'bzl657_backup_types'), s('Backups', 'backup_frequency'),
    s('Backups', 'bzl657_backup_locations'), s('Backups', 'rto_hours', 'how quickly backed-up data can be restored'),
    s('Media', 'bzl659_media_activities'), s('Media', 'bzl657_media_other'),
    s('Media', 'media_legal_review', 'formal review before publication'), s('Media', 'bzl_media_attorney_review'),
    s('Media', 'arch_user_content'),
    s('E-crime', 'fundstransfer_training', 'at least yearly, for staff who send money'),
    s('E-crime', 'fundstransfer_oob_verify', 'internal transfer requests confirmed another way'),
    s('E-crime', 'trv_se_internal_supervisor', 'supervisor or next-level approval before a transfer'),
    s('E-crime', 'trv_se_vendor_change_callback', 'the Yes/No beside "when a vendor asks to change its account details"'),
    s('E-crime', 'trv_se_vendor_cb_other_contact', 'confirmed with someone other than the requester'),
    s('E-crime', 'vendor_bank_change_verify', 'confirmed by a different method from the request'),
    s('E-crime', 'trv_se_vendor_cb_supervisor', 'supervisor or next-level approval of the change'),
    s('Telecoms', 'bzl657_telecom_carrier'), s('Telecoms', 'bzl657_telecom_admin_passwords'), s('Telecoms', 'bzl657_telecom_disabled'),
    s('Prior claims', 'known_circumstances'), s('Prior claims', 'bzl_known_circumstances_detail'),
    s('a', 'bzl_claims_5y'), s('b', 'bzl_gov_action_5y'), s('c', 'bzl657_media_complaints_5y'),
    s('d', 'bzl_breach_notified_5y'), s('e', 'bzl_extortion_5y'), s('f', 'bzl657_outage_4h_5y'),
    s('a-f details', 'bzl_prior_claims_detail'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
  extraQuestions: [
    bzl_mna_planned, bzl_mna_detail, bzl_media_attorney_review, bzl_known_circumstances_detail,
    bzl_claims_5y, bzl_gov_action_5y, bzl_breach_notified_5y, bzl_extortion_5y, bzl_prior_claims_detail,
    bzl657_records_ssn, bzl657_records_financial, bzl657_records_biometric, bzl657_other_pii, bzl657_vendor_indemnity,
    bzl657_pci_remediation, bzl657_firewall_locations, bzl657_internal_scan_freq, bzl657_external_scan_freq,
    bzl657_pentest_freq, bzl657_other_testing, bzl657_hosting_vendor, bzl657_mssp_vendor, bzl657_log_monitoring_vendor,
    bzl657_continuity_plans, bzl657_bcp_rto, bzl657_rto_detail, bzl657_log_retention, bzl657_backup_types,
    bzl657_backup_locations, bzl657_media_other, bzl657_telecom_carrier, bzl657_telecom_admin_passwords,
    bzl657_telecom_disabled, bzl657_media_complaints_5y, bzl657_outage_4h_5y,
  ],
}
