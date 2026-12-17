// CFC - Cyber Large Corporate (US) Insurance Application Form, v21. No printed form number;
// footer (c) 1999-2019.
// Field listing: research/pdf-fields/cfc-cyber-large-application-us-v21.json
//
// Fills 133 of 134 fields. Left blank on purpose: the signature date ("Date", page 8). The
// signature box is a signature field and is not counted.
//
// Field names were checked against the printed labels by page position (pdftotext -bbox against
// the widget rects). Things that do not match their names:
// - 6.17 controls grid, fourth row: the field named "Security_information" is the printed EMAIL
//   FILTERING box and the field named "Email_filtering" is the printed SIEM box.
// - 8.1(c) business continuity plan: the LEFT box (under the printed "Yes") has on-state "No" and
//   the right box (under "No") has on-state "Yes". We tick the box under the printed answer, so a
//   "yes" answer sets state "No". Every other Yes/No pair has Yes on the left, as printed.
//
// Judgement calls:
// - 1.1 address: street on the first line; city, state, ZIP and "USA" on the second.
// - 1.2 "Date established (MM/DD/YYYY)" gets the year only; we ask for the year.
// - 1.5 revenue table: "Total" rows come from revenue_last_fy, revenue_current_fy and
//   revenue_next_12m (the form says "next FY"). Domestic / other-territory rows are worked out from
//   each total and pct_revenue_foreign, rounded to whole dollars; the same share is used for all
//   three years. The profit row has its own three questions.
// - 3.1 unique records by data type: one number question per printed row.
// - 3.3 "sensitive data encrypted on portable devices": Yes only when laptops/portable drives
//   (encryption_endpoints) AND phones/tablets (encryption_mobile, or "not applicable") are
//   encrypted; No when either is not; otherwise blank.
// - 5.2(b) desktops and laptops: a new count; markel_workstation_count leaves out laptops.
// - 5.6(b) share of IT budget spent on security: axis_security_budget / axis_it_budget, as a
//   whole percent.
// - 6.10 endpoint protection product(s) is a new free-text question; 6.11 EDR product(s) is written
//   from edr_vendor (plus edr_other). 6.12 EDR coverage is "100" when edr_all_endpoints is yes and
//   "0" when edr_used is no; otherwise blank (no question asks for the exact share across both
//   servers and workstations).
// - 6.9 non-IT users with admin rights <- atbay_workstation_admin ("every employee" = Yes).
// - 6.7 MFA for cloud resources holding sensitive data <- markel_mfa_cloud (every cloud service).
// - 6.17 controls grid: the same existing questions as CFC's combined form's checklist, plus
//   phishing training (any phishing_training_frequency other than "never"), SPF/DKIM from
//   tmhcc_email_auth, PAM from atbay_pam, email filtering, SIEM (any atbay_siem "yes"), and a new
//   yes/no for next-generation firewalls.
// - 7.5 "all high and critical recommendations from your most recent security tests implemented"
//   <- phly_assessment_recs_done; 7.9 assessments in the last 12 months <-
//   phly_security_assessment_detail.
// - 8.1 "fully documented and tested" plans: (a) Yes when incident_response_plan is yes and
//   trv_plans_tested is yes; No when there is no plan or it is not tested. (b) and (c) the same
//   from bcp_drp_plan / bcp_drp_tested (our question covers both kinds of plan).
// - 8.6 backup process <- axis_rsw_backup_overview; 8.8 restore testing <- corvus_dr_test_frequency;
//   8.9 MFA on backups <- trv_mfa_admin_backup.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { QUESTIONS } from '../questions'
import { cfc_control_products, cfc_more_controls, cfc_security_lead_years, cfc_security_standards } from './cfc_combined_usa'
import { check, s, sHas, state, text, yn } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const yesno = { type: 'yesno' as const }

// ---------------------------------------------------------------- new questions
export const cfc_profit_last_fy: Question = {
  id: 'cfc_profit_last_fy', section: 'basics', type: 'currency',
  label: 'Profit (or loss) for the most recent complete fiscal year',
  help: 'Net profit after all costs. Enter a loss as a negative number, for example -50000.',
}
export const cfc_profit_current_fy: Question = {
  id: 'cfc_profit_current_fy', section: 'basics', type: 'currency',
  label: 'Expected profit (or loss) for the current fiscal year',
  help: 'An estimate. Enter a loss as a negative number.',
}
export const cfc_profit_next_fy: Question = {
  id: 'cfc_profit_next_fy', section: 'basics', type: 'currency',
  label: 'Expected profit (or loss) for the next fiscal year',
  help: 'An estimate. Enter a loss as a negative number.',
}
export const cfc_pct_direct_sales: Question = {
  id: 'cfc_pct_direct_sales', section: 'basics', type: 'percent',
  label: 'Share of revenue from selling directly to customers (%)',
  help: 'Direct means you sell to the end customer yourself rather than through resellers or distributors.',
}
export const cfc_pct_subscription: Question = {
  id: 'cfc_pct_subscription', section: 'basics', type: 'percent',
  label: 'Share of revenue from contracts or subscriptions (%)',
  help: 'Revenue that comes from ongoing agreements, such as service contracts or monthly subscriptions, rather than one-off sales.',
}
export const cfc_pct_customers_us: Question = {
  id: 'cfc_pct_customers_us', section: 'basics', type: 'percent',
  label: 'Share of your customers who are based in the United States (%)',
}

const RECORD_TYPES: Array<[string, string, string]> = [
  ['name', 'Unique_records_name', 'names'],
  ['email', 'Unique_records_email', 'email addresses'],
  ['passport', 'Unique_records_passport', 'passport numbers'],
  ['medical', 'Unique_records_medical', 'medical records'],
  ['ssn', 'Unique_records_social', 'Social Security numbers'],
  ['financial', 'Unique_records_financial', 'financial information (such as bank account details)'],
  ['card', 'Unique_records_paymentcard', 'payment card numbers'],
  ['biometric', 'Unique_biometric_information', 'biometric information (such as fingerprints or face scans)'],
]
export const cfc_records: Question[] = RECORD_TYPES.map(([k, , what]) => ({
  id: `cfc_records_${k}`, section: 'data', type: 'number',
  label: `About how many different people’s ${what} do you hold?`,
  help: 'Count each person once. Include records kept for you by outside providers. Enter 0 if none.',
}))

export const cfc_encryption_approach: Question = {
  id: 'cfc_encryption_approach', section: 'data', type: 'textarea',
  label: 'Describe how you encrypt sensitive and confidential data you are responsible for',
  help: 'For example where data is encrypted (servers, databases, laptops, email, backups) and what tools are used.',
}
export const cfc_outsourcing_breach_indemnity: Question = {
  id: 'cfc_outsourcing_breach_indemnity', section: 'vendors', ...yesno,
  label: 'Do all your outsourcing contracts make the provider fully compensate you (indemnify you) if they cause a breach of confidential data?',
  help: 'An indemnity clause means the provider must pay your costs and losses that result from their failure.',
}

const APP_COLS: Array<[string, string, string]> = [
  ['name', 'Application_name', 'name'],
  ['purpose', 'Description', 'what business process it supports'],
  ['vendor', 'Vendor', 'who makes or supplies it'],
  ['host', 'Host', 'where it is hosted (for example your own servers, or the supplier’s cloud)'],
  ['outage', 'Outage_impact', 'estimated cost if it were unavailable for 24 hours, including extra staff costs and lost profit'],
]
const ORD = ['', 'Most', 'Second most', 'Third most']
export const cfc_apps: Question[] = [1, 2, 3].flatMap(i => APP_COLS.map(([k, , what]): Question => ({
  id: `cfc_app${i}_${k}`, section: 'devices', type: 'text',
  label: `${ORD[i]} critical business application: ${what}`,
  ...(k === 'name' ? {} : { showIf: { q: `cfc_app${i}_name`, answered: true as const } }),
})))

export const cfc_it_overview: Question = {
  id: 'cfc_it_overview', section: 'devices', type: 'textarea',
  label: 'Give a short overview of your IT set-up, including whether it is mostly on your own premises or in the cloud',
}
export const cfc_computer_count: Question = {
  id: 'cfc_computer_count', section: 'devices', type: 'number',
  label: 'About how many desktop and laptop computers are on your network?',
}
export const cfc_it_projects: Question = {
  id: 'cfc_it_projects', section: 'devices', type: 'textarea',
  label: 'Major IT system changes or migrations in the last year, and any planned for the next 12 months',
  help: 'For example moving email or servers to the cloud, or replacing a main business system.',
}
export const cfc_security_lead_board: Question = {
  id: 'cfc_security_lead_board', section: 'people', ...yesno,
  label: 'Does the person responsible for IT security have board-level responsibility?',
  help: 'Board level means they sit on, or report directly to, the board of directors or the owners.',
}
export const cfc_soc_details: Question = {
  id: 'cfc_soc_details', section: 'devices', type: 'textarea',
  label: 'Describe any security operations centre (SOC): its hours, and whether it is your own team or an outside provider',
  help: 'A SOC is a team that watches for security events, manages weaknesses and responds to incidents.',
}
export const cfc_av_products: Question = {
  id: 'cfc_av_products', section: 'devices', type: 'text',
  label: 'Which endpoint protection (antivirus) product(s) do you use?',
  help: 'The product names, for example "Microsoft Defender Antivirus".',
}
export const cfc_edr_monitoring: Question = {
  id: 'cfc_edr_monitoring', section: 'devices', type: 'choice',
  label: 'Who watches the alerts from your EDR tool?',
  help: 'EDR is endpoint detection and response software. An outside managed service is often called MDR.',
  choices: c([['internal', 'Our own staff'], ['external', 'An outside managed service'], ['both', 'Both'], ['no_edr', 'We do not use EDR']]),
}
export const cfc_lateral_movement: Question = {
  id: 'cfc_lateral_movement', section: 'devices', type: 'textarea',
  label: 'Describe any controls that stop an attacker moving from one part of your network to another',
  help: 'For example network segmentation (separate network zones) or limits on Remote Desktop (RDP) use.',
}
export const cfc_ngfw: Question = {
  id: 'cfc_ngfw', section: 'devices', ...yesno,
  label: 'Do you use next-generation firewalls?',
  help: 'A next-generation firewall also inspects the content of traffic and the applications using it, not just addresses and ports.',
}
const FREQ = c([['continuous', 'Continuously'], ['monthly', 'Monthly or more often'], ['quarterly', 'Quarterly'],
  ['twice_yearly', 'Twice a year'], ['annually', 'Once a year'], ['less', 'Less than once a year'], ['never', 'Never']])
export const cfc_scan_external_freq: Question = {
  id: 'cfc_scan_external_freq', section: 'devices', type: 'choice', choices: FREQ,
  label: 'How often do you scan the outside edge of your network (what can be reached from the internet) for vulnerabilities?',
  help: 'A vulnerability scan is an automated check for known security weaknesses.',
}
export const cfc_scan_internal_freq: Question = {
  id: 'cfc_scan_internal_freq', section: 'devices', type: 'choice', choices: FREQ,
  label: 'How often do you scan your internal network for vulnerabilities?',
}
export const cfc_pen_test_freq: Question = {
  id: 'cfc_pen_test_freq', section: 'devices', type: 'choice', choices: FREQ,
  label: 'How often is your network penetration-tested?',
  help: 'A penetration test is a controlled attempt by security specialists to break in.',
}
export const cfc_pci_cert_details: Question = {
  id: 'cfc_pci_cert_details', section: 'data', type: 'text',
  label: 'Date of your PCI certification and the name of the assessor (QSA) who certified it',
  help: 'A QSA (Qualified Security Assessor) is a firm approved by the card industry to assess PCI DSS compliance.',
  showIf: { q: 'pci_compliant', eq: 'yes' },
}
export const cfc_ransomware_tabletop_12m: Question = {
  id: 'cfc_ransomware_tabletop_12m', section: 'backups', ...yesno,
  label: 'In the last 12 months, have you run a practice session (tabletop exercise) on how you would respond to ransomware?',
  help: 'A tabletop exercise is a walk-through, around a table or on a call, of what each person would do in a real attack.',
}
export const cfc_dr_facility: Question = {
  id: 'cfc_dr_facility', section: 'backups', ...yesno,
  label: 'Do you have a disaster recovery facility for all your critical systems and data?',
  help: 'A separate site or cloud environment where critical systems can be brought back up if the main one fails.',
}
export const cfc_dr_setup: Question = {
  id: 'cfc_dr_setup', section: 'backups', type: 'textarea',
  label: 'Describe, at a high level, how your disaster recovery systems are set up',
}
export const cfc_rto_rpo: Question = {
  id: 'cfc_rto_rpo', section: 'backups', type: 'text',
  label: 'Recovery time objective (RTO) and recovery point objective (RPO) for your most critical systems',
  help: 'RTO is the target time to get a system working again. RPO is the most data, measured in time, you accept losing (for example "4 hours" means data from up to 4 hours before the outage could be lost).',
}
export const cfc_major_outages_5y: Question = {
  id: 'cfc_major_outages_5y', section: 'history', type: 'textarea',
  label: 'In the last 5 years, any systems outage that lasted more than 5 hours and cost more than about $50,000: describe each',
  help: 'Leave blank if none.',
}
export const cfc_breach_500_5y: Question = {
  id: 'cfc_breach_500_5y', section: 'history', ...yesno,
  label: 'In the last 5 years, has the business had a data breach involving more than 500 records?',
}
export const cfc_regulator_ever: Question = {
  id: 'cfc_regulator_ever', section: 'history', ...yesno,
  label: 'Has the business ever been investigated, or faced action, by a government or industry regulator over how it handles or protects data?',
  help: 'For example an inquiry by a state Attorney General, a federal agency, or a data protection authority.',
}
export const cfc_claims_details: Question = {
  id: 'cfc_claims_details', section: 'history', type: 'textarea',
  label: 'For any breach, investigation, claim or circumstance mentioned above: what happened, dates, amounts paid or claimed, and where it stands now',
}

// ---------------------------------------------------------------- helpers
const num = (v: AnswerValue | undefined): number | null => {
  if (typeof v !== 'string') return null
  const t = v.replace(/[$,%\s]/g, '')
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null
}
const money = (n: number): string => {
  const r = Math.round(n)
  return (r < 0 ? '-' : '') + String(Math.abs(r)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** Domestic or other-territory revenue: a total times the US / non-US share. */
const revenueSplit = (f: string, totalQ: string, part: 'us' | 'other'): Fill => ({
  kind: 'compute', f, qs: [totalQ, 'pct_revenue_foreign'], out: 'text',
  fn: get => {
    const total = num(get(totalQ))
    const pct = num(get('pct_revenue_foreign'))
    if (total == null || pct == null || pct < 0 || pct > 100) return null
    return money(part === 'us' ? total * (100 - pct) / 100 : total * pct / 100)
  },
})

/** "Fully documented and tested" from a plan question and a tested question. */
const planTested = (f: string, planQ: string, testedQ: string, states = { yes: 'Yes', no: 'No' }): Fill => ({
  kind: 'compute', f, qs: [planQ, testedQ], out: 'state',
  fn: get => {
    const p = get(planQ), t = get(testedQ)
    if (p === 'no') return states.no
    if (p === 'yes' && t === 'yes') return states.yes
    if (p === 'yes' && t === 'no') return states.no
    return null
  },
})

const EDR_CHOICES = QUESTIONS.find(q => q.id === 'edr_vendor')?.choices ?? []

export const cfc_large_v21: FormMap = {
  id: 'cfc_large_v21',
  carrier: 'CFC',
  title: 'Cyber Large Corporate (US) Insurance Application Form',
  formNumber: '(not shown)',
  edition: 'v21; (c) 1999-2019',
  kind: 'new_business',
  sourceUrl: 'https://www.cfc.com/media/4570/cyber-large-application-us-v21.pdf',
  recognize: {
    sha256: ['81f05740a487a5272ff27ab58cf4e103552f65ea421b621f0510ba7b3bb139c8'],
    fieldSignature: ['CompanyName007', 'Estimate_curent_FY_1', 'Domiciled_in_US', 'Unique_records_passport', 'Outage_impact_3',
      'Board_responsibility', 'Windows_XP', 'Custom_threat_management', 'Ransomware_tabletop', 'Further_info_claims'],
  },
  fillable: true,
  totalFields: 134,
  coverageNote: 'The signature date is left blank for the signer. Domestic and other-territory revenue are worked out from your totals and your share of revenue from outside the US; check them before you sign.',
  fills: [
    // 1.1 - 1.5 Company details
    text('CompanyName007', 'applicant_name'),
    text('Address', 'address_street'),
    {
      kind: 'compute', f: 'Address2', qs: ['address_city', 'address_state', 'address_zip'], out: 'text',
      fn: get => {
        const p = (id: string) => String(get(id) ?? '').trim()
        const line = [p('address_city'), [p('address_state'), p('address_zip')].filter(Boolean).join(' ')].filter(Boolean).join(', ')
        return line ? line + ', USA' : null
      },
    },
    text('Date_established', 'year_established', 'year'),
    text('Employees', 'employee_count', 'number'),
    text('Website_address', 'website_domains'),
    text('Financial_year_end', 'bzl659_revenue_period_end', 'date'),
    revenueSplit('Last_complete_FY_1', 'revenue_last_fy', 'us'),
    revenueSplit('Last_complete_FY_2', 'revenue_last_fy', 'other'),
    text('Last_complete_FY_3', 'revenue_last_fy', 'currency'),
    text('Last_complete_FY_4', 'cfc_profit_last_fy', 'currency'),
    revenueSplit('Estimate_curent_FY_1', 'revenue_current_fy', 'us'),
    revenueSplit('Estimate_current_FY_2', 'revenue_current_fy', 'other'),
    text('Estimate_current_FY_3', 'revenue_current_fy', 'currency'),
    text('Estimate_current_FY_4', 'cfc_profit_current_fy', 'currency'),
    revenueSplit('Estimate_next_FY_1', 'revenue_next_12m', 'us'),
    revenueSplit('Estimate_next_FY_2', 'revenue_next_12m', 'other'),
    text('Estimate_next_FY_3', 'revenue_next_12m', 'currency'),
    text('Estimate_next_FY_4', 'cfc_profit_next_fy', 'currency'),
    // Primary contact
    text('Contact_name_9', 'contact_name'),
    text('Position', 'contact_title'),
    text('Email_address', 'contact_email'),
    text('Telephone', 'contact_phone'),
    // 2 Activities
    text('Describe_products_and_services', 'business_description'),
    text('Direct_to_customer', 'cfc_pct_direct_sales', 'percent'),
    text('Contract_subscription_basis', 'cfc_pct_subscription', 'percent'),
    text('Online_sales', 'pct_revenue_online', 'percent'),
    text('Domiciled_in_US', 'cfc_pct_customers_us', 'percent'),
    // 3 Data storage
    ...RECORD_TYPES.map(([k, f]) => text(f, `cfc_records_${k}`, 'number')),
    text('Sensitive_data_encryption', 'cfc_encryption_approach'),
    {
      kind: 'compute', f: 'Portable_device_encryption', qs: ['encryption_endpoints', 'encryption_mobile'], out: 'state',
      fn: get => {
        const e = get('encryption_endpoints'), m = get('encryption_mobile')
        if (e === 'no' || m === 'no') return 'No'
        if (e === 'yes' && (m === 'yes' || m === 'na')) return 'Yes'
        return null
      },
    },
    yn('Outsourcing_contracts', 'cfc_outsourcing_breach_indemnity'),
    // 4.1 Critical applications
    ...[1, 2, 3].flatMap(i => APP_COLS.map(([k, f]) => text(`${f}_${i}`, `cfc_app${i}_${k}`))),
    // 5 IT infrastructure & resourcing
    text('IT_infrastructure', 'cfc_it_overview'),
    text('Servers', 'markel_server_count', 'number'),
    text('Desktops', 'cfc_computer_count', 'number'),
    text('IT_system_implementations', 'cfc_it_projects'),
    text('IT_security_role', 'tmhcc_security_contact_title'),
    text('IT_security_name', 'security_contact_name'),
    text('IT_security_email', 'security_contact_email'),
    yn('Board_responsibility', 'cfc_security_lead_board'),
    text('Years_in_role', 'cfc_security_lead_years', 'int'),
    text('IT_budget', 'axis_it_budget', 'currency'),
    {
      kind: 'compute', f: 'IT_security_percentage', qs: ['axis_security_budget', 'axis_it_budget'], out: 'text',
      fn: get => {
        const sec = num(get('axis_security_budget')), it = num(get('axis_it_budget'))
        if (sec == null || it == null || it <= 0 || sec < 0 || sec > it) return null
        return String(Math.round(sec / it * 100))
      },
    },
    text('IT_employees', 'tmhcc_it_staff_count', 'int'),
    text('IT_security_employees', 'tmhcc_it_security_staff_count', 'int'),
    text('Security_operations_centre', 'cfc_soc_details'),
    // 6 Cyber security controls
    yn('Information_security_policy', 'written_security_policies'),
    text('Patch_management', 'axis_rsw_vuln_process'),
    text('Target_time', 'axis_rsw_critical_patch_target', 'label'),
    yn('Windows_XP', 'eol_software'),
    text('Compensating_controls', 'axis_rsw_eol_plan'),
    yn('Multi_factor_network', 'mfa_remote_access'),
    yn('Multi_factor_email', 'mfa_email'),
    yn('Multi_factor_data', 'markel_mfa_cloud'),
    text('Privileged_user_accounts', 'corvus_priv_controls', 'label'),
    state('Non_IT_users', 'atbay_workstation_admin', [[{ eq: 'all_users' }, 'Yes'], [{ in: ['it_only_shared', 'it_only_separate'] }, 'No']]),
    text('Endpoint_protection', 'cfc_av_products'),
    {
      kind: 'compute', f: 'Endpoint_protection_response', qs: ['edr_vendor', 'edr_other'], out: 'text',
      fn: get => {
        const v = get('edr_vendor')
        const picked = Array.isArray(v) ? v : v ? [v] : []
        const names = picked.filter(x => x !== 'other').map(x => EDR_CHOICES.find(ch => ch.v === x)?.label ?? x)
        const other = String(get('edr_other') ?? '').trim()
        if (picked.includes('other') && other) names.push(other)
        return names.length ? names.join(', ') : null
      },
    },
    {
      kind: 'compute', f: 'EDR_percentage', qs: ['edr_used', 'edr_all_endpoints'], out: 'text',
      fn: get => get('edr_used') === 'no' ? '0' : get('edr_used') === 'yes' && get('edr_all_endpoints') === 'yes' ? '100' : null,
    },
    text('Monitored_internally', 'cfc_edr_monitoring', 'label'),
    text('Limit_lateral_movement', 'cfc_lateral_movement'),
    text('Internationally_recognised_standards', 'cfc_security_standards'),
    text('Simulated_phishing_attacks', 'phishing_training_frequency', 'label'),
    // 6.17 controls grid (row by row, as printed)
    check('Employee_phishing_training', 'phishing_training_frequency', { in: ['ad_hoc', 'annually', 'semiannually', 'quarterly', 'monthly'] }),
    check('Application_whitelisting', 'cfc_more_controls', { has: 'allowlisting' }),
    check('Asset_inventory', 'tmhcc_asset_inventory', 'yes'),
    check('SPF', 'tmhcc_email_auth', { has: 'spf' }),
    check('Database_encryption', 'encryption_at_rest', 'yes'),
    check('Data_loss_prevention', 'atbay_dlp', 'yes'),
    check('DDOS_mitigation', 'cfc_more_controls', { has: 'ddos' }),
    check('DMARC', 'tmhcc_email_auth', { has: 'dmarc' }),
    check('DNS_filtering', 'tmhcc_protective_dns', 'yes'),
    check('Privileged_access_management', 'atbay_pam', { in: ['credentials', 'credentials_and_monitoring'] }),
    check('Incident_response_plan', 'incident_response_plan', 'yes'),
    check('DKIM', 'tmhcc_email_auth', { has: 'dkim' }),
    check('Intrusion_detection_system', 'ids_ips', 'yes'),
    check('Security_information', 'email_filtering', 'yes'), // printed "Email Filtering" box
    check('Next_generation', 'cfc_ngfw', 'yes'),
    check('Email_filtering', 'atbay_siem', { in: ['yes_90_100', 'yes_75_90', 'yes_under_75'] }), // printed SIEM box
    check('Two_factor_authentication', 'mfa_remote_access', 'yes'),
    check('Custom_threat_management', 'cfc_more_controls', { has: 'threat_intel' }),
    check('Web_application', 'cfc_more_controls', { has: 'waf' }),
    check('Web_content_filtering', 'atbay_web_gateway', 'yes'),
    text('Name_of_service_providers', 'cfc_control_products'),
    // 7 Assessments
    text('Network_perimeter', 'cfc_scan_external_freq', 'label'),
    text('Internal_network_scan', 'cfc_scan_internal_freq', 'label'),
    text('Scheduled_scans', 'bzl765_vuln_scan_pct', 'percent'),
    text('Penetration_testing_infrastructure', 'cfc_pen_test_freq', 'label'),
    yn('Critical_security_recommendations', 'phly_assessment_recs_done'),
    yn('PCI_complaint', 'pci_compliant'),
    text('PCI_version', 'trv_pc_pci_version'),
    text('PCI_certification', 'cfc_pci_cert_details'),
    text('Audits', 'phly_security_assessment_detail'),
    // 8 Backup and recovery
    planTested('Cyber_incident', 'incident_response_plan', 'trv_plans_tested'),
    planTested('Disaster_recovery', 'bcp_drp_plan', 'bcp_drp_tested'),
    planTested('Business_continuity', 'bcp_drp_plan', 'bcp_drp_tested', { yes: 'No', no: 'Yes' }), // states swapped in the PDF
    yn('Ransomware_tabletop', 'cfc_ransomware_tabletop_12m'),
    yn('Disaster_recovery_facility', 'cfc_dr_facility'),
    text('Disaster_recovery_systems', 'cfc_dr_setup'),
    text('RTO_RPO', 'cfc_rto_rpo'),
    text('backup_process', 'axis_rsw_backup_overview'),
    yn('Backups', 'backup_separated'),
    text('Restoration', 'corvus_dr_test_frequency', 'label'),
    yn('Infrastructure_backup', 'trv_mfa_admin_backup'),
    // 9 Claims experience
    text('Claims_experience', 'cfc_major_outages_5y'),
    yn('Data_breach', 'cfc_breach_500_5y'),
    yn('Investigated', 'cfc_regulator_ever'),
    yn('Aware_claims', 'known_circumstances'),
    text('Further_info_claims', 'cfc_claims_details'),
    // Important notice (printed name and position only)
    text('Contact_name_2', 'signer_name'),
    text('Position_2', 'signer_title'),
  ],
  sheet: [
    s('1.1', 'applicant_name'), s('1.1', 'address_street', 'with state, ZIP and country'), s('1.1', 'address_city'),
    s('1.1', 'address_state'), s('1.1', 'address_zip'),
    s('1.2', 'year_established', 'the form asks for a full date'),
    s('1.3', 'employee_count'), s('1.3', 'website_domains'),
    s('1.4', 'bzl659_revenue_period_end', 'financial year end'),
    s('1.5', 'revenue_last_fy', 'total, last complete year'), s('1.5', 'revenue_current_fy', 'total, current year estimate'),
    s('1.5', 'revenue_next_12m', 'total, next year estimate'),
    s('1.5', 'pct_revenue_foreign', 'used to split each total into domestic and other-territory revenue'),
    s('1.5', 'cfc_profit_last_fy'), s('1.5', 'cfc_profit_current_fy'), s('1.5', 'cfc_profit_next_fy'),
    s('Primary contact', 'contact_name'), s('Primary contact', 'contact_title'),
    s('Primary contact', 'contact_email'), s('Primary contact', 'contact_phone'),
    s('2.1', 'business_description', 'products and services'),
    s('2.2', 'cfc_pct_direct_sales'), s('2.2', 'cfc_pct_subscription'), s('2.2', 'pct_revenue_online', 'sales made online'),
    s('2.3', 'cfc_pct_customers_us'),
    ...RECORD_TYPES.map(([k]) => s('3.1', `cfc_records_${k}`)),
    s('3.2', 'cfc_encryption_approach'),
    s('3.3', 'encryption_endpoints', 'yes only if portable devices are all encrypted'), s('3.3', 'encryption_mobile'),
    s('3.4', 'cfc_outsourcing_breach_indemnity'),
    ...[1, 2, 3].flatMap(i => APP_COLS.map(([k]) => s('4.1', `cfc_app${i}_${k}`))),
    s('5.1', 'cfc_it_overview'), s('5.2a', 'markel_server_count'), s('5.2b', 'cfc_computer_count'),
    s('5.3', 'cfc_it_projects'),
    s('5.4', 'tmhcc_security_contact_title', 'role'), s('5.4', 'security_contact_name'), s('5.4', 'security_contact_email'),
    s('5.5a', 'cfc_security_lead_board'), s('5.5b', 'cfc_security_lead_years'),
    s('5.6a', 'axis_it_budget'), s('5.6b', 'axis_security_budget', 'the form asks for this as a share of the IT budget'),
    s('5.7', 'tmhcc_it_staff_count'), s('5.8', 'tmhcc_it_security_staff_count'),
    s('5.9', 'cfc_soc_details'),
    s('6.1', 'written_security_policies'), s('6.2', 'axis_rsw_vuln_process'), s('6.3', 'axis_rsw_critical_patch_target'),
    s('6.4', 'eol_software'), s('6.4', 'axis_rsw_eol_plan', 'number of devices and compensating controls'),
    s('6.5', 'mfa_remote_access'), s('6.6', 'mfa_email'), s('6.7', 'markel_mfa_cloud'),
    s('6.8', 'corvus_priv_controls'), s('6.9', 'atbay_workstation_admin', '"every employee" means yes'),
    s('6.10', 'cfc_av_products'), s('6.11', 'edr_vendor'), s('6.11', 'edr_other'),
    s('6.12', 'edr_all_endpoints', 'the form asks for a percentage'), s('6.13', 'cfc_edr_monitoring'),
    s('6.14', 'cfc_lateral_movement'),
    s('6.15', 'cfc_security_standards'), s('6.16', 'phishing_training_frequency'),
    s('6.17', 'phishing_training_frequency', 'employee phishing training'),
    sHas('6.17', 'cfc_more_controls', 'allowlisting', 'application whitelisting'),
    s('6.17', 'tmhcc_asset_inventory', 'asset inventory'),
    sHas('6.17', 'tmhcc_email_auth', 'spf', 'SPF'),
    s('6.17', 'encryption_at_rest', 'database encryption'),
    s('6.17', 'atbay_dlp', 'data loss prevention'),
    sHas('6.17', 'cfc_more_controls', 'ddos', 'DDoS mitigation'),
    sHas('6.17', 'tmhcc_email_auth', 'dmarc', 'DMARC'),
    s('6.17', 'tmhcc_protective_dns', 'DNS filtering'),
    s('6.17', 'atbay_pam', 'privileged access management'),
    s('6.17', 'incident_response_plan'),
    sHas('6.17', 'tmhcc_email_auth', 'dkim', 'DKIM'),
    s('6.17', 'ids_ips', 'intrusion detection'),
    s('6.17', 'email_filtering'),
    s('6.17', 'cfc_ngfw', 'next-generation firewalls'),
    s('6.17', 'atbay_siem', 'tick SIEM for any "yes" answer'),
    s('6.17', 'mfa_remote_access', 'two-factor authentication'),
    sHas('6.17', 'cfc_more_controls', 'threat_intel', 'custom threat intelligence'),
    sHas('6.17', 'cfc_more_controls', 'waf', 'web application firewall'),
    s('6.17', 'atbay_web_gateway', 'web content filtering'),
    s('6.18', 'cfc_control_products'),
    s('7.1', 'cfc_scan_external_freq'), s('7.2', 'cfc_scan_internal_freq'), s('7.3', 'bzl765_vuln_scan_pct'),
    s('7.4', 'cfc_pen_test_freq'), s('7.5', 'phly_assessment_recs_done', 'high and critical recommendations from the latest tests'),
    s('7.6', 'pci_compliant', 'leave blank if you do not process card data'), s('7.7', 'trv_pc_pci_version'),
    s('7.8', 'cfc_pci_cert_details'), s('7.9', 'phly_security_assessment_detail', 'assessments in the last 12 months'),
    s('8.1a', 'incident_response_plan'), s('8.1a', 'trv_plans_tested', 'the form asks whether the plan is documented AND tested'),
    s('8.1b', 'bcp_drp_plan', 'disaster recovery plan'), s('8.1b', 'bcp_drp_tested'),
    s('8.1c', 'bcp_drp_plan', 'business continuity plan'), s('8.1c', 'bcp_drp_tested'),
    s('8.2', 'cfc_ransomware_tabletop_12m'), s('8.3', 'cfc_dr_facility'), s('8.4', 'cfc_dr_setup'), s('8.5', 'cfc_rto_rpo'),
    s('8.6', 'axis_rsw_backup_overview', 'frequency, number of copies and backup media'),
    s('8.7', 'backup_separated'), s('8.8', 'corvus_dr_test_frequency'), s('8.9', 'trv_mfa_admin_backup'),
    s('9.1', 'cfc_major_outages_5y'), s('9.2a', 'cfc_breach_500_5y'), s('9.2b', 'cfc_regulator_ever'),
    s('9.2c', 'known_circumstances'), s('9.2', 'cfc_claims_details'),
    s('Important notice', 'signer_name'), s('Important notice', 'signer_title'),
  ],
  extraQuestions: [
    cfc_profit_last_fy, cfc_profit_current_fy, cfc_profit_next_fy, cfc_pct_direct_sales, cfc_pct_subscription,
    cfc_pct_customers_us, ...cfc_records, cfc_encryption_approach, cfc_outsourcing_breach_indemnity, ...cfc_apps,
    cfc_it_overview, cfc_computer_count, cfc_it_projects, cfc_security_lead_board, cfc_soc_details, cfc_av_products,
    cfc_edr_monitoring, cfc_lateral_movement, cfc_ngfw, cfc_scan_external_freq, cfc_scan_internal_freq, cfc_pen_test_freq,
    cfc_pci_cert_details, cfc_ransomware_tabletop_12m, cfc_dr_facility, cfc_dr_setup, cfc_rto_rpo, cfc_major_outages_5y,
    cfc_breach_500_5y, cfc_regulator_ever, cfc_claims_details,
    // Shared with CFC's combined form (same objects, so the registry accepts them twice).
    cfc_more_controls, cfc_control_products, cfc_security_lead_years, cfc_security_standards,
  ],
}

