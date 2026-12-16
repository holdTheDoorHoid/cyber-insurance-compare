// Shared questions and answer sheets for the Philadelphia Insurance (PHLY) Cyber Security Liability
// applications: new business PI-CYB-014 (countrywide, Florida, Montana) and renewal PI-CYB-021
// (countrywide, New York).
//
// All five PDFs are encrypted against changes and pdf-lib cannot open them, so every PHLY map is an
// answer sheet only. The sheets are keyed to the printed section and question numbers
// (I.1, II.A, III.1, IV.1a, V.2, VI.3c ...).
//
// Editions compared with pdftotext (question pages, fraud notices and signature pages excluded):
// - Florida new business: identical to countrywide apart from the title.
// - Montana new business: same numbered questions; says "the Applicant" instead of "you", and the
//   header adds a phone number next to the risk management contact (one extra sheet line).
// - New York renewal: identical to countrywide renewal apart from the title.
// - Renewal vs new business: no current-carrier table in section II (and "leave blank if no
//   changes"), section III asks "since you last completed an application" instead of "in the past
//   three years", and III.7 (known circumstances) is not on the renewal.
//
// Notes on matching (judgement calls):
// - Header: "Risk Management Contact / Email" reuse contact_name / contact_email.
// - Employees and revenue are asked as US-Canada / other countries / total; we hold the total and
//   the share from outside the US. Online revenue is asked in dollars; we hold a share (%).
// - I.1 PII types: cards, health records and Social Security numbers reuse our existing questions;
//   bank account and driver's licence information are a new multi.
// - III.1 reuses cyber_incident_3y, III.2 network_outage_6h (form says over 8 hours), III.3 and
//   III.5 claims_3y, III.4 media_complaints_3y, III.6 tmhcc_privacy_regulator_3y.
// - IV.3 (virus scans of email, downloads and portable devices) reuses antivirus; IV.16 (a program
//   to test security controls) reuses arch_pen_testing; IV.21 (real-time network monitoring for
//   intrusions) reuses ids_ips. These are the closest existing meanings; the notes say so.
// - IV.11c "if yes, encrypted?" reuses encryption_endpoints and encryption_mobile.
// - V.2 hiring checks reuse the Arch hiring questions (tick the box when the answer is "everyone").
// - VI.1 content review: defamation -> media_content_controls; privacy/publicity and copyright,
//   trademark or domain names -> media_legal_review. VI.3 uses bzl659_media_activities "social".
import type { Question, SheetItem } from '../types'
import { s, sHas } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const yn = { type: 'yesno' as const }

export const phly_pii_more: Question = {
  id: 'phly_pii_more', section: 'data', type: 'multi',
  label: 'Besides card numbers, health records and Social Security numbers (asked elsewhere), does the business hold any of these about people?',
  choices: c([['bank', 'Bank account details'], ['drivers_license', 'Driver’s licence details'], ['other', 'Other identifying information'], ['none', 'None of these']]),
}
export const phly_pii_other: Question = {
  id: 'phly_pii_other', section: 'data', type: 'text',
  label: 'What other identifying information?', showIf: { q: 'phly_pii_more', has: 'other' },
}
export const phly_coverages: Question = {
  id: 'phly_coverages', section: 'coverage', type: 'multi',
  label: 'Which parts of Philadelphia Insurance’s cyber cover do you want to ask for?',
  help: 'Loss of digital assets: restoring damaged data and software. Business interruption: lost income and extra costs while systems are down. Cyber extortion: threats such as ransomware. Security event costs: breach response such as notifying people and investigating. Network security & privacy liability: claims by others after a breach. Employee privacy liability: claims by your own staff over their data. Electronic media liability: claims over what you publish online. Cyber terrorism: losses from an attack carried out for political or ideological reasons.',
  choices: c([['digital_assets', 'A. Loss of digital assets'], ['bi', 'B. Business interruption and extra expense'],
    ['extortion', 'C. Cyber extortion threat'], ['event_costs', 'D. Security event costs'],
    ['network_privacy', 'E. Network security & privacy liability'], ['employee_privacy', 'F. Employee privacy liability'],
    ['media', 'G. Electronic media liability'], ['terrorism', 'H. Cyber terrorism']]),
}
export const phly_fw_review_freq: Question = {
  id: 'phly_fw_review_freq', section: 'devices', type: 'text',
  label: 'How often are the firewall rules reviewed?',
  help: 'Firewall rules decide which traffic is let in or out. For example "every quarter" or "when the IT provider visits".',
  placeholder: 'e.g. every quarter',
}
export const phly_fw_rule_removed: Question = {
  id: 'phly_fw_rule_removed', section: 'devices', type: 'text',
  label: 'When was a firewall rule last removed or switched off?',
  placeholder: 'e.g. March 2026, or not known',
}
export const phly_physical_security: Question = {
  id: 'phly_physical_security', section: 'data', ...yn,
  label: 'Are there physical safeguards (locks, badges, restricted rooms) that keep unauthorised people away from your computers and sensitive paper records?',
}
export const phly_role_based_access: Question = {
  id: 'phly_role_based_access', section: 'access', ...yn,
  label: 'Is access to critical and sensitive systems, applications and records set by job role, or controlled by another set procedure?',
}
export const phly_security_owner_kind: Question = {
  id: 'phly_security_owner_kind', section: 'people', type: 'multi',
  label: 'Who is responsible for information security and compliance?',
  choices: c([['risk_mgmt', 'A risk management department'], ['cio_ciso', 'A chief information officer or chief information security officer'], ['other', 'Someone else']]),
}
export const phly_security_owner_other: Question = {
  id: 'phly_security_owner_other', section: 'people', type: 'text',
  label: 'Who else is responsible?', showIf: { q: 'phly_security_owner_kind', has: 'other' },
}
export const phly_log_review_freq: Question = {
  id: 'phly_log_review_freq', section: 'devices', type: 'text',
  label: 'How often are important transaction records and security logs checked for suspicious activity?',
  placeholder: 'e.g. daily, weekly', showIf: { q: 'logging_monitoring', eq: 'yes' },
}
export const phly_security_assessment: Question = {
  id: 'phly_security_assessment', section: 'people', ...yn,
  label: 'Has the business had an information-security or privacy compliance assessment?',
  help: 'For example a security audit, a risk assessment or a compliance review done by your own staff or an outside firm.',
}
export const phly_security_assessment_detail: Question = {
  id: 'phly_security_assessment_detail', section: 'people', type: 'textarea',
  label: 'Who did it, when, and what kind of assessment was it?', showIf: { q: 'phly_security_assessment', eq: 'yes' },
}
export const phly_assessment_recs_done: Question = {
  id: 'phly_assessment_recs_done', section: 'people', ...yn,
  label: 'Were all of its recommendations carried out and the problems it found fixed?', showIf: { q: 'phly_security_assessment', eq: 'yes' },
}
export const phly_outsources_critical: Question = {
  id: 'phly_outsources_critical', section: 'vendors', ...yn,
  label: 'Do outside companies provide critical parts of your network, computer systems, internet access or online presence?',
  help: 'For example your internet provider, a backup or data-recovery service, a payment processor, or cloud and hosting services.',
}
export const phly_outsourced_providers: Question = {
  id: 'phly_outsourced_providers', section: 'vendors', type: 'textarea',
  label: 'Name the provider for each: internet service; backup, co-location and data recovery; payments and financial services; cloud, software-as-a-service and hosting',
  placeholder: 'e.g. Internet: Comcast; backup: in house; payments: Square; cloud: Microsoft',
  showIf: { q: 'phly_outsources_critical', eq: 'yes' },
}
export const phly_vendor_security_contracts: Question = {
  id: 'phly_vendor_security_contracts', section: 'vendors', ...yn,
  label: 'Do your written contracts with outside service providers require them to follow your information-security policy and procedures?',
}
export const phly_vendor_indemnity: Question = {
  id: 'phly_vendor_indemnity', section: 'vendors', ...yn,
  label: 'Do those contracts include a hold-harmless or indemnity clause in your favour?',
  help: 'An indemnity or hold-harmless clause makes the provider responsible for costs and claims that its failures cause you.',
  showIf: { q: 'phly_vendor_security_contracts', eq: 'yes' },
}
export const phly_hire_other: Question = {
  id: 'phly_hire_other', section: 'people', type: 'text',
  label: 'Any other checks done when hiring every employee and independent contractor',
}
export const phly_policy_published: Question = {
  id: 'phly_policy_published', section: 'people', ...yn,
  label: 'Is the security policy published where staff can find it, for example on the intranet or in the employee handbook?',
  showIf: { q: 'written_security_policies', eq: 'yes' },
}
export const phly_privacy_policy_legal: Question = {
  id: 'phly_privacy_policy_legal', section: 'data', ...yn,
  label: 'Has a lawyer reviewed and approved the written privacy policy?',
}
export const phly_opt_out_ready: Question = {
  id: 'phly_opt_out_ready', section: 'data', ...yn,
  label: 'Can your systems and procedures honour a customer’s request not to have their personal information shared with unrelated companies?',
  help: 'This is called an "opt-out". Some laws, such as the Gramm-Leach-Bliley Act for financial businesses, require it.',
}
export const phly_online_pii_collection: Question = {
  id: 'phly_online_pii_collection', section: 'data', ...yn,
  label: 'Do your online services require customers to send personal information, such as card numbers or contact details?',
}
export const phly_ip_allegations: Question = {
  id: 'phly_ip_allegations', section: 'history', ...yn,
  label: 'Has anyone ever claimed that the business’s products or services infringe a copyright, patent or trademark?',
}
export const phly_social_monitored: Question = {
  id: 'phly_social_monitored', section: 'people', ...yn,
  label: 'Are posts on the business’s social media accounts monitored?',
}

export const PHLY_QUESTIONS: Question[] = [
  phly_pii_more, phly_pii_other, phly_coverages, phly_fw_review_freq, phly_fw_rule_removed, phly_physical_security,
  phly_role_based_access, phly_security_owner_kind, phly_security_owner_other, phly_log_review_freq, phly_security_assessment,
  phly_security_assessment_detail, phly_assessment_recs_done, phly_outsources_critical, phly_outsourced_providers,
  phly_vendor_security_contracts, phly_vendor_indemnity, phly_hire_other, phly_policy_published, phly_privacy_policy_legal,
  phly_opt_out_ready, phly_online_pii_collection, phly_ip_allegations, phly_social_monitored,
]

export const PHLY_NOT_FILLABLE =
  'The publisher locked this PDF against changes, so we make an answer sheet instead. Use it to type your answers into the PDF in Adobe Acrobat Reader, or hand it to your broker.'
export const PHLY_COVERAGE_NOTE = 'Answer sheet only. Signatures, dates and the producer section are left for you and your agent.'

function header(rmPhone: boolean): SheetItem[] {
  return [
    s('I', 'applicant_name'),
    s('I', 'address_street'), s('I', 'address_city'), s('I', 'address_state'), s('I', 'address_zip'),
    s('I', 'phone'), s('I', 'website_domains'),
    s('I', 'contact_name', 'risk management contact'),
    ...(rmPhone ? [s('I', 'contact_phone', 'risk management contact phone')] : []),
    s('I', 'contact_email', 'risk management email'),
    s('I', 'business_description'),
    s('I', 'subsidiaries_list', 'subsidiaries to be covered'),
    s('I', 'employee_count', 'the form splits US / Canada, other countries and total'),
    s('I', 'revenue_last_fy', 'annual revenue; the form splits US / Canada, other countries and total'),
    s('I', 'pct_revenue_foreign', 'use this to split revenue between US / Canada and other countries'),
    s('I', 'pct_revenue_online', 'the form wants online revenue in dollars: revenue times this share'),
    s('I.1', 'tmhcc_holds_private_info', 'collects, stores or processes personally identifiable information'),
    sHas('I.1', 'phly_pii_more', 'bank', 'bank account information'),
    s('I.1', 'collects_card_data', 'credit card numbers'),
    sHas('I.1', 'phly_pii_more', 'drivers_license', 'driver’s licence information'),
    s('I.1', 'collects_phi', 'protected health information / medical records'),
    s('I.1', 'collects_ssn', 'Social Security numbers'),
    s('I.1', 'phly_pii_other', 'other'),
    s('I.2', 'pii_record_count', 'total records held'),
  ]
}

const COVERAGE_LINES: SheetItem[] = [
  sHas('II.A', 'phly_coverages', 'digital_assets'),
  sHas('II.B', 'phly_coverages', 'bi', 'a time retention applies instead of a deductible'),
  sHas('II.C', 'phly_coverages', 'extortion'),
  sHas('II.D', 'phly_coverages', 'event_costs'),
  sHas('II.E', 'phly_coverages', 'network_privacy'),
  sHas('II.F', 'phly_coverages', 'employee_privacy'),
  sHas('II.G', 'phly_coverages', 'media'),
  sHas('II.H', 'phly_coverages', 'terrorism'),
  s('II', 'limit_requested', 'the form asks a limit for each part A-H'),
  s('II', 'retention_requested', 'the form asks a deductible for each part except B'),
]

function lossHistory(renewal: boolean): SheetItem[] {
  const when = renewal ? 'since your last application' : 'past 3 years, insured or not'
  return [
    s('III.1', 'cyber_incident_3y', `${when}: losses from hacking, viruses, denial of service, breaches, data theft, fraud or sabotage`),
    s('III.1-6', 'cyber_incident_description', 'explain any Yes on the Additional Information page'),
    s('III.2', 'network_outage_6h', `${when}: the form asks about network outages over 8 hours, not counting planned maintenance`),
    s('III.3', 'claims_3y', `${when}: anyone said your systems damaged theirs`),
    s('III.4', 'media_complaints_3y', `${when}: intellectual property, copyright, media content or advertising`),
    s('III.5', 'claims_3y', `${when}: privacy claims, or improper disclosure of personal information`),
    s('III.6', 'tmhcc_privacy_regulator_3y', `${when}: regulator investigation for privacy violations`),
    ...(renewal ? [] : [s('III.7', 'known_circumstances')]),
  ]
}

const CONTROLS: SheetItem[] = [
  s('IV.1', 'firewall'),
  s('IV.1a', 'phly_fw_review_freq'),
  s('IV.1b', 'phly_fw_rule_removed'),
  s('IV.2', 'patch_process', 'required of your IT staff or outside providers, including antivirus updates'),
  s('IV.3', 'antivirus', 'virus scans of email, downloads and portable devices'),
  s('IV.4', 'cna_need_to_know', 'access to sensitive client, customer, employee or third-party information is restricted'),
  s('IV.5', 'offboarding_access_termination', 'also removing outdated accounts'),
  s('IV.6', 'phly_physical_security'),
  s('IV.7', 'phly_role_based_access'),
  s('IV.8', 'bcp_drp_plan', 'written, with steps for a computer or network incident'),
  s('IV.9', 'backup_tested_annually', 'backup and recovery tested for all mission-critical systems, at least yearly'),
  s('IV.10', 'security_owner'),
  sHas('IV.10', 'phly_security_owner_kind', 'risk_mgmt', 'risk management department'),
  sHas('IV.10', 'phly_security_owner_kind', 'cio_ciso', 'CIO / CISO'),
  s('IV.10', 'phly_security_owner_other', 'other'),
  s('IV.11a', 'encryption_at_rest'),
  s('IV.11b', 'encryption_in_transit'),
  s('IV.11c', 'arch_data_offsite', 'sensitive data reachable on phones, laptops or portable storage'),
  s('IV.11c', 'encryption_endpoints', 'if yes: laptops and portable storage encrypted'),
  s('IV.11c', 'encryption_mobile', 'if yes: phones and tablets encrypted'),
  s('IV.12', 'rto_hours', 'printed choices: 0-12 hours, 12-24 hours, over 24 hours'),
  s('IV.13', 'logging_monitoring', 'mission-critical transactions and security logs reviewed'),
  s('IV.13', 'phly_log_review_freq'),
  s('IV.14', 'phly_security_assessment'),
  s('IV.14', 'phly_security_assessment_detail', 'the form also asks you to attach a copy'),
  s('IV.14', 'phly_assessment_recs_done'),
  s('IV.15', 'phly_outsources_critical'),
  s('IV.15', 'phly_outsourced_providers', 'tick the provider in each column, or write it next to "Other"'),
  s('IV.16', 'arch_pen_testing', 'a program to test your data security controls from time to time'),
  s('IV.17', 'phly_vendor_security_contracts'),
  s('IV.18', 'phly_vendor_indemnity'),
  s('IV.19', 'vendor_security_requirements', 'the form also asks whether you audit those vendors'),
  s('IV.20', 'arch_retention_policy', 'document destruction and retention policy'),
  s('IV.21', 'ids_ips', 'real-time monitoring of the network for intrusions or unusual performance'),
]

const PRIVACY_AND_MEDIA: SheetItem[] = [
  s('V.1', 'pci_compliant', 'PCI DSS'),
  s('V.1', 'arch_glba', 'GLBA'),
  s('V.1', 'hipaa_compliant', 'HIPAA'),
  s('V.2', 'arch_hire_drug', 'drug testing; tick only if done for everyone'),
  s('V.2', 'arch_hire_work', 'work history checks'),
  s('V.2', 'arch_hire_criminal', 'criminal background checks'),
  s('V.2', 'arch_hire_credit', 'credit history checks'),
  s('V.2', 'arch_hire_education', 'educational background'),
  s('V.2', 'phly_hire_other', 'other'),
  s('V.3', 'written_security_policies', 'enterprise-wide, also covering contractors and vendors'),
  s('V.3', 'phly_policy_published'),
  s('V.4', 'security_training_annual', 'staff told their own security duties, such as reporting suspected incidents'),
  s('V.5', 'arch_privacy_policy', 'formal written privacy policy'),
  s('V.5', 'phly_privacy_policy_legal'),
  s('V.6', 'phly_opt_out_ready'),
  s('V.7', 'phly_online_pii_collection'),
  s('VI.1', 'media_content_controls', 'review before publishing for defamation (slander or libel)'),
  s('VI.1', 'media_legal_review', 'review for privacy / publicity rights, and for copyright, trademark or domain names'),
  s('VI.2', 'phly_ip_allegations'),
  sHas('VI.3', 'bzl659_media_activities', 'social', 'the organisation uses social media'),
  s('VI.3a', 'phly_social_monitored'),
  s('VI.3b', 'media_takedown_procedure', 'formal procedure for complaints'),
  s('VI.3c', 'bzl_media_attorney_review', 'social media content reviewed by a lawyer'),
  s('Additional information', 'coverage_notes', 'name the question number you are adding to'),
  s('Signature', 'signer_name'), s('Signature', 'signer_title'),
]

/** New business (PI-CYB-014). `rmPhone`: the Montana edition adds a phone next to the risk management contact. */
export function phlyNewBusinessSheet(rmPhone = false): SheetItem[] {
  return [
    ...header(rmPhone),
    s('II', 'current_carrier'), s('II', 'current_expiration', 'expiration date'), s('II', 'current_premium', 'annual premium'),
    s('II', 'current_limit', 'limits'), s('II', 'current_retention', 'deductible'), s('II', 'cyber_first_purchased', 'retroactive date'),
    ...COVERAGE_LINES,
    ...lossHistory(false),
    ...CONTROLS,
    ...PRIVACY_AND_MEDIA,
  ]
}

/** Renewal (PI-CYB-021). */
export function phlyRenewalSheet(): SheetItem[] {
  return [
    ...header(false),
    s('II', 'trv_renewal_change_terms', 'leave section II blank if nothing changes'),
    ...COVERAGE_LINES,
    ...lossHistory(true),
    ...CONTROLS,
    ...PRIVACY_AND_MEDIA,
  ]
}

export const PHLY_NB_SHEET: SheetItem[] = phlyNewBusinessSheet(false)
export const PHLY_REN_SHEET: SheetItem[] = phlyRenewalSheet()
