// Tokio Marine HCC - TechGuard Cyber Liability Insurance Renewal Application
// Form TEO-RNA, edition 5.2020. Field listing: research/pdf-fields/tmhcc-TEO-RNA-052020-techguard-renewal.json
// Questions are on pp 1-4; pp 5-12 are a marketing leaflet about email fraud with no questions.
//
// Fills 67 of 71 fields. Left blank on purpose: the signature and signature-date text fields, the
// "Fax" field (we do not ask for a fax number) and a text field laid over the form's printed title
// (it is not a question).
//
// Radio groups use lower-case export states 'yes' / 'no'. Three groups are odd: the "No" button of
// 2a is exported as '6', and the "No" buttons of 4b and 6e(4) as '2'. 8d and 9c have a third
// button "None to Report" exported as 'na'.
//
// Tech E&O / general liability parts: 2d (change in professional services) and 8c (professional
// services complaints) are general enough to ask everyone, so they get tmhcc_ extras and are filled.
// Section 9 and the square-footage line only matter if general liability cover is wanted; they are
// asked behind tmhcc_gl_wanted and filled only when that is "yes".
//
// One-directional mappings (a master answer that only implies one side of the form's question;
// the other answer leaves the box clear for the visitor to decide):
//   2c  acquired subsidiaries (12 months)  <- mna_12m "no" implies "no"; on "yes" we ask tmhcc_acquired_entities_12m
//   4b  biometric attorney review AND confirmed legal compliance <- biometric_legal_review "no" only
//   6c  EDR or NGAV on all endpoints       <- edr_used + edr_all_endpoints both "yes" only (NGAV without EDR is possible)
//   6d  extra email filter                 <- email_filtering "no" implies "no"; else tmhcc_email_filter_addon
//   7a  finance staff social-engineering training <- fundstransfer_training "yes" only (ours adds "yearly")
//   7b(3) separation of authority          <- dual_approval_wire "yes" only
//   7b(4)/(5) call-back on known number     <- fundstransfer_oob_verify / vendor_bank_change_verify "no" only
//                                             (ours allows any separate channel; the form requires a phone call)
//   8a(1) privacy/security/media complaints, 12 months <- claims_3y AND media_complaints_3y both "no" only
//   8a(3),(4),(6) breach notice / extortion / cyber-attack losses, 12 months <- cyber_incident_3y "no" only
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { QUESTIONS } from '../questions'
import { s, state, text, yn } from './helpers'

const YN = { yes: 'yes', no: 'no' }
const one = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? '').trim())

/** Radio filled from `q` only when the gate question has the given answer. */
const gated = (f: string, gateQ: string, gateV: string, q: string, map: Record<string, string>): Fill => ({
  kind: 'compute', f, qs: [gateQ, q], out: 'state',
  fn: get => {
    if (one(get(gateQ)) !== gateV) return null
    const v = one(get(q))
    return v ? (map[v] ?? 'Off') : null
  },
})

/** Radio set to `no` when every listed master answer is "no"; otherwise untouched. */
const noIfAllNo = (f: string, qs: string[]): Fill => ({
  kind: 'compute', f, qs, out: 'state',
  fn: get => (qs.every(q => one(get(q)) === 'no') ? 'no' : null),
})

/** Radio: "no" when the master answer is "no", otherwise the extra's answer. */
const noElseExtra = (f: string, master: string, extra: string): Fill => ({
  kind: 'compute', f, qs: [master, extra], out: 'state',
  fn: get => {
    if (one(get(master)) === 'no') return 'no'
    if (one(get(master)) !== 'yes') return null
    const v = one(get(extra))
    return v === 'yes' || v === 'no' ? v : null
  },
})

/** Fiscal-year-end month / two-digit year, optionally one year earlier. */
const fyPart = (f: string, part: 'month' | 'year', back: number): Fill => ({
  kind: 'compute', f, qs: ['tmhcc_current_fy_end'], out: 'text',
  fn: get => {
    const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(one(get('tmhcc_current_fy_end')))
    if (!m) return null
    return part === 'month' ? m[2] : String(Number(m[1]) - back).slice(-2)
  },
})

const yesno = { type: 'yesno' as const }
const EDR_LABELS: Record<string, string> = Object.fromEntries(
  (QUESTIONS.find(q => q.id === 'edr_vendor')?.choices ?? []).map(c => [c.v, c.label]))

export const TMHCC_EXTRAS: Question[] = [
  { id: 'tmhcc_name_change_or_merger_12m', section: 'basics', ...yesno,
    label: 'In the past 12 months, has the business changed its name, or merged or consolidated with another organization?' },
  { id: 'tmhcc_acquired_entities_12m', section: 'basics', ...yesno,
    label: 'Did that include the business acquiring a subsidiary, affiliate or other company?',
    showIf: { q: 'mna_12m', eq: 'yes' } },
  { id: 'tmhcc_services_changed_12m', section: 'basics', ...yesno,
    label: 'In the past 12 months, has the business changed the kind of professional services it provides?' },
  { id: 'tmhcc_current_fy_end', section: 'basics', type: 'date',
    label: 'When does the current fiscal year end?',
    help: 'The fiscal year is the 12-month period the business uses for its accounts. For many businesses it is the calendar year, ending December 31.' },
  { id: 'tmhcc_gl_wanted', section: 'coverage', ...yesno,
    label: 'Do you also want general liability cover (injury and property damage claims) from Tokio Marine HCC?',
    help: 'General liability covers claims that the business caused bodily injury or property damage, or personal and advertising injury such as libel. It is separate from cyber cover.' },
  { id: 'tmhcc_gl_square_feet', section: 'basics', type: 'number',
    label: 'Total square footage of all locations the business owns or leases',
    showIf: { q: 'tmhcc_gl_wanted', eq: 'yes' } },
  { id: 'tmhcc_security_controls_changed_12m', section: 'devices', ...yesno,
    label: 'In the past 12 months, have there been any significant changes to the business’s security controls?',
    help: 'Security controls are the protections in place, such as MFA, backups, endpoint protection or firewalls, whether added, removed or replaced.' },
  { id: 'tmhcc_holds_private_info', section: 'data', ...yesno,
    label: 'Does the business hold or handle any information that can identify a person, on paper or electronically?',
    help: 'This is meant broadly: ID numbers, card or bank account numbers, driver’s licence numbers, PINs, usernames and passwords, health records and email addresses all count.' },
  { id: 'tmhcc_records_paper', section: 'data', type: 'number',
    label: 'About how many unique records of that kind are kept on paper?',
    showIf: { q: 'tmhcc_holds_private_info', eq: 'yes' } },
  { id: 'tmhcc_records_electronic', section: 'data', type: 'number',
    label: 'About how many unique records of that kind are kept electronically?',
    showIf: { q: 'tmhcc_holds_private_info', eq: 'yes' } },
  { id: 'tmhcc_cloud_storage', section: 'data', ...yesno,
    label: 'Does the business store data with a cloud provider?',
    help: 'For example Microsoft 365, Google Workspace, Dropbox, or Amazon Web Services.' },
  { id: 'tmhcc_cloud_provider', section: 'data', type: 'text',
    label: 'Cloud provider name (the one holding the most sensitive customer or employee records, if several)',
    showIf: { q: 'tmhcc_cloud_storage', eq: 'yes' } },
  { id: 'tmhcc_server_segregation', section: 'data', ...yesno,
    label: 'Are servers that hold sensitive information kept separate from the rest of the network?',
    help: 'Segregation means those servers sit on their own network segment, so a problem elsewhere cannot easily reach them.',
    showIf: { q: 'encryption_at_rest', eq: 'no' } },
  { id: 'tmhcc_role_based_access', section: 'data', ...yesno,
    label: 'Is access to systems given by job role, so people only reach what their role needs?',
    help: 'Role-based access control means permissions are attached to roles (for example "accounts payable") rather than granted person by person.',
    showIf: { q: 'encryption_at_rest', eq: 'no' } },
  { id: 'tmhcc_email_filter_addon', section: 'devices', ...yesno,
    label: 'Besides the filtering your email provider includes, do you use a separate email security product against phishing or ransomware?',
    showIf: { q: 'email_filtering', eq: 'yes' } },
  { id: 'tmhcc_email_filter_vendor', section: 'devices', type: 'text',
    label: 'Name of that email security product',
    showIf: { q: 'tmhcc_email_filter_addon', eq: 'yes' } },
  { id: 'tmhcc_backup_type', section: 'backups', type: 'choice',
    label: 'Which best describes where your backups go?',
    showIf: { q: 'backups_exist', eq: 'yes' },
    choices: [
      { v: 'local', label: 'A local backup (drive or device in the office)' },
      { v: 'network_drive', label: 'A network drive' },
      { v: 'tape', label: 'Tape' },
      { v: 'offsite', label: 'Off-site storage' },
      { v: 'cloud', label: 'A cloud backup service' },
      { v: 'other', label: 'Something else' },
    ] },
  { id: 'tmhcc_backup_type_other', section: 'backups', type: 'text', label: 'What kind of backup?',
    showIf: { q: 'tmhcc_backup_type', eq: 'other' } },
  { id: 'tmhcc_backup_provider', section: 'backups', type: 'text', label: 'Backup provider or product name',
    showIf: { q: 'backups_exist', eq: 'yes' } },
  { id: 'tmhcc_phishing_simulation', section: 'people', ...yesno,
    label: 'Does the training for staff with finance or accounting duties include simulated phishing emails?',
    help: 'A phishing simulation sends harmless fake phishing emails to staff to see who clicks, as part of training.' },
  { id: 'tmhcc_wire_transfers', section: 'vendors', ...yesno, label: 'Does the business send or receive wire transfers?' },
  { id: 'tmhcc_wire_request_form', section: 'vendors', ...yesno,
    label: 'Is there a standard form used to request a wire transfer?',
    showIf: { q: 'tmhcc_wire_transfers', eq: 'yes' } },
  { id: 'tmhcc_wire_written_authorization', section: 'vendors', ...yesno,
    label: 'Is there a set procedure for getting written approval before a wire transfer goes out?',
    showIf: { q: 'tmhcc_wire_transfers', eq: 'yes' } },
  { id: 'tmhcc_privacy_regulator_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has a government body taken action against or investigated the business over a possible privacy-law violation?' },
  { id: 'tmhcc_network_outage_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has the business’s network had any unplanned outage or interruption, for any reason?' },
  { id: 'tmhcc_fraud_loss_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has the business lost money to wire transfer fraud, phone (telecommunications) fraud or phishing fraud?' },
  { id: 'tmhcc_provider_outage_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has an IT service provider you rely on had an unplanned outage lasting more than 4 hours?' },
  { id: 'tmhcc_provider_outage_bi', section: 'history', ...yesno,
    label: 'Did that outage interrupt your business?',
    showIf: { q: 'tmhcc_provider_outage_12m', eq: 'yes' } },
  { id: 'tmhcc_professional_claims_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has anyone complained, made a written demand or sued over a mistake in, or failure to provide, the business’s professional services?' },
  { id: 'tmhcc_notified_all_12m', section: 'history', type: 'yesno_na',
    label: 'Have you already reported to Tokio Marine HCC every incident, loss, claim or demand from the past 12 months?',
    help: '"Not applicable" means there has been nothing to report.' },
  { id: 'tmhcc_gl_circumstances_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has the business learned of anything that might lead to a claim for bodily injury, property damage, or personal and advertising injury?',
    showIf: { q: 'tmhcc_gl_wanted', eq: 'yes' } },
  { id: 'tmhcc_gl_claims_12m', section: 'history', ...yesno,
    label: 'In the past 12 months, has anyone made a claim against the business for bodily injury, property damage, or personal and advertising injury?',
    showIf: { q: 'tmhcc_gl_wanted', eq: 'yes' } },
  { id: 'tmhcc_gl_notified_12m', section: 'history', type: 'yesno_na',
    label: 'Have you already reported every such injury or damage claim from the past 12 months to Tokio Marine HCC?',
    help: '"Not applicable" means there has been nothing to report.',
    showIf: { q: 'tmhcc_gl_wanted', eq: 'yes' } },
]

const ex = (id: string): string => {
  if (!TMHCC_EXTRAS.some(q => q.id === id)) throw new Error(`unknown tmhcc extra ${id}`)
  return id
}

export const tmhcc_teorna_2020: FormMap = {
  id: 'tmhcc_teorna_2020',
  carrier: "Tokio Marine HCC",
  title: "TechGuard Cyber Liability Insurance Renewal Application",
  formNumber: "TEO-RNA",
  edition: "5.2020",
  kind: 'renewal',
  sourceUrl: "https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/TechGuard_Renewal-Application_712020.pdf",
  recognize: {
    sha256: ['7b9682ede2844a1c38aa5c14e47d45dc113afb83062bd01561953ba8ecd1897a'],
    fieldSignature: ["TechGuard Cyber Liability Insurance Renewal Application", "website", "revenues_last_fiscal_year", "changed_nature_of_preofessional", "role_based_assignments", "how_frequently", "documentation_form", "extortion_demand"],
  },
  fillable: true,
  totalFields: 71,
  coverageNote: 'Signature, date and fax number are left for you. Some yes/no boxes are only filled when your answers settle them (for example a "no" to a 3-year question settles a 12-month one); the rest are listed on the answer sheet.',
  extraQuestions: TMHCC_EXTRAS,
  fills: [
    // 1. General information
    text('name', 'applicant_name'),
    text('address_1', 'address_street'),
    text('phone', 'phone'),
    text('city', 'address_city'),
    text('state', 'address_state'),
    text('zip', 'address_zip'),
    text('website', 'website_domains'),
    text('email', 'contact_email'),
    // LLC and nonprofit corporation go under "Other" with the form written in.
    state('legal_structure', 'legal_form', [
      [{ eq: 'sole_prop' }, 'individual'], [{ eq: 'corporation' }, 'corporation'], [{ eq: 'partnership' }, 'partnership'],
      [{ in: ['llc', 'nonprofit_corp', 'other'] }, 'other'],
    ]),
    { kind: 'compute', f: 'legal_structure_other', qs: ['legal_form'], out: 'text',
      fn: get => ({ llc: 'LLC', nonprofit_corp: 'Nonprofit corporation' } as Record<string, string>)[one(get('legal_form'))] ?? null },
    // 2. Changes in the past 12 months
    yn('merger_consolidation', ex('tmhcc_name_change_or_merger_12m'), { yes: 'yes', no: '6' }),
    yn('security_controls_changes', ex('tmhcc_security_controls_changed_12m'), YN),
    noElseExtra('acquired_subsidiaries', 'mna_12m', ex('tmhcc_acquired_entities_12m')),
    yn('changed_nature_of_preofessional', ex('tmhcc_services_changed_12m'), YN),
    // 3. Revenues
    fyPart('current_fiscal_month', 'month', 0),
    fyPart('current_fiscal_year', 'year', 0),
    fyPart('last_fiscal_month', 'month', 1),
    fyPart('last_fiscal_year', 'year', 1),
    text('revenues_current_fiscal_year', 'revenue_current_fy', 'currency'),
    text('revenues_last_fiscal_year', 'revenue_last_fy', 'currency'),
    // 4. Records
    yn('collect_sensitive_information', ex('tmhcc_holds_private_info'), YN),
    text('paper_records_count', ex('tmhcc_records_paper'), 'number'),
    text('electronic_records_counts', ex('tmhcc_records_electronic'), 'number'),
    yn('collect_biometric_information', 'biometric_data', { yes: 'yes', no: '2' }),
    // Form also requires confirmed legal compliance: our "no" implies its "no"; a "yes" is left for the visitor.
    yn('federal_state_local_foreing_laws', 'biometric_legal_review', { no: 'no' }),
    // 5. Information and network security
    { kind: 'compute', f: 'software_firewall_network', qs: ['antivirus', 'firewall'], out: 'state',
      fn: get => {
        const a = one(get('antivirus')), b = one(get('firewall'))
        if (a === 'yes' && b === 'yes') return 'yes'
        if (a === 'no' || b === 'no') return 'no'
        return null
      } },
    yn('use_cloud_provider', ex('tmhcc_cloud_storage'), YN),
    text('name_cloud_provider', ex('tmhcc_cloud_provider')),
    yn('encrypt_sensitive_confidential', 'encryption_at_rest', YN),
    gated('segregation_servers', 'encryption_at_rest', 'no', ex('tmhcc_server_segregation'), YN),
    gated('role_based_assignments', 'encryption_at_rest', 'no', ex('tmhcc_role_based_access'), YN),
    // 6. Ransomware controls
    yn('factor_authentication_network', 'mfa_remote_access', YN),
    // Ours covers every email sign-in; for hosted email every sign-in is remote, so both directions hold.
    yn('factor_authentication_email_accounts', 'mfa_email', YN),
    { kind: 'compute', f: 'system_endpoints', qs: ['edr_used', 'edr_all_endpoints'], out: 'state',
      fn: get => (one(get('edr_used')) === 'yes' && one(get('edr_all_endpoints')) === 'yes' ? 'yes' : null) },
    { kind: 'compute', f: 'name_ secure_provider', qs: ['edr_used', 'edr_vendor', 'edr_other'], out: 'text',
      fn: get => {
        if (one(get('edr_used')) !== 'yes') return null
        const v = get('edr_vendor')
        const picked = Array.isArray(v) ? v : v ? [v] : []
        const labels = picked.filter(x => x !== 'other').map(x => EDR_LABELS[x] ?? x)
        const other = one(get('edr_other'))
        if (picked.includes('other') && other) labels.push(other)
        return labels.length ? labels.join(', ') : null
      } },
    noElseExtra('email_filtering_solution', 'email_filtering', ex('tmhcc_email_filter_addon')),
    text('name_filtering _provider', ex('tmhcc_email_filter_vendor')),
    yn('solution_for_critical_data', 'backups_exist', YN),
    // Continuous backup runs at least daily, so it ticks "Daily". "Less often than monthly" ticks nothing.
    state('how_frequently', 'backup_frequency', [
      [{ in: ['continuous', 'daily'] }, 'daily'], [{ eq: 'weekly' }, 'weekly'], [{ eq: 'monthly' }, 'monthly'],
    ]),
    state('best_describe_backup_solution', ex('tmhcc_backup_type'), [
      [{ eq: 'local' }, 'local backup'], [{ eq: 'network_drive' }, 'network drive'], [{ eq: 'tape' }, 'tape backup'],
      [{ eq: 'offsite' }, 'off site storage'], [{ eq: 'cloud' }, 'cloud backup'], [{ eq: 'other' }, 'other'],
    ]),
    { kind: 'text', f: 'backup_other_name', q: ex('tmhcc_backup_type_other'), when: { q: 'tmhcc_backup_type', eq: 'other' } },
    text('list_backup_provider', ex('tmhcc_backup_provider')),
    yn('malware_ransomware_attack', 'backup_separated', { yes: 'yes', no: '2' }),
    // 7. Phishing controls
    yn('social_engineering_training', 'fundstransfer_training', { yes: 'yes' }), // yes-only: ours adds "at least yearly"
    yn('phishing_simulation', ex('tmhcc_phishing_simulation'), YN),
    yn('send_receive_wire_transfer', ex('tmhcc_wire_transfers'), YN),
    gated('documentation_form', 'tmhcc_wire_transfers', 'yes', ex('tmhcc_wire_request_form'), YN),
    gated('wire_transfers', 'tmhcc_wire_transfers', 'yes', ex('tmhcc_wire_written_authorization'), YN),
    gated('authority_protocol', 'tmhcc_wire_transfers', 'yes', 'dual_approval_wire', { yes: 'yes' }), // yes-only
    gated('confirming_protocol', 'tmhcc_wire_transfers', 'yes', 'fundstransfer_oob_verify', { no: 'no' }), // no-only
    gated('protocol_confirming_vendor', 'tmhcc_wire_transfers', 'yes', 'vendor_bank_change_verify', { no: 'no' }), // no-only
    // 8. Loss history (past 12 months)
    noIfAllNo('applicants_network', ['claims_3y', 'media_complaints_3y']),
    yn('privacy_regulatory_proceedings', ex('tmhcc_privacy_regulator_12m'), YN),
    noIfAllNo('breach_notification', ['cyber_incident_3y']),
    noIfAllNo('extortion_demand', ['cyber_incident_3y']),
    yn('network_outage', ex('tmhcc_network_outage_12m'), YN),
    noIfAllNo('property_damage_business_interruption', ['cyber_incident_3y']),
    yn('telecommunications_fraud_phishing', ex('tmhcc_fraud_loss_12m'), YN),
    yn('provider_interruption_longer_than_4hrs', ex('tmhcc_provider_outage_12m'), YN),
    gated('provider_interruption_longer_than_4hrs_explain', 'tmhcc_provider_outage_12m', 'yes', ex('tmhcc_provider_outage_bi'), YN),
    yn('any_wrongful_act_error_or_omission', ex('tmhcc_professional_claims_12m'), YN),
    yn('claims_reported_to_tokio_marine', ex('tmhcc_notified_all_12m'), { yes: 'yes', no: 'no', na: 'na' }),
    // 9. General liability loss history (only if general liability is wanted)
    gated('any_bodily_injury_property_damage', 'tmhcc_gl_wanted', 'yes', ex('tmhcc_gl_circumstances_12m'), YN),
    gated('advertising_injury', 'tmhcc_gl_wanted', 'yes', ex('tmhcc_gl_claims_12m'), YN),
    gated('claims_reported_to_tokio_marine_hcc', 'tmhcc_gl_wanted', 'yes', ex('tmhcc_gl_notified_12m'), { yes: 'yes', no: 'no', na: 'na' }),
    // Signature block: printed name and title only.
    text('print_name', 'signer_name'),
    text('title', 'signer_title'),
  ],
  sheet: [
    s('1', 'applicant_name'), s('1', 'address_street'), s('1', 'address_city'), s('1', 'address_state'), s('1', 'address_zip'),
    s('1', 'phone'), s('1', 'website_domains'), s('1', 'contact_email'), s('1', 'legal_form'),
    s('1', 'tmhcc_gl_wanted', 'square footage is only needed for general liability'), s('1', 'tmhcc_gl_square_feet'),
    s('2a', 'tmhcc_name_change_or_merger_12m'),
    s('2b', 'tmhcc_security_controls_changed_12m'),
    s('2c', 'mna_12m'), s('2c', 'tmhcc_acquired_entities_12m'),
    s('2d', 'tmhcc_services_changed_12m'),
    s('3', 'tmhcc_current_fy_end'), s('3', 'revenue_current_fy'), s('3', 'revenue_last_fy'),
    s('4a', 'tmhcc_holds_private_info'), s('4a', 'tmhcc_records_paper'), s('4a', 'tmhcc_records_electronic'),
    s('4b', 'biometric_data'), s('4b', 'biometric_legal_review', 'form also asks that compliance with the law was confirmed'),
    s('5a', 'antivirus'), s('5a', 'firewall'),
    s('5b', 'tmhcc_cloud_storage'), s('5b', 'tmhcc_cloud_provider'),
    s('5c', 'encryption_at_rest'), s('5c(1)', 'tmhcc_server_segregation'), s('5c(2)', 'tmhcc_role_based_access'),
    s('6a', 'mfa_remote_access'), s('6b', 'mfa_email'),
    s('6c', 'edr_used', 'form also accepts next-generation antivirus'), s('6c', 'edr_all_endpoints'), s('6c', 'edr_vendor'),
    s('6d', 'email_filtering'), s('6d', 'tmhcc_email_filter_addon'), s('6d', 'tmhcc_email_filter_vendor'),
    s('6e', 'backups_exist'), s('6e(1)', 'backup_frequency'), s('6e(2)', 'tmhcc_backup_type'), s('6e(2)', 'tmhcc_backup_type_other'),
    s('6e(3)', 'tmhcc_backup_provider'), s('6e(4)', 'backup_separated'),
    s('7a', 'fundstransfer_training', 'form asks about staff with finance or accounting duties'), s('7a', 'tmhcc_phishing_simulation'),
    s('7b', 'tmhcc_wire_transfers'), s('7b(1)', 'tmhcc_wire_request_form'), s('7b(2)', 'tmhcc_wire_written_authorization'),
    s('7b(3)', 'dual_approval_wire', 'form asks about a separation-of-authority procedure'),
    s('7b(4)', 'fundstransfer_oob_verify', 'form asks for a phone call to a number already on file'),
    s('7b(5)', 'vendor_bank_change_verify', 'form also covers changes to contact details and mailing addresses, by phone'),
    s('8a(1)', 'claims_3y', 'form asks about the past 12 months'), s('8a(1)', 'media_complaints_3y', 'form asks about the past 12 months'),
    s('8a(2)', 'tmhcc_privacy_regulator_12m'),
    s('8a(3)', 'cyber_incident_3y', 'form: notified anyone of a breach, past 12 months'),
    s('8a(4)', 'cyber_incident_3y', 'form: extortion demand or threat, past 12 months'),
    s('8a(5)', 'tmhcc_network_outage_12m'),
    s('8a(6)', 'cyber_incident_3y', 'form: damage or business-interruption loss from a cyber attack, past 12 months'),
    s('8a(7)', 'tmhcc_fraud_loss_12m'),
    s('8b', 'tmhcc_provider_outage_12m'), s('8b', 'tmhcc_provider_outage_bi'),
    s('8c', 'tmhcc_professional_claims_12m'),
    s('8d', 'tmhcc_notified_all_12m'),
    s('9a', 'tmhcc_gl_circumstances_12m'), s('9b', 'tmhcc_gl_claims_12m'), s('9c', 'tmhcc_gl_notified_12m'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}

