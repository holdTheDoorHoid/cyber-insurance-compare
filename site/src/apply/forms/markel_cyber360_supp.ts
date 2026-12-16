// Markel - Markel Cyber 360 Insurance Supplemental Application
// Form MAFA 0009 05 22, edition 05/22.
// Field listing: research/pdf-fields/markel-MAFA-0009-0522-cyber-360-supplemental.json
//
// The PDF's field names are generic ("Check Box 113", "Text Field 6013"), so every field was matched
// to its printed question by its page and position. Yes and No are separate checkboxes (on-state
// 'Yes'); multiple-choice rows are one checkbox per option.
//
// Fills 323 of 405 fields (82 blank). Left blank on purpose:
// - the two insurer boxes at the top of page 1 and the unlabelled third box below them (Markel
//   picks the issuing company);
// - 1a employees and endpoints for the current-year projection and next year (we ask one count each,
//   written in the most recent fiscal year column);
// - 1b the per-type counts of records transmitted, received and stored (23 boxes); only the
//   "Total / stored" box is filled, from pii_record_count (people whose personal data you hold; Markel
//   counts records, which is close but not identical);
// - General 3, the four largest customer engagements (12 boxes): listed on the answer sheet only;
// - Supply Chain 9a "Other (describe)" and the whole 9b cloud-provider table (8 text boxes and
//   4 Yes/No boxes), which wants one row per provider;
// - Other Insurance 1 rows 2-5 (prior years' policies): only the current policy is filled, in row 1;
// - IS 6 "Within 2 months" (no answer of ours maps to it; see below);
// - the signature date and the Florida agent licence number (the signature box is a signature
//   field and is not counted).
//
// Judgement calls:
// - 1a US and foreign revenue are worked out from total revenue and pct_revenue_foreign, for all
//   three columns (the same share applied to each year).
// - General 2 is Yes when mna_12m (past 12 months) or bzl_mna_planned (agreed / planned) is yes.
// - Access 3 (MFA on remote access to the network AND email) combines mfa_remote_access and mfa_email.
// - Access 5 "RDP disabled" comes from hfd_rdp_protection ('disabled' = Yes; 'see_comments' leaves it).
// - Internal Security 2 (endpoint protection tool) uses the master antivirus question; the product
//   is bzl863_epp_product, which also fills the anti-virus provider line in 9a.
// - IS 6 patch timing: automatic / within a week -> "Within 2 weeks", within a month -> "Within 1
//   month", longer -> "Other" with "More than 1 month" written in. "Within 2 months" is never ticked.
// - IS 8 RTO uses hfd_restore_hours (finer steps), falling back to rto_hours only for "more than 18".
// - IS 9: the business continuity AND disaster recovery lines both use bcp_drp_plan (our question
//   covers either plan) and one shared test date; both incident-response lines use
//   incident_response_plan and axis_ir_last_tested.
// - IS 16 least privilege uses cna_need_to_know.
// - Training 1 uses phishing_training_frequency; "twice a year" has no box and ticks none.
// - Training 2 "impersonation training" uses fundstransfer_training (payment-fraud and social
//   engineering training for staff who send payments).
// - PCI 1 compliance date uses trv_pc_pci_last_audit; PCI 3 (outside e-commerce processor) uses
//   outsource_payment_processing; PCI 7 is Yes only when firewall AND antivirus are yes.
// - Supply Chain 3 percentage boxes come from markel_vendor_contract_pct; 4 (vendors must carry
//   cyber insurance) uses trv_vendor_controls 'insurance_required'.
// - Other Insurance 1: "none" is ticked when cyber_current_coverage is no; row 1 is filled from the
//   current policy (dates from rt_current_effective and current_expiration).
// - Other Insurance 3 (any loss, claim, incident or proceeding, no time limit) is its own question.
// - "Name of applicant" / "Title" at the end take signer_name / signer_title (printed, not signed).
import type { Fill, FormMap, Question } from '../types'
import { QUESTIONS } from '../questions'
import { check, s, sHas, text, ynPair } from './helpers'
import { anyYes, one, many, pair, type Get, type Tri } from './tmhcc_shared'
import { MARKEL_SHARED, hasTri } from './markel_shared'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const yn = { type: 'yesno' as const }
const MFA_HELP = 'Multi-factor authentication (MFA) means signing in needs a second proof besides the password, such as a code from an app, a text message, or a hardware key.'
const FREQ = c([['never', 'Never'], ['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['annually', 'Once a year'], ['ad_hoc', 'Occasionally, no set schedule']])
const RDP_ON = ['not_internet_exposed', 'mfa', 'behind_firewall', 'rdp_gateway', 'nla', 'ip_allowlist', 'none']

// ------------------------------------------------------------------ Questions only this form asks
const markel_security_contact_role: Question = {
  id: 'markel_security_contact_role', section: 'basics', type: 'choice',
  label: 'Which best describes the IT security contact’s role?',
  choices: c([['it_director', 'IT director'], ['secops', 'Director or manager of security operations'],
    ['it_security', 'Director or manager of IT security'], ['analyst', 'Security analyst'],
    ['infosec_director', 'Information security director or manager'], ['other', 'Something else']]),
}
const markel_endpoint_count: Question = {
  id: 'markel_endpoint_count', section: 'basics', type: 'number',
  label: 'About how many endpoints does the business have?',
  help: 'Endpoints are the devices that connect to your network: desktops, laptops, servers, tablets and phones.',
}
const markel_top_customers: Question = {
  id: 'markel_top_customers', section: 'basics', type: 'textarea',
  label: 'Your four largest customer engagements in the past 2 years: client, product or service, and revenue for each',
}
const markel_written_contracts: Question = {
  id: 'markel_written_contracts', section: 'basics', ...yn,
  label: 'Is there a written contract for every engagement with every customer?',
}
const markel_cpo: Question = {
  id: 'markel_cpo', section: 'people', ...yn,
  label: 'Has the business named a chief privacy officer?',
  help: 'A chief privacy officer is the senior person in charge of how the business handles personal information and follows privacy laws.',
}
const markel_privacy_responsible_role: Question = {
  id: 'markel_privacy_responsible_role', section: 'people', type: 'text',
  label: 'Which job or role is responsible for following privacy laws?', showIf: { q: 'markel_cpo', eq: 'no' },
}
const markel_privacy_policy_review: Question = {
  id: 'markel_privacy_policy_review', section: 'people', type: 'text',
  label: 'How often is the privacy policy reviewed?', placeholder: 'e.g. every year',
  showIf: { q: 'arch_privacy_policy', eq: 'yes' },
}
const markel_privacy_checks: Question = {
  id: 'markel_privacy_checks', section: 'people', type: 'multi',
  label: 'Which of these are used to check that the business follows privacy and breach-notification rules?',
  help: 'Breach-notification rules are laws that say who must be told, and when, after personal information is exposed. Pick every one that applies.',
  choices: c([['internal_counsel', 'The business’s own lawyer'], ['outside_counsel', 'An outside law firm'],
    ['software', 'Privacy management software'], ['none', 'None of these']]),
}
const markel_privacy_software: Question = {
  id: 'markel_privacy_software', section: 'people', type: 'text',
  label: 'Which privacy management software?', showIf: { q: 'markel_privacy_checks', has: 'software' },
}
const markel_opt_in_out: Question = {
  id: 'markel_opt_in_out', section: 'data', ...yn,
  label: 'Can customers choose to opt in to, or opt out of, communications from the business?',
}
const markel_security_responsible_role: Question = {
  id: 'markel_security_responsible_role', section: 'people', type: 'text',
  label: 'Which job or role is responsible for computer and data security?', showIf: { q: 'markel_ciso', eq: 'no' },
}
const markel_mfa_cloud: Question = {
  id: 'markel_mfa_cloud', section: 'access', ...yn,
  label: 'Is MFA required for every cloud service the business uses, including Microsoft 365?', help: MFA_HELP,
}
const markel_mfa_vendors: Question = {
  id: 'markel_mfa_vendors', section: 'access', ...yn,
  label: 'Is MFA required for every outside party (vendors, contractors and other third parties) that signs in to your systems?', help: MFA_HELP,
}
const markel_rdp_controls: Question = {
  id: 'markel_rdp_controls', section: 'access', type: 'multi',
  label: 'Which of these protect Remote Desktop (RDP) connections?',
  help: 'A honeypot is a decoy system set up to attract and detect attackers. Pick every one that applies.',
  showIf: { q: 'hfd_rdp_protection', in: RDP_ON },
  choices: c([['vpn', 'RDP can only be reached through a VPN'], ['mfa', 'RDP requires MFA'], ['honeypot', 'RDP honeypots'], ['none', 'None of these']]),
}
const markel_zero_trust: Question = {
  id: 'markel_zero_trust', section: 'access', ...yn,
  label: 'Is the business putting in place a zero-trust approach, where every user, inside or outside the office, must be signed in, authorised and continually checked before reaching applications and data?',
  help: 'Zero trust means no user or device is trusted automatically just because it is on the office network.',
}
const markel_zero_trust_features: Question = {
  id: 'markel_zero_trust_features', section: 'access', type: 'multi',
  label: 'Which of these zero-trust features do you use?',
  help: 'Geofencing allows sign-ins only from certain places or devices. Conditional access allows or blocks a sign-in based on rules about the user, device or location. Risk-based access asks for extra checks when a sign-in looks unusual. A cloud access security broker (CASB) controls who can use online (SaaS) applications and how. Pick every one that applies.',
  choices: c([['geofencing', 'Geofencing'], ['mfa', 'MFA'], ['conditional', 'Conditional access'], ['risk_based', 'Risk-based access'],
    ['casb', 'Access controls for online (SaaS) applications, such as a CASB'], ['none', 'None of these']]),
}
const markel_edr_enforcement: Question = {
  id: 'markel_edr_enforcement', section: 'devices', type: 'choice',
  label: 'Does your EDR tool block or contain threats automatically, and if so how does it decide?',
  help: 'Rules-based enforcement acts on known patterns. Behavioural enforcement acts on activity that looks harmful even if it has not been seen before.',
  showIf: { q: 'edr_used', eq: 'yes' },
  choices: c([['rules', 'Yes, using set rules'], ['behavioral', 'Yes, by watching behaviour'], ['both', 'Yes, both ways'], ['none', 'No automatic enforcement']]),
}
const markel_edr_pct_servers: Question = {
  id: 'markel_edr_pct_servers', section: 'devices', type: 'percent',
  label: 'Share of servers the EDR tool can see (%)', showIf: { q: 'edr_used', eq: 'yes' },
}
const markel_edr_pct_endpoints: Question = {
  id: 'markel_edr_pct_endpoints', section: 'devices', type: 'percent',
  label: 'Share of other computers (desktops and laptops) the EDR tool can see (%)', showIf: { q: 'edr_used', eq: 'yes' },
}
const markel_dlp_product: Question = {
  id: 'markel_dlp_product', section: 'devices', type: 'text',
  label: 'Which data loss prevention (DLP) product?', showIf: { q: 'trv_dlp', eq: 'yes' },
}
const markel_siem_monitoring: Question = {
  id: 'markel_siem_monitoring', section: 'devices', type: 'choice',
  label: 'Who watches the alerts from your SIEM, and when?',
  help: 'A SIEM (security information and event management) system collects security logs in one place and raises alerts. A SOC (security operations centre) is a team that watches for attacks; an MSSP is an outside company that does this for you.',
  choices: c([['soc_247', 'A dedicated SOC or MSSP, around the clock (24x7)'], ['soc_business', 'A dedicated SOC or MSSP, business hours (9x5)'],
    ['it_email_247', 'Our IT staff get email alerts at any hour'], ['it_business_hours', 'Our IT staff get email alerts but respond only during working hours'],
    ['none', 'No one watches (or no SIEM)']]),
}
const markel_eol_segregated: Question = {
  id: 'markel_eol_segregated', section: 'devices', type: 'choice',
  label: 'Is that unsupported software or hardware kept separate from the rest of the network?',
  showIf: { q: 'eol_software', eq: 'yes' },
  choices: c([['yes', 'Yes'], ['partial', 'Partly'], ['no', 'No']]),
}
const markel_bcp_drp_tested_date: Question = {
  id: 'markel_bcp_drp_tested_date', section: 'backups', type: 'date',
  label: 'When were the business continuity and disaster recovery plans last tested?', showIf: { q: 'bcp_drp_plan', eq: 'yes' },
}
const markel_plans_description: Question = {
  id: 'markel_plans_description', section: 'backups', type: 'textarea',
  label: 'Briefly describe your continuity, recovery and incident response plans',
}
const markel_alt_facilities: Question = {
  id: 'markel_alt_facilities', section: 'backups', ...yn,
  label: 'If your network shut down or failed, are other facilities available to keep operating?',
}
const markel_bcp_vendor_outage: Question = {
  id: 'markel_bcp_vendor_outage', section: 'backups', ...yn,
  label: 'Does the business continuity plan cover outages at outside service providers you rely on?', showIf: { q: 'bcp_drp_plan', eq: 'yes' },
}
const markel_bcp_vendor_outage_tested: Question = {
  id: 'markel_bcp_vendor_outage_tested', section: 'backups', ...yn,
  label: 'Is that part of the plan tested?', showIf: { q: 'markel_bcp_vendor_outage', eq: 'yes' },
}
const markel_redundant_providers: Question = {
  id: 'markel_redundant_providers', section: 'backups', ...yn,
  label: 'Does the plan call for more than one outside provider for the same service, so one can take over from another?',
}
const markel_irp_ransomware: Question = {
  id: 'markel_irp_ransomware', section: 'backups', ...yn,
  label: 'Does the incident response plan specifically cover a ransomware attack?', showIf: { q: 'incident_response_plan', eq: 'yes' },
}
const markel_irp_ransomware_exercise: Question = {
  id: 'markel_irp_ransomware_exercise', section: 'backups', type: 'date',
  label: 'When did you last practise a ransomware scenario using that plan?',
  help: 'A practice run (sometimes called a tabletop exercise) walks through what each person would do in a real attack.',
  showIf: { q: 'markel_irp_ransomware', eq: 'yes' },
}
const markel_ransomware_controls: Question = {
  id: 'markel_ransomware_controls', section: 'backups', type: 'textarea',
  label: 'Any other measures the business uses against ransomware',
}
const markel_records_largest_segment: Question = {
  id: 'markel_records_largest_segment', section: 'data', type: 'number',
  label: 'What is the largest number of records held in any one part (segment) of your network?',
  help: 'Network segmentation splits a network into separate parts, so a break-in to one part does not reach the others.',
}
const markel_sensitive_segmentation: Question = {
  id: 'markel_sensitive_segmentation', section: 'data', type: 'choice',
  label: 'How is sensitive data kept apart on your network?',
  help: 'Micro-segmentation separates the network down to individual systems or workloads rather than larger zones.',
  choices: c([['segmentation', 'Network segmentation'], ['micro', 'Micro-segmentation'], ['none', 'Not kept apart']]),
}
const markel_encryption_gaps: Question = {
  id: 'markel_encryption_gaps', section: 'data', type: 'textarea',
  label: 'If some data is not encrypted in transit, where stored, or on mobile devices, describe what is not',
}
const markel_least_privilege_desc: Question = {
  id: 'markel_least_privilege_desc', section: 'data', type: 'textarea',
  label: 'Describe how access to sensitive data is limited', showIf: { q: 'cna_need_to_know', eq: 'yes' },
}
const markel_backup_locations: Question = {
  id: 'markel_backup_locations', section: 'backups', type: 'multi',
  label: 'Where are backups stored?', help: 'Pick every one that applies.',
  showIf: { q: 'backups_exist', eq: 'yes' },
  choices: c([['cloud', 'Cloud storage'], ['secondary_dc', 'A second data centre'], ['offline_segment', 'Offline, on a separate network segment'], ['none', 'None of these']]),
}
const markel_backup_vaulted_creds: Question = {
  id: 'markel_backup_vaulted_creds', section: 'backups', ...yn,
  label: 'Are the logins for your backup systems kept in a password vault?',
  help: 'A password (credential) vault keeps logins in an encrypted, access-controlled store instead of on a computer or in a document.',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
const markel_backup_gaps: Question = {
  id: 'markel_backup_gaps', section: 'backups', type: 'textarea',
  label: 'If any of those backup safeguards are missing, describe what is in place instead',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
const markel_top_tech_vendors: Question = {
  id: 'markel_top_tech_vendors', section: 'vendors', type: 'textarea',
  label: 'Your three largest technology vendors for critical business processes (one per line)',
}
const markel_vendor_policy: Question = {
  id: 'markel_vendor_policy', section: 'vendors', ...yn,
  label: 'Is there a written policy for managing vendors that specifically covers data security and ransomware?',
}
const markel_vendor_contract_pct: Question = {
  id: 'markel_vendor_contract_pct', section: 'vendors', type: 'percent',
  label: 'About what share of the time are those vendor contracts (with the indemnity term) actually signed (%)?',
  help: 'Indemnity means the vendor agrees to pay for legal liability it causes, for example if it leaks information you shared with it.',
}
const markel_vendor_audit_freq: Question = {
  id: 'markel_vendor_audit_freq', section: 'vendors', type: 'choice',
  label: 'How often are vendors audited?', showIf: { q: 'arch_vendor_audit', eq: 'yes' },
  choices: c([['quarterly', 'Quarterly'], ['annually', 'Once a year'], ['twice_yearly', 'Twice a year'], ['other', 'Another schedule']]),
}
const markel_vendor_audit_by: Question = {
  id: 'markel_vendor_audit_by', section: 'vendors', type: 'text',
  label: 'Who carries out those vendor audits?', showIf: { q: 'arch_vendor_audit', eq: 'yes' },
}
const markel_vendor_least_privilege: Question = {
  id: 'markel_vendor_least_privilege', section: 'vendors', ...yn,
  label: 'Do vendors and other outside parties get only the network access they need for their work?',
  help: 'This is often called "least privilege".',
}
const markel_internet_provider: Question = {
  id: 'markel_internet_provider', section: 'vendors', type: 'text', label: 'Internet and communications provider (name)',
}
const markel_asp_provider: Question = {
  id: 'markel_asp_provider', section: 'vendors', type: 'text', label: 'Hosted software provider you rely on (name)',
  help: 'An application service provider (ASP) runs software for you over the internet.',
}
const markel_awareness_training_freq: Question = {
  id: 'markel_awareness_training_freq', section: 'people', type: 'choice',
  label: 'How often do all staff get security awareness training?', choices: FREQ,
}
const markel_admin_phishing_training_freq: Question = {
  id: 'markel_admin_phishing_training_freq', section: 'people', type: 'choice',
  label: 'How often do staff with administrator or other elevated access get training specifically on phishing?',
  help: 'Phishing is a fake email or message that tries to trick someone into clicking a link, opening a file or sending money.',
  choices: FREQ,
}
const markel_card_data_pam: Question = {
  id: 'markel_card_data_pam', section: 'data', ...yn,
  label: 'Is access to stored card data controlled with a privileged access management (PAM) tool?',
  help: 'A PAM tool controls and records the use of administrator and other high-level logins.',
  showIf: { q: 'trv_pc_stores_card_data', eq: 'yes' },
}
const markel_tokenization_vendor: Question = {
  id: 'markel_tokenization_vendor', section: 'data', type: 'text',
  label: 'Which company provides the tokenization?', showIf: { q: 'trv_pc_pos_tokenization', eq: 'yes' },
}
const markel_marketing_agency: Question = {
  id: 'markel_marketing_agency', section: 'people', ...yn, label: 'Does the business use an outside marketing or advertising agency?',
}
const markel_media_services_for_fee: Question = {
  id: 'markel_media_services_for_fee', section: 'people', ...yn,
  label: 'Does the business provide media services to others for a fee (for example advertising or printing)?',
}
const markel_content_staff_training: Question = {
  id: 'markel_content_staff_training', section: 'people', ...yn,
  label: 'Are staff who handle published content trained on defamation, privacy and intellectual-property risks?',
  help: 'Defamation means publishing false statements that harm someone’s reputation. Intellectual property covers copyrights and trademarks.',
}
const markel_real_people_content: Question = {
  id: 'markel_real_people_content', section: 'people', ...yn,
  label: 'Does any of your content use a real person’s name, image or likeness, a private location, an audio recording, or someone else’s trademark?',
}
const GL_HELP = 'General liability insurance covers claims that the business caused injury or property damage.'
const PL_HELP = 'Professional liability (errors and omissions) insurance covers claims that the business’s work or advice caused a client a loss.'
const markel_gl_carrier: Question = { id: 'markel_gl_carrier', section: 'history', type: 'text', label: 'General liability insurer, if any', help: GL_HELP }
const markel_gl_limit: Question = { id: 'markel_gl_limit', section: 'history', type: 'currency', label: 'General liability limit', showIf: { q: 'markel_gl_carrier', answered: true } }
const markel_gl_deductible: Question = { id: 'markel_gl_deductible', section: 'history', type: 'currency', label: 'General liability deductible', showIf: { q: 'markel_gl_carrier', answered: true } }
const markel_gl_expiration: Question = { id: 'markel_gl_expiration', section: 'history', type: 'date', label: 'General liability policy expiration date', showIf: { q: 'markel_gl_carrier', answered: true } }
const markel_pl_carrier: Question = { id: 'markel_pl_carrier', section: 'history', type: 'text', label: 'Professional liability insurer, if any', help: PL_HELP }
const markel_pl_limit: Question = { id: 'markel_pl_limit', section: 'history', type: 'currency', label: 'Professional liability limit', showIf: { q: 'markel_pl_carrier', answered: true } }
const markel_pl_deductible: Question = { id: 'markel_pl_deductible', section: 'history', type: 'currency', label: 'Professional liability deductible', showIf: { q: 'markel_pl_carrier', answered: true } }
const markel_pl_expiration: Question = { id: 'markel_pl_expiration', section: 'history', type: 'date', label: 'Professional liability policy expiration date', showIf: { q: 'markel_pl_carrier', answered: true } }
const markel_prior_losses: Question = {
  id: 'markel_prior_losses', section: 'history', ...yn,
  label: 'Has there ever been a loss, claim, lawsuit, incident (or notice of one), arbitration, regulatory proceeding or investigation involving the business, a business it took over, or anyone who would be covered (current or past partners, officers or employees)?',
  help: 'Arbitration is a dispute decided by a private arbitrator instead of a court. A regulatory proceeding is action by a government agency.',
}
const markel_prior_losses_detail: Question = {
  id: 'markel_prior_losses_detail', section: 'history', type: 'textarea',
  label: 'Give full details of each', showIf: { q: 'markel_prior_losses', eq: 'yes' },
}

// ------------------------------------------------------------------ Fill builders
const hasPair = (fYes: string, fNo: string, q: string, ...vs: string[]): Fill[] => pair(fYes, fNo, [q], hasTri(q, ...vs))

/** Revenue split: total x share from outside the US (rounded to whole dollars). */
const revSplit = (f: string, totalQ: string, part: 'us' | 'foreign'): Fill => ({
  kind: 'compute', f, qs: [totalQ, 'pct_revenue_foreign'], out: 'text',
  fn: get => {
    const t = Number(one(get(totalQ)).replace(/[$,\s]/g, ''))
    const p = Number(one(get('pct_revenue_foreign')).replace(/[%\s]/g, ''))
    if (!one(get(totalQ)) || !one(get('pct_revenue_foreign')) || !Number.isFinite(t) || !Number.isFinite(p)) return null
    const foreign = Math.round(t * p / 100)
    return (part === 'foreign' ? foreign : Math.round(t) - foreign).toLocaleString('en-US')
  },
})

/** Access 3: MFA on remote access to the network AND on email. */
const remoteAndEmail: Tri = get => {
  const r = one(get('mfa_remote_access')); const e = one(get('mfa_email'))
  if (r === 'no' || e === 'no') return 'no'
  const ok = (v: string) => v === 'yes' || v === 'na'
  return ok(r) && ok(e) && (r === 'yes' || e === 'yes') ? 'yes' : null
}
/** PCI 7: firewall AND antivirus. */
const fwAndAv: Tri = get => {
  const a = one(get('firewall')); const b = one(get('antivirus'))
  if (a === 'no' || b === 'no') return 'no'
  return a === 'yes' && b === 'yes' ? 'yes' : null
}
const notNone = (q: string, noneV: string): Tri => get => { const v = one(get(q)); return !v ? null : v === noneV ? 'no' : 'yes' }

/** EDR product names from edr_vendor (+ edr_other), only when EDR is used. */
const EDR_LABELS = new Map((QUESTIONS.find(q => q.id === 'edr_vendor')?.choices ?? []).map(ch => [ch.v, ch.label]))
const edrProducts = (f: string): Fill => ({
  kind: 'compute', f, qs: ['edr_used', 'edr_vendor', 'edr_other'], out: 'text',
  fn: get => {
    if (one(get('edr_used')) !== 'yes') return null
    const names = many(get('edr_vendor')).map(v => v === 'other' ? one(get('edr_other')) : EDR_LABELS.get(v) ?? v).filter(Boolean)
    return names.length ? names.join(', ') : null
  },
})

/** IS 8 RTO bucket. */
const rtoBucket = (get: Get): string | null => {
  const h = one(get('hfd_restore_hours'))
  if (['immediately', 'h2', 'h4'].includes(h)) return 'lt8'
  if (['h8', 'h12'].includes(h)) return '8_12'
  if (h === 'h18') return '12_18'
  if (['h24', 'h36', 'h48', 'h72', 'over_72'].includes(h)) return 'gt18'
  const r = one(get('rto_hours'))
  return r === '24-72' || r === '72+' ? 'gt18' : null
}
const rtoBox = (f: string, bucket: string): Fill => ({
  kind: 'compute', f, qs: ['hfd_restore_hours', 'rto_hours'], out: 'state',
  fn: get => { const b = rtoBucket(get); return b == null ? null : b === bucket ? 'Yes' : 'Off' },
})

/** IS 7: end-of-life software kept apart (Yes / No / Partial / N/A). */
const eolBox = (f: string, val: 'yes' | 'no' | 'partial' | 'na'): Fill => ({
  kind: 'compute', f, qs: ['eol_software', 'markel_eol_segregated'], out: 'state',
  fn: get => {
    const eol = one(get('eol_software')); const seg = one(get('markel_eol_segregated'))
    const pick = eol === 'no' ? 'na' : eol === 'yes' && seg ? seg : null
    return pick == null ? null : pick === val ? 'Yes' : 'Off'
  },
})

/** Supply Chain 1: n-th vendor from a one-per-line answer. */
const nthVendor = (f: string, n: number): Fill => ({
  kind: 'compute', f, qs: ['markel_top_tech_vendors'], out: 'text',
  fn: get => {
    const lines = one(get('markel_top_tech_vendors')).split(/\n|;/).map(x => x.trim()).filter(Boolean)
    return lines[n] ?? null
  },
})

/** Other Insurance 1 row 1: current policy, only when there is one. */
const cur = { q: 'cyber_current_coverage', eq: 'yes' } as const
const curText = (f: string, q: string, fmt?: 'currency' | 'date'): Fill => ({ kind: 'text', f, q, when: cur, ...(fmt ? { fmt } : {}) })
const fmtDate = (v: string): string => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? `${m[2]}/${m[3]}/${m[1]}` : v }
const curDates: Fill = {
  kind: 'compute', f: 'Text Field 601029', qs: ['cyber_current_coverage', 'rt_current_effective', 'current_expiration'], out: 'text',
  fn: get => {
    if (one(get('cyber_current_coverage')) !== 'yes') return null
    const a = one(get('rt_current_effective')); const b = one(get('current_expiration'))
    if (a && b) return `${fmtDate(a)} - ${fmtDate(b)}`
    if (b) return `Expires ${fmtDate(b)}`
    return a ? `From ${fmtDate(a)}` : null
  },
}

const pciLevel: Fill = {
  kind: 'compute', f: 'Text Field 60115', qs: ['pci_level'], out: 'text',
  fn: get => { const v = one(get('pci_level')); return v && v !== 'unknown' ? `Level ${v}` : null },
}
const macrosUnderO365: Fill = {
  kind: 'compute', f: 'Check Box 288', qs: ['hfd_o365_addons', 'bzl863_macros_disabled'], out: 'state',
  fn: get => {
    const o = one(get('hfd_o365_addons')); const m = one(get('bzl863_macros_disabled'))
    if (!o || !m) return null
    return o !== 'not_used' && m === 'yes' ? 'Yes' : 'Off'
  },
}
const patchOtherText: Fill = {
  kind: 'compute', f: 'Text Field 6076', qs: ['patch_critical_timeframe'], out: 'text',
  fn: get => (one(get('patch_critical_timeframe')) === 'longer' ? 'More than 1 month' : null),
}

const freqBoxes = (q: string, fields: [string, string, string, string, string]): Fill[] =>
  (['never', 'monthly', 'quarterly', 'annually', 'ad_hoc'] as const).map((v, i) => check(fields[i], q, v))

export const markel_cyber360_supp: FormMap = {
  id: 'markel_cyber360_supp',
  carrier: 'Markel',
  title: 'Markel Cyber 360 Insurance Supplemental Application',
  formNumber: 'MAFA 0009 05 22',
  edition: '05/22',
  kind: 'supplemental_other',
  sourceUrl: 'https://content.markel.com/api/public/content/cyber-360-supplemental',
  recognize: {
    sha256: ['fccd39531795d27cbe323a5684d52691d2af53640e160ec9c5b2f591fecc4168'],
    fieldSignature: ['Text Field 517', 'Text Field 6092', 'Text Field 60110', 'Text Field 601030', 'Check Box 2073',
      'Check Box 3012', 'Check Box 2081', 'Text Field 60118'],
  },
  fillable: true,
  totalFields: 405,
  coverageNote: 'Signature, signature date and the Florida agent licence number are left blank. Also left for you: the insurer choice at the top, per-type record counts in 1b, your four largest customers (General 3), the cloud-provider table (9b) and prior years’ cyber policies (rows 2-5 of Other Insurance 1).',
  fills: [
    // ---------------------------------------------------------------- Header
    text('Text Field 517', 'applicant_name'),
    text('Text Field 602', 'website_domains'),
    text('Text Field 603', 'address_street'),
    text('Text Field 604', 'address_city'),
    text('Text Field 605', 'address_state'),
    text('Text Field 606', 'address_zip'),
    text('Text Field 607', 'security_contact_name'),
    text('Text Field 608', 'security_contact_email'),
    text('Text Field 609', 'security_contact_phone'),
    check('Check Box 108', 'markel_security_contact_role', 'it_director'),
    check('Check Box 107', 'markel_security_contact_role', 'secops'),
    check('Check Box 106', 'markel_security_contact_role', 'it_security'),
    check('Check Box 40', 'markel_security_contact_role', 'analyst'),
    check('Check Box 109', 'markel_security_contact_role', 'infosec_director'),
    check('Check Box 110', 'markel_security_contact_role', 'other'),
    { kind: 'text', f: 'Text Field 6010', q: 'tmhcc_security_contact_title', when: { q: 'markel_security_contact_role', eq: 'other' } },
    text('Text Field 6092', 'business_description'),
    // ---------------------------------------------------------------- General 1a
    text('Text Field 6013', 'revenue_last_fy', 'currency'),
    text('Text Field 6014', 'revenue_current_fy', 'currency'),
    text('Text Field 6015', 'revenue_next_12m', 'currency'),
    revSplit('Text Field 6016', 'revenue_last_fy', 'us'),
    revSplit('Text Field 6017', 'revenue_current_fy', 'us'),
    revSplit('Text Field 6018', 'revenue_next_12m', 'us'),
    revSplit('Text Field 6019', 'revenue_last_fy', 'foreign'),
    revSplit('Text Field 6020', 'revenue_current_fy', 'foreign'),
    revSplit('Text Field 6021', 'revenue_next_12m', 'foreign'),
    text('Text Field 6022', 'employee_count', 'number'),
    text('Text Field 6025', 'markel_endpoint_count', 'number'),
    // ---------------------------------------------------------------- General 1b
    ...ynPair('Check Box 113', 'Check Box 114', 'collects_card_data'),
    ...hasPair('Check Box 115', 'Check Box 116', 'atbay_sensitive_info_types', 'financial_accounts'),
    ...ynPair('Check Box 117', 'Check Box 118', 'collects_phi'),
    ...ynPair('Check Box 119', 'Check Box 120', 'biometric_data'),
    ...ynPair('Check Box 121', 'Check Box 122', 'markel_geolocation_data'),
    ...ynPair('Check Box 123', 'Check Box 124', 'collects_ssn'),
    ...ynPair('Check Box 125', 'Check Box 126', 'markel_other_private_data'),
    text('Text Field 6071', 'markel_other_private_data_desc'),
    text('Text Field 6051', 'pii_record_count', 'number'),
    // ---------------------------------------------------------------- General 2, 4
    ...pair('Check Box 127', 'Check Box 128', ['mna_12m', 'bzl_mna_planned'], anyYes(['mna_12m', 'bzl_mna_planned'])),
    ...ynPair('Check Box 129', 'Check Box 130', 'markel_written_contracts'),
    { kind: 'text', f: 'Text Field 6064', q: 'axis_client_agreement_pct', fmt: 'percent', when: { q: 'markel_written_contracts', eq: 'no' } },
    // ---------------------------------------------------------------- Data Privacy
    ...ynPair('Check Box 131', 'Check Box 132', 'markel_cpo'),
    { kind: 'text', f: 'Text Field 6065', q: 'markel_privacy_responsible_role', when: { q: 'markel_cpo', eq: 'no' } },
    ...ynPair('Check Box 133', 'Check Box 134', 'arch_privacy_policy'),
    text('Text Field 6067', 'markel_privacy_policy_review'),
    ...ynPair('Check Box 137', 'Check Box 138', 'markel_data_law_compliance'),
    { kind: 'text', f: 'Text Field 6068', q: 'markel_data_law_compliance_detail', when: { q: 'markel_data_law_compliance', eq: 'no' } },
    ...hasPair('Check Box 139', 'Check Box 140', 'markel_privacy_checks', 'internal_counsel'),
    ...hasPair('Check Box 141', 'Check Box 142', 'markel_privacy_checks', 'outside_counsel'),
    ...hasPair('Check Box 143', 'Check Box 144', 'markel_privacy_checks', 'software'),
    text('Text Field 6069', 'markel_privacy_software'),
    ...ynPair('Check Box 145', 'Check Box 146', 'markel_opt_in_out'),
    // ---------------------------------------------------------------- Access Controls
    ...ynPair('Check Box 147', 'Check Box 148', 'markel_ciso'),
    { kind: 'text', f: 'Text Field 60110', q: 'markel_security_responsible_role', when: { q: 'markel_ciso', eq: 'no' } },
    ...ynPair('Check Box 151', 'Check Box 152', 'mfa_privileged'),
    ...ynPair('Check Box 153', 'Check Box 154', 'markel_mfa_cloud'),
    ...ynPair('Check Box 299', 'Check Box 300', 'markel_mfa_vendors'),
    ...pair('Check Box 157', 'Check Box 158', ['mfa_remote_access', 'mfa_email'], remoteAndEmail),
    check('Check Box 159', 'atbay_workstation_admin', 'all_users'),
    check('Check Box 160', 'atbay_workstation_admin', { in: ['it_only_shared', 'it_only_separate'] }),
    check('Check Box 161', 'hfd_rdp_protection', 'disabled'),
    check('Check Box 162', 'hfd_rdp_protection', { in: RDP_ON }),
    check('Check Box 298', 'markel_rdp_controls', { has: 'vpn' }),
    check('Check Box 297', 'markel_rdp_controls', { has: 'mfa' }),
    check('Check Box 296', 'markel_rdp_controls', { has: 'honeypot' }),
    ...pair('Check Box 163', 'Check Box 164', ['atbay_pam'], notNone('atbay_pam', 'none')),
    text('Text Field 6070', 'tmhcc_pam_vendor'),
    ...ynPair('Check Box 165', 'Check Box 166', 'markel_zero_trust'),
    ...hasPair('Check Box 167', 'Check Box 168', 'markel_zero_trust_features', 'geofencing'),
    ...hasPair('Check Box 169', 'Check Box 170', 'markel_zero_trust_features', 'mfa'),
    ...hasPair('Check Box 171', 'Check Box 172', 'markel_zero_trust_features', 'conditional'),
    ...hasPair('Check Box 173', 'Check Box 174', 'markel_zero_trust_features', 'risk_based'),
    ...hasPair('Check Box 175', 'Check Box 176', 'markel_zero_trust_features', 'casb'),
    // ---------------------------------------------------------------- Internal Security 1-5
    ...ynPair('Check Box 301', 'Check Box 302', 'edr_used'),
    edrProducts('Text Field 6077'),
    check('Check Box 303', 'markel_edr_enforcement', { in: ['rules', 'behavioral', 'both'] }),
    check('Check Box 304', 'markel_edr_enforcement', 'none'),
    check('Check Box 305', 'markel_edr_enforcement', { in: ['rules', 'both'] }),
    check('Check Box 306', 'markel_edr_enforcement', { in: ['behavioral', 'both'] }),
    check('Check Box 307', 'markel_edr_enforcement', 'none'),
    text('Text Field 60111', 'markel_edr_pct_servers', 'percent%'),
    text('Text Field 60112', 'markel_edr_pct_endpoints', 'percent%'),
    ...ynPair('Check Box 3012', 'Check Box 3013', 'antivirus'),
    text('Text Field 6072', 'bzl863_epp_product'),
    ...ynPair('Check Box 177', 'Check Box 178', 'trv_dlp'),
    text('Text Field 6073', 'markel_dlp_product'),
    check('Check Box 286', 'hfd_o365_addons', { in: ['atp', 'mfa', 'atp_and_mfa', 'neither'] }),
    check('Check Box 285', 'hfd_o365_addons', 'not_used'),
    check('Check Box 290', 'hfd_o365_addons', { in: ['mfa', 'atp_and_mfa'] }),
    check('Check Box 289', 'hfd_o365_addons', { in: ['atp', 'atp_and_mfa'] }),
    macrosUnderO365,
    { kind: 'text', f: 'Text Field 6074', q: 'corvus_email_security_vendor', when: { q: 'hfd_o365_addons', eq: 'not_used' } },
    check('Check Box 287', 'markel_siem_monitoring', 'soc_247'),
    check('Check Box 284', 'markel_siem_monitoring', 'soc_business'),
    check('Check Box 283', 'markel_siem_monitoring', 'it_email_247'),
    check('Check Box 282', 'markel_siem_monitoring', 'it_business_hours'),
    check('Check Box 281', 'markel_siem_monitoring', 'none'),
    // ---------------------------------------------------------------- Internal Security 6-16
    check('Check Box 280', 'patch_critical_timeframe', { in: ['automatic', 'week'] }),
    check('Check Box 278', 'patch_critical_timeframe', 'month'),
    check('Check Box 276', 'patch_critical_timeframe', 'longer'),
    patchOtherText,
    eolBox('Check Box 268', 'yes'), eolBox('Check Box 269', 'no'), eolBox('Check Box 274', 'partial'), eolBox('Check Box 275', 'na'),
    rtoBox('Check Box 273', 'lt8'), rtoBox('Check Box 272', '8_12'), rtoBox('Check Box 271', '12_18'), rtoBox('Check Box 270', 'gt18'),
    ...ynPair('Check Box 266', 'Check Box 267', 'bcp_drp_plan'),
    text('Text Field 6080', 'markel_bcp_drp_tested_date', 'date'),
    ...ynPair('Check Box 264', 'Check Box 265', 'bcp_drp_plan'),
    text('Text Field 6081', 'markel_bcp_drp_tested_date', 'date'),
    ...ynPair('Check Box 262', 'Check Box 263', 'incident_response_plan'),
    text('Text Field 6082', 'axis_ir_last_tested'),
    ...ynPair('Check Box 260', 'Check Box 261', 'incident_response_plan'),
    text('Text Field 6083', 'axis_ir_last_tested'),
    text('Text Field 6084', 'markel_plans_description'),
    ...ynPair('Check Box 179', 'Check Box 180', 'markel_alt_facilities'),
    ...ynPair('Check Box 181', 'Check Box 182', 'markel_bcp_vendor_outage'),
    ...ynPair('Check Box 183', 'Check Box 184', 'markel_bcp_vendor_outage_tested'),
    ...ynPair('Check Box 185', 'Check Box 186', 'markel_redundant_providers'),
    ...ynPair('Check Box 187', 'Check Box 188', 'markel_irp_ransomware'),
    text('Text Field 6085', 'markel_irp_ransomware_exercise', 'date'),
    text('Text Field 6086', 'markel_ransomware_controls'),
    text('Text Field 6087', 'markel_records_largest_segment', 'number'),
    check('Check Box 259', 'markel_sensitive_segmentation', 'segmentation'),
    check('Check Box 257', 'markel_sensitive_segmentation', 'micro'),
    check('Check Box 258', 'markel_sensitive_segmentation', 'none'),
    ...ynPair('Check Box 255', 'Check Box 256', 'encryption_in_transit'),
    ...ynPair('Check Box 253', 'Check Box 254', 'encryption_at_rest'),
    ...ynPair('Check Box 191', 'Check Box 192', 'encryption_mobile'),
    text('Text Field 6088', 'markel_encryption_gaps'),
    ...ynPair('Check Box 193', 'Check Box 194', 'cna_need_to_know'),
    text('Text Field 6089', 'markel_least_privilege_desc'),
    // ---------------------------------------------------------------- Email Security
    check('Check Box 251', 'tmhcc_email_auth', { has: 'spf' }),
    check('Check Box 250', 'tmhcc_email_auth', { has: 'dkim' }),
    check('Check Box 249', 'tmhcc_email_auth', { has: 'dmarc' }),
    ...ynPair('Check Box 195', 'Check Box 196', 'corvus_seg_used'),
    ...hasPair('Check Box 197', 'Check Box 198', 'bzl863_email_controls', 'tag_external'),
    // ---------------------------------------------------------------- Backup
    check('Check Box 245', 'backup_frequency', { in: ['continuous', 'daily'] }),
    check('Check Box 244', 'backup_frequency', 'weekly'),
    check('Check Box 243', 'backup_frequency', 'monthly'),
    check('Check Box 248', 'backup_frequency', 'less'),
    check('Check Box 242', 'markel_backup_locations', { has: 'cloud' }),
    check('Check Box 240', 'markel_backup_locations', { has: 'secondary_dc' }),
    check('Check Box 238', 'markel_backup_locations', { has: 'offline_segment' }),
    ...hasPair('Check Box 199', 'Check Box 200', 'corvus_backup_controls', 'segmented'),
    ...ynPair('Check Box 201', 'Check Box 202', 'backup_encrypted'),
    ...hasPair('Check Box 203', 'Check Box 204', 'corvus_backup_controls', 'mfa_console', 'mfa_files'),
    ...ynPair('Check Box 205', 'Check Box 206', 'markel_backup_vaulted_creds'),
    ...ynPair('Check Box 207', 'Check Box 208', 'backup_tested_annually'),
    ...ynPair('Check Box 209', 'Check Box 2010', 'backup_immutable'),
    ...ynPair('Check Box 2011', 'Check Box 2012', 'tmhcc_backup_malware_check'),
    text('Text Field 6090', 'markel_backup_gaps'),
    // ---------------------------------------------------------------- Supply Chain
    nthVendor('Text Field 6091', 0), nthVendor('Text Field 60113', 1), nthVendor('Text Field 60114', 2),
    ...ynPair('Check Box 2014', 'Check Box 2015', 'markel_vendor_policy'),
    ...ynPair('Check Box 2016', 'Check Box 2017', 'axis_vendor_agreements'),
    ...ynPair('Check Box 211', 'Check Box 2018', 'arch_vendor_indemnity'),
    check('Check Box 2081', 'markel_vendor_contract_pct', { range: [0, 25] }),
    check('Check Box 2080', 'markel_vendor_contract_pct', { range: [26, 50] }),
    check('Check Box 2079', 'markel_vendor_contract_pct', { range: [51, 75] }),
    check('Check Box 2078', 'markel_vendor_contract_pct', { range: [76, 100] }),
    ...hasPair('Check Box 2019', 'Check Box 2020', 'trv_vendor_controls', 'insurance_required'),
    ...ynPair('Check Box 2040', 'Check Box 2041', 'arch_vendor_audit'),
    check('Check Box 2074', 'markel_vendor_audit_freq', 'quarterly'),
    check('Check Box 2075', 'markel_vendor_audit_freq', 'annually'),
    check('Check Box 2076', 'markel_vendor_audit_freq', 'twice_yearly'),
    check('Check Box 2077', 'markel_vendor_audit_freq', 'other'),
    text('Text Field 60118', 'markel_vendor_audit_by'),
    ...ynPair('Check Box 2021', 'Check Box 2022', 'markel_vendor_least_privilege'),
    ...ynPair('Check Box 212', 'Check Box 2023', 'dual_approval_wire'),
    ...ynPair('Check Box 310', 'Check Box 2042', 'trv_se_vendor_change_callback'),
    text('Text Field 6095', 'bzl863_epp_product'),
    text('Text Field 6096', 'markel_internet_provider'),
    text('Text Field 6097', 'markel_asp_provider'),
    edrProducts('Text Field 6098'),
    text('Text Field 6099', 'tmhcc_cloud_provider'),
    text('Text Field 60100', 'corvus_mssp_name'),
    text('Text Field 60101', 'trv_provider_data_center_hosting'),
    text('Text Field 60102', 'msp_names'),
    text('Text Field 60103', 'trv_provider_payment_processing'),
    text('Text Field 60104', 'trv_provider_web_hosting'),
    text('Text Field 60105', 'atbay_firewall_vendors'),
    // ---------------------------------------------------------------- Employee Training
    ...freqBoxes('phishing_training_frequency', ['Check Box 232', 'Check Box 231', 'Check Box 230', 'Check Box 229', 'Check Box 228']),
    ...freqBoxes('markel_awareness_training_freq', ['Check Box 227', 'Check Box 226', 'Check Box 225', 'Check Box 224', 'Check Box 223']),
    ...ynPair('Check Box 214', 'Check Box 2027', 'fundstransfer_training'),
    ...freqBoxes('markel_admin_phishing_training_freq', ['Check Box 222', 'Check Box 221', 'Check Box 220', 'Check Box 219', 'Check Box 218']),
    // ---------------------------------------------------------------- PCI
    ...ynPair('Check Box 308', 'Check Box 2036', 'pci_compliant'),
    pciLevel,
    text('Text Field 60116', 'trv_pc_pci_last_audit', 'date'),
    ...ynPair('Check Box 309', 'Check Box 2037', 'trv_pc_pos_segmented'),
    ...ynPair('Check Box 3010', 'Check Box 2038', 'outsource_payment_processing'),
    text('Text Field 60117', 'trv_provider_payment_processing'),
    ...ynPair('Check Box 215', 'Check Box 2028', 'trv_pc_stores_card_data'),
    ...ynPair('Check Box 2029', 'Check Box 2030', 'trv_pc_stored_card_encrypted'),
    ...ynPair('Check Box 2031', 'Check Box 2032', 'markel_card_data_pam'),
    ...ynPair('Check Box 216', 'Check Box 2033', 'trv_card_p2pe'),
    ...ynPair('Check Box 2034', 'Check Box 2035', 'trv_pc_pos_tokenization'),
    text('Text Field 60119', 'markel_tokenization_vendor'),
    ...pair('Check Box 3011', 'Check Box 2039', ['firewall', 'antivirus'], fwAndAv),
    // ---------------------------------------------------------------- Media
    ...ynPair('Check Box 2045', 'Check Box 2046', 'markel_marketing_agency'),
    ...ynPair('Check Box 2047', 'Check Box 2048', 'markel_media_services_for_fee'),
    ...ynPair('Check Box 2049', 'Check Box 2050', 'markel_content_staff_training'),
    ...ynPair('Check Box 2051', 'Check Box 2052', 'arch_user_content'),
    ...ynPair('Check Box 2053', 'Check Box 2054', 'arch_user_content_moderation'),
    ...ynPair('Check Box 2057', 'Check Box 2058', 'markel_real_people_content'),
    ...ynPair('Check Box 2059', 'Check Box 2060', 'corvus_media_rights'),
    // ---------------------------------------------------------------- Other Insurance and Loss History
    check('Check Box 2073', 'cyber_current_coverage', 'no'),
    curText('Text Field 601020', 'current_carrier'),
    curText('Text Field 601026', 'current_limit', 'currency'),
    curText('Text Field 601028', 'current_retention', 'currency'),
    curText('Text Field 601021', 'current_premium', 'currency'),
    curDates,
    curText('Text Field 601030', 'cyber_first_purchased', 'date'),
    text('Text Field 601050', 'markel_gl_carrier'),
    text('Text Field 601051', 'markel_gl_limit', 'currency'),
    text('Text Field 601052', 'markel_gl_deductible', 'currency'),
    text('Text Field 601053', 'markel_gl_expiration', 'date'),
    text('Text Field 601054', 'markel_pl_carrier'),
    text('Text Field 601055', 'markel_pl_limit', 'currency'),
    text('Text Field 601056', 'markel_pl_deductible', 'currency'),
    text('Text Field 601057', 'markel_pl_expiration', 'date'),
    ...ynPair('Check Box 2082', 'Check Box 2083', 'markel_prior_losses'),
    text('Text Field 601061', 'markel_prior_losses_detail'),
    ...ynPair('Check Box 2071', 'Check Box 2072', 'known_circumstances'),
    text('Text Field 601059', 'bzl_known_circumstances_detail'),
    text('Text Field 601060', 'coverage_notes'),
    // ---------------------------------------------------------------- Signature block (printed name and title only)
    text('Text Field 6012', 'signer_name'),
    text('Text Field 6078', 'signer_title'),
  ],
  sheet: [
    s('Header', 'applicant_name'), s('Header', 'website_domains'), s('Header', 'address_street'), s('Header', 'address_city'),
    s('Header', 'address_state'), s('Header', 'address_zip'),
    s('Header', 'security_contact_name'), s('Header', 'security_contact_email'), s('Header', 'security_contact_phone'),
    s('Header', 'markel_security_contact_role'), s('Header', 'tmhcc_security_contact_title', 'only if the role is "other"'),
    s('General information', 'business_description'),
    s('General 1a', 'revenue_last_fy', 'total revenue, most recent fiscal year'), s('General 1a', 'revenue_current_fy', 'projection for current year'),
    s('General 1a', 'revenue_next_12m', 'next year estimate'),
    s('General 1a', 'pct_revenue_foreign', 'US and foreign revenue lines: total split by this share'),
    s('General 1a', 'employee_count'), s('General 1a', 'markel_endpoint_count'),
    s('General 1b', 'collects_card_data'), sHas('General 1b', 'atbay_sensitive_info_types', 'financial_accounts', 'financial or banking information'),
    s('General 1b', 'collects_phi'), s('General 1b', 'biometric_data'), s('General 1b', 'markel_geolocation_data'),
    s('General 1b', 'collects_ssn', 'also national ID numbers'), s('General 1b', 'markel_other_private_data'), s('General 1b', 'markel_other_private_data_desc'),
    s('General 1b', 'pii_record_count', 'total records stored; counts per type and transmitted/received are left for you'),
    s('General 2', 'mna_12m', 'past 12 months'), s('General 2', 'bzl_mna_planned', 'agreed or planned, next 12 months'),
    s('General 3', 'markel_top_customers'),
    s('General 4', 'markel_written_contracts'), s('General 4', 'axis_client_agreement_pct', 'if no'),
    s('Data Privacy 1', 'markel_cpo'), s('Data Privacy 1', 'markel_privacy_responsible_role', 'if no'),
    s('Data Privacy 2', 'arch_privacy_policy', 'company-wide, documented'), s('Data Privacy 2', 'markel_privacy_policy_review'),
    s('Data Privacy 3', 'markel_data_law_compliance'), s('Data Privacy 3', 'markel_data_law_compliance_detail', 'if no'),
    sHas('Data Privacy 4', 'markel_privacy_checks', 'internal_counsel'), sHas('Data Privacy 4', 'markel_privacy_checks', 'outside_counsel'),
    sHas('Data Privacy 4', 'markel_privacy_checks', 'software'), s('Data Privacy 4', 'markel_privacy_software'),
    s('Data Privacy 5', 'markel_opt_in_out'),
    s('Access Controls 1', 'markel_ciso'), s('Access Controls 1', 'markel_security_responsible_role', 'if no'),
    s('Access Controls 2', 'mfa_privileged'), s('Access Controls 2', 'markel_mfa_cloud'), s('Access Controls 2', 'markel_mfa_vendors'),
    s('Access Controls 3', 'mfa_remote_access', 'Yes only if MFA covers network AND email remote access'), s('Access Controls 3', 'mfa_email'),
    s('Access Controls 4', 'atbay_workstation_admin', 'Yes = every employee is admin on their own computer'),
    s('Access Controls 5', 'hfd_rdp_protection', 'Yes = RDP turned off completely'), s('Access Controls 5', 'markel_rdp_controls', 'if RDP is not turned off'),
    s('Access Controls 6', 'atbay_pam'), s('Access Controls 6', 'tmhcc_pam_vendor'),
    s('Access Controls 7', 'markel_zero_trust'),
    sHas('Access Controls 8', 'markel_zero_trust_features', 'geofencing'), sHas('Access Controls 8', 'markel_zero_trust_features', 'mfa'),
    sHas('Access Controls 8', 'markel_zero_trust_features', 'conditional'), sHas('Access Controls 8', 'markel_zero_trust_features', 'risk_based'),
    sHas('Access Controls 8', 'markel_zero_trust_features', 'casb'),
    s('Internal Security 1', 'edr_used'), s('Internal Security 1', 'edr_vendor'), s('Internal Security 1', 'edr_other'),
    s('Internal Security 1', 'markel_edr_enforcement'), s('Internal Security 1', 'markel_edr_pct_servers'), s('Internal Security 1', 'markel_edr_pct_endpoints'),
    s('Internal Security 2', 'antivirus', 'endpoint protection (EPP) tool'), s('Internal Security 2', 'bzl863_epp_product'),
    s('Internal Security 3', 'trv_dlp'), s('Internal Security 3', 'markel_dlp_product'),
    s('Internal Security 4', 'hfd_o365_addons'), s('Internal Security 4', 'bzl863_macros_disabled', 'only if Microsoft 365 is used'),
    s('Internal Security 4', 'corvus_email_security_vendor', 'only if Microsoft 365 is not used'),
    s('Internal Security 5', 'markel_siem_monitoring'),
    s('Internal Security 6', 'patch_critical_timeframe', 'critical and high-severity patches'),
    s('Internal Security 7', 'eol_software', 'N/A if no unsupported software'), s('Internal Security 7', 'markel_eol_segregated'),
    s('Internal Security 8', 'hfd_restore_hours', 'recovery time objective (RTO)'), s('Internal Security 8', 'rto_hours'),
    s('Internal Security 9', 'bcp_drp_plan', 'business continuity plan and disaster recovery plan lines'),
    s('Internal Security 9', 'markel_bcp_drp_tested_date'),
    s('Internal Security 9', 'incident_response_plan', 'both incident response plan lines'), s('Internal Security 9', 'axis_ir_last_tested'),
    s('Internal Security 9', 'markel_plans_description'),
    s('Internal Security 10', 'markel_alt_facilities'),
    s('Internal Security 11', 'markel_bcp_vendor_outage'), s('Internal Security 11a', 'markel_bcp_vendor_outage_tested'),
    s('Internal Security 12', 'markel_redundant_providers'),
    s('Internal Security 13', 'markel_irp_ransomware'), s('Internal Security 13', 'markel_irp_ransomware_exercise'),
    s('Internal Security 13', 'markel_ransomware_controls'),
    s('Internal Security 14', 'markel_records_largest_segment'), s('Internal Security 14', 'markel_sensitive_segmentation'),
    s('Internal Security 15', 'encryption_in_transit'), s('Internal Security 15', 'encryption_at_rest'), s('Internal Security 15', 'encryption_mobile'),
    s('Internal Security 15', 'markel_encryption_gaps'),
    s('Internal Security 16', 'cna_need_to_know', 'least privilege for sensitive data'), s('Internal Security 16', 'markel_least_privilege_desc'),
    sHas('Email Security 1', 'tmhcc_email_auth', 'spf'), sHas('Email Security 1', 'tmhcc_email_auth', 'dkim'), sHas('Email Security 1', 'tmhcc_email_auth', 'dmarc'),
    s('Email Security 2', 'corvus_seg_used', 'attachments tested in a sandbox before delivery'),
    sHas('Email Security 3', 'bzl863_email_controls', 'tag_external'),
    s('Backup 1', 'backup_frequency'), s('Backup 2', 'markel_backup_locations'),
    sHas('Backup 3', 'corvus_backup_controls', 'segmented', 'segmentation'), s('Backup 3', 'backup_encrypted'),
    s('Backup 3', 'corvus_backup_controls', 'MFA: either MFA option counts'), s('Backup 3', 'markel_backup_vaulted_creds'),
    s('Backup 3', 'backup_tested_annually', 'tested for restore'), s('Backup 3', 'backup_immutable'), s('Backup 3', 'tmhcc_backup_malware_check'),
    s('Backup 3', 'markel_backup_gaps'),
    s('Supply Chain 1', 'markel_top_tech_vendors'),
    s('Supply Chain 2', 'markel_vendor_policy'),
    s('Supply Chain 3', 'axis_vendor_agreements', 'contracts required of all vendors'), s('Supply Chain 3', 'arch_vendor_indemnity'),
    s('Supply Chain 3', 'markel_vendor_contract_pct'),
    sHas('Supply Chain 4', 'trv_vendor_controls', 'insurance_required', 'vendors must carry cyber insurance'),
    s('Supply Chain 5', 'arch_vendor_audit'), s('Supply Chain 5', 'markel_vendor_audit_freq'), s('Supply Chain 5', 'markel_vendor_audit_by'),
    s('Supply Chain 6', 'markel_vendor_least_privilege'),
    s('Supply Chain 7', 'dual_approval_wire'),
    s('Supply Chain 8', 'trv_se_vendor_change_callback'),
    s('Supply Chain 9a', 'bzl863_epp_product', 'anti-virus software'), s('Supply Chain 9a', 'markel_internet_provider'),
    s('Supply Chain 9a', 'markel_asp_provider', 'broadband ASP services'), s('Supply Chain 9a', 'edr_vendor', 'intrusion (EDR) detection software'),
    s('Supply Chain 9a', 'tmhcc_cloud_provider', 'cloud services'), s('Supply Chain 9a', 'corvus_mssp_name', 'managed security services'),
    s('Supply Chain 9a', 'trv_provider_data_center_hosting', 'colocation services'), s('Supply Chain 9a', 'msp_names', 'outsourcing services'),
    s('Supply Chain 9a', 'trv_provider_payment_processing'), s('Supply Chain 9a', 'trv_provider_web_hosting'),
    s('Supply Chain 9a', 'atbay_firewall_vendors', 'firewall technology'),
    s('Supply Chain 9b', 'tmhcc_cloud_provider', 'one row per cloud provider used for card processing or private data: type, service, number of records, encrypted'),
    s('Training 1', 'phishing_training_frequency', 'phishing campaigns'),
    s('Training 2', 'markel_awareness_training_freq'), s('Training 2', 'fundstransfer_training', 'impersonation-fraud training included'),
    s('Training 3', 'markel_admin_phishing_training_freq'),
    s('PCI 1', 'pci_compliant'), s('PCI 1', 'pci_level'), s('PCI 1', 'trv_pc_pci_last_audit', 'date compliance achieved'),
    s('PCI 2', 'trv_pc_pos_segmented', 'card data kept apart from the rest of the network'),
    s('PCI 3', 'outsource_payment_processing', 'outside vendor for online payments'), s('PCI 3', 'trv_provider_payment_processing'),
    s('PCI 4', 'trv_pc_stores_card_data'), s('PCI 4', 'trv_pc_stored_card_encrypted'), s('PCI 4', 'markel_card_data_pam'),
    s('PCI 5', 'trv_card_p2pe'),
    s('PCI 6', 'trv_pc_pos_tokenization'), s('PCI 6', 'markel_tokenization_vendor'),
    s('PCI 7', 'firewall', 'Yes only if firewall AND antivirus protect card data'), s('PCI 7', 'antivirus'),
    s('Media 1', 'markel_marketing_agency'), s('Media 2', 'markel_media_services_for_fee'), s('Media 3', 'markel_content_staff_training'),
    s('Media 4', 'arch_user_content'), s('Media 4', 'arch_user_content_moderation'),
    s('Media 5', 'markel_real_people_content'), s('Media 5', 'corvus_media_rights', 'all clearances obtained'),
    s('Other Insurance 1', 'cyber_current_coverage', 'tick "none" if no'), s('Other Insurance 1', 'current_carrier'), s('Other Insurance 1', 'current_limit'),
    s('Other Insurance 1', 'current_retention', 'deductible'), s('Other Insurance 1', 'current_premium'),
    s('Other Insurance 1', 'rt_current_effective', 'inception date'), s('Other Insurance 1', 'current_expiration'),
    s('Other Insurance 1', 'cyber_first_purchased', 'retroactive / prior acts date; earlier years’ policies are left for you'),
    s('Other Insurance 2', 'markel_gl_carrier'), s('Other Insurance 2', 'markel_gl_limit'), s('Other Insurance 2', 'markel_gl_deductible'),
    s('Other Insurance 2', 'markel_gl_expiration'),
    s('Other Insurance 2', 'markel_pl_carrier'), s('Other Insurance 2', 'markel_pl_limit'), s('Other Insurance 2', 'markel_pl_deductible'),
    s('Other Insurance 2', 'markel_pl_expiration'),
    s('Other Insurance 3', 'markel_prior_losses'), s('Other Insurance 3', 'markel_prior_losses_detail'),
    s('Other Insurance 4', 'known_circumstances'), s('Other Insurance 4', 'bzl_known_circumstances_detail'),
    s('Additional information', 'coverage_notes'),
    s('Signature', 'signer_name', 'printed name only'), s('Signature', 'signer_title'),
  ],
  extraQuestions: [
    ...MARKEL_SHARED,
    markel_security_contact_role, markel_endpoint_count, markel_top_customers, markel_written_contracts,
    markel_cpo, markel_privacy_responsible_role, markel_privacy_policy_review, markel_privacy_checks, markel_privacy_software,
    markel_opt_in_out, markel_security_responsible_role, markel_mfa_cloud, markel_mfa_vendors, markel_rdp_controls,
    markel_zero_trust, markel_zero_trust_features, markel_edr_enforcement, markel_edr_pct_servers, markel_edr_pct_endpoints,
    markel_dlp_product, markel_siem_monitoring, markel_eol_segregated, markel_bcp_drp_tested_date, markel_plans_description,
    markel_alt_facilities, markel_bcp_vendor_outage, markel_bcp_vendor_outage_tested, markel_redundant_providers,
    markel_irp_ransomware, markel_irp_ransomware_exercise, markel_ransomware_controls, markel_records_largest_segment,
    markel_sensitive_segmentation, markel_encryption_gaps, markel_least_privilege_desc, markel_backup_locations,
    markel_backup_vaulted_creds, markel_backup_gaps, markel_top_tech_vendors, markel_vendor_policy, markel_vendor_contract_pct,
    markel_vendor_audit_freq, markel_vendor_audit_by, markel_vendor_least_privilege, markel_internet_provider, markel_asp_provider,
    markel_awareness_training_freq, markel_admin_phishing_training_freq, markel_card_data_pam, markel_tokenization_vendor,
    markel_marketing_agency, markel_media_services_for_fee, markel_content_staff_training, markel_real_people_content,
    markel_gl_carrier, markel_gl_limit, markel_gl_deductible, markel_gl_expiration,
    markel_pl_carrier, markel_pl_limit, markel_pl_deductible, markel_pl_expiration,
    markel_prior_losses, markel_prior_losses_detail,
  ],
}
