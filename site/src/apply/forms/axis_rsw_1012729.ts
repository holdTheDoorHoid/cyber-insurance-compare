// AXIS - Cyber Ransomware Supplemental Application
// Form AXIS 1012729, edition 01/22. Field listing: research/pdf-fields/axis-1012729-0122-ransomware-supplemental.json
//
// NOT FILLABLE: pdf-lib can list this PDF's 147 form fields (plus two signature boxes), but the
// publisher encrypted the file against changes, so we do not write into it and only the answer
// sheet is built (fills 0 of 147). We do not try to remove the encryption.
//
// Answer sheet: the form prints no question numbers, so each line is keyed to the printed section
// (Applicant, Governance & Controls, Training & Awareness, Backups, Recovery Time & Impact,
// Additional Comments, Signature) plus a short note naming the question. Left off on purpose: the
// signature and its date, and the whole "to be completed by producers only" page (retail and
// wholesale producer names, cities, phones, licence numbers and signature).
//
// Notes on matching:
// - Office 365, its ATP/Defender add-on and MFA for all 365 users are one existing choice
//   (hfd_o365_addons).
// - MFA "for critical information" reuses corvus_mfa_critical_apps; personal devices, third-party
//   access and non-critical systems are one new multi.
// - "If no PAM tool, how are admin accounts secured?" points at corvus_priv_controls.
// - RDP: "is RDP enabled" uses hfd_rdp_protection ("turned off" = No); internal / external reach
//   uses axis_rdp_reach.
// - Patching targets get new choices because AXIS's time bands (under 24 hours, 24-72 hours, ...)
//   are finer than our patch_critical_timeframe.
// - Backup frequency uses backup_frequency (the form also offers quarterly, twice a year and
//   yearly; pick "less often than monthly" and write the exact one). Backup measures reuse
//   corvus_backup_controls (MFA, segmentation, unique credentials), backup_encrypted,
//   backup_immutable and tmhcc_backup_malware_check.
// - Recovery time objective reuses hfd_restore_hours and "time until business is materially
//   interrupted" reuses hfd_impact_time (both are hour bands); "validated in the last 12 months"
//   reuses bcp_drp_tested.
import type { FormMap, Question } from '../types'
import { s, sHas } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const yn = { type: 'yesno' as const }

export const axis_rsw_edr_pct_endpoints: Question = {
  id: 'axis_rsw_edr_pct_endpoints', section: 'devices', type: 'percent',
  label: 'On about what share of staff computers (laptops and desktops) is EDR installed (%)?',
  showIf: { q: 'edr_used', eq: 'yes' },
}
export const axis_rsw_edr_pct_servers: Question = {
  id: 'axis_rsw_edr_pct_servers', section: 'devices', type: 'percent',
  label: 'On about what share of servers is EDR installed (%)?',
  showIf: { q: 'edr_used', eq: 'yes' },
}
export const axis_rsw_mfa_scope: Question = {
  id: 'axis_rsw_mfa_scope', section: 'access', type: 'multi',
  label: 'Is MFA also required in any of these cases?',
  help: 'Personal devices: phones or computers the business does not own. Third-party access: outside vendors or contractors signing in to your systems. Non-critical systems: everyday applications and information that are not business-critical.',
  choices: c([['personal_devices', 'Signing in from personal devices'], ['vendor_access', 'Third-party or vendor access'],
    ['noncritical', 'Non-critical information and applications'], ['none', 'None of these']]),
}
export const axis_rsw_pam_mfa: Question = {
  id: 'axis_rsw_pam_mfa', section: 'access', ...yn,
  label: 'Is MFA needed to get into the privileged access management (PAM) tool itself?',
  showIf: { q: 'atbay_pam', in: ['credentials', 'credentials_and_monitoring'] },
}
export const axis_rsw_mfa_methods: Question = {
  id: 'axis_rsw_mfa_methods', section: 'access', type: 'multi',
  label: 'Which kinds of second factor do people use for MFA?',
  help: 'An authenticator app shows a code or a prompt on a phone. An endpoint certificate is a digital certificate installed on a company device. A physical security key is a small USB or NFC device such as a YubiKey.',
  choices: c([['sms', 'Text message (SMS) code'], ['biometric', 'Fingerprint or face'], ['app', 'Authenticator app'],
    ['email', 'Code sent to a second email address'], ['certificate', 'Certificate on the device'], ['hardware_key', 'Physical security key'],
    ['other', 'Something else']]),
}
export const axis_rsw_sms_personal_device: Question = {
  id: 'axis_rsw_sms_personal_device', section: 'access', ...yn,
  label: 'Do text-message codes go to phones the business does not own?',
  showIf: { q: 'axis_rsw_mfa_methods', has: 'sms' },
}
export const axis_rsw_mfa_methods_other: Question = {
  id: 'axis_rsw_mfa_methods_other', section: 'access', type: 'text',
  label: 'Other kind of second factor', showIf: { q: 'axis_rsw_mfa_methods', has: 'other' },
}
export const axis_rsw_domain_admin_count: Question = {
  id: 'axis_rsw_domain_admin_count', section: 'access', type: 'number',
  label: 'How many user and service accounts are in the Domain Admins group?',
  help: 'Domain Admins is the most powerful group in a Windows (Active Directory) network. Service accounts are accounts used by software rather than people. Your IT provider can look this up.',
}
export const axis_rsw_admin_directory: Question = {
  id: 'axis_rsw_admin_directory', section: 'access', type: 'multi',
  label: 'Where are those administrator accounts kept?',
  help: 'A local directory is a list of accounts on one machine; Active Directory is the central Windows directory for the whole network.',
  choices: c([['local', 'Local directory'], ['active_directory', 'Active Directory'], ['other', 'Somewhere else']]),
}
export const axis_rsw_admin_directory_other: Question = {
  id: 'axis_rsw_admin_directory_other', section: 'access', type: 'text',
  label: 'Where else are administrator accounts kept?', showIf: { q: 'axis_rsw_admin_directory', has: 'other' },
}
export const axis_rsw_rdp_controls: Question = {
  id: 'axis_rsw_rdp_controls', section: 'access', type: 'multi',
  label: 'If Remote Desktop (RDP) is turned on, which of these protect it?',
  help: 'Network level authentication (NLA) makes people sign in before a remote desktop session is set up. PAM: connections go through a privileged access management tool.',
  choices: c([['vpn_mfa_only', 'Only reachable through a VPN that uses MFA'], ['mfa', 'MFA on the RDP sign-in'],
    ['pam', 'Goes through a PAM tool'], ['nla', 'Network level authentication turned on'], ['none', 'None of these']]),
}
export const axis_rsw_rdp_other: Question = {
  id: 'axis_rsw_rdp_other', section: 'access', type: 'textarea',
  label: 'Any other protections on Remote Desktop use',
}
export const axis_rsw_vuln_process: Question = {
  id: 'axis_rsw_vuln_process', section: 'devices', type: 'textarea',
  label: 'Describe how you find and fix security weaknesses, and how fast critical patches go in',
  help: 'For example how often systems are scanned, who reviews the results and how updates are rolled out.',
}
export const axis_rsw_critical_patch_target: Question = {
  id: 'axis_rsw_critical_patch_target', section: 'devices', type: 'choice',
  label: 'Target time for installing critical security patches',
  choices: c([['lt24h', 'Under 24 hours'], ['24_72h', '24 to 72 hours'], ['3_7d', '3 to 7 days'], ['gt7d', 'More than 7 days']]),
}
export const axis_rsw_normal_patch_target: Question = {
  id: 'axis_rsw_normal_patch_target', section: 'devices', type: 'choice',
  label: 'Target time for installing other (non-critical) security patches',
  choices: c([['lt7d', 'Under 7 days'], ['7_14d', '7 to 14 days'], ['14_30d', '14 to 30 days'], ['gt30d', 'More than 30 days']]),
}
export const axis_rsw_soc_managed: Question = {
  id: 'axis_rsw_soc_managed', section: 'devices', type: 'choice',
  label: 'Who runs the security operations centre (SOC)?',
  choices: c([['internal', 'Our own staff'], ['third_party', 'An outside company'], ['hybrid', 'A mix of both']]),
  showIf: { q: 'tmhcc_soc', eq: 'yes' },
}
export const axis_rsw_soc_notes: Question = {
  id: 'axis_rsw_soc_notes', section: 'devices', type: 'textarea',
  label: 'Anything else about your security operations centre (SOC)', showIf: { q: 'tmhcc_soc', eq: 'yes' },
}
export const axis_rsw_eol_plan: Question = {
  id: 'axis_rsw_eol_plan', section: 'devices', type: 'textarea',
  label: 'For unsupported (end-of-life) software or systems: what they are used for, and the plans and protections around them',
  help: 'For example plans to replace or retire them, keeping them on a separate network, or extra monitoring.',
  showIf: { q: 'eol_software', eq: 'yes' },
}
export const axis_rsw_segmented: Question = {
  id: 'axis_rsw_segmented', section: 'devices', ...yn,
  label: 'Is the network divided into separate segments, so a problem in one part cannot easily spread to the rest?',
  help: 'Network segmentation splits one network into zones with controlled connections between them.',
}
export const axis_rsw_segment_basis: Question = {
  id: 'axis_rsw_segment_basis', section: 'devices', type: 'multi',
  label: 'On what basis is the network divided?',
  choices: c([['geography', 'Geography'], ['criticality', 'How critical the systems are'], ['subsidiaries', 'Subsidiaries'],
    ['locations', 'Physical locations (offices, stores)'], ['function', 'Business function'], ['data_class', 'Type or sensitivity of data']]),
  showIf: { q: 'axis_rsw_segmented', eq: 'yes' },
}
export const axis_rsw_segment_notes: Question = {
  id: 'axis_rsw_segment_notes', section: 'devices', type: 'textarea',
  label: 'Anything else about how the network is divided', showIf: { q: 'axis_rsw_segmented', eq: 'yes' },
}
export const axis_rsw_training_topics: Question = {
  id: 'axis_rsw_training_topics', section: 'people', type: 'multi',
  label: 'Which of these topics does required yearly security and privacy training for staff and contractors cover?',
  help: 'Role-based training is tailored to particular jobs, for example finance staff or administrators.',
  choices: c([['social_engineering', 'Social engineering'], ['phishing', 'Phishing'], ['role_based', 'Role-based training'],
    ['threat_awareness', 'Security and threat awareness'], ['privacy', 'Privacy and data handling'], ['none', 'None of these']]),
}
export const axis_rsw_training_other: Question = {
  id: 'axis_rsw_training_other', section: 'people', type: 'text',
  label: 'Other topics in that training',
}
export const axis_rsw_sim_style: Question = {
  id: 'axis_rsw_sim_style', section: 'people', type: 'multi',
  label: 'How are simulated phishing emails sent?',
  help: 'Role-based: different tests for different jobs. Targeted: aimed at particular people or teams. Staggered: sent at different times so staff cannot warn each other.',
  choices: c([['role_based', 'Role-based'], ['targeted', 'Targeted'], ['staggered', 'Staggered'], ['none', 'None of these']]),
}
const RATE = c([['lt5', 'Under 5%'], ['5_10', '5 to 10%'], ['10_15', '10 to 15%'], ['15_20', '15 to 20%'], ['gt20', 'Over 20%'], ['unknown', 'Don’t know']])
export const axis_rsw_click_rate: Question = {
  id: 'axis_rsw_click_rate', section: 'people', type: 'choice',
  label: 'In the most recent phishing simulation, what share of staff clicked the link?',
  choices: RATE,
}
export const axis_rsw_report_rate: Question = {
  id: 'axis_rsw_report_rate', section: 'people', type: 'choice',
  label: 'In the most recent phishing simulation, what share of staff reported the email?',
  choices: RATE,
}
export const axis_rsw_report_button: Question = {
  id: 'axis_rsw_report_button', section: 'people', ...yn,
  label: 'Does every email user have a "report phishing" button in their email program?',
}
export const axis_rsw_repeat_clickers: Question = {
  id: 'axis_rsw_repeat_clickers', section: 'people', type: 'textarea',
  label: 'What happens when someone keeps clicking on phishing tests?',
  help: 'For example extra training, a talk with a manager, or tighter controls on their account.',
}
export const axis_rsw_backup_media: Question = {
  id: 'axis_rsw_backup_media', section: 'backups', type: 'multi',
  label: 'What are backups made on?',
  choices: c([['tape', 'Tapes'], ['disk', 'Disks'], ['cloud', 'Cloud']]),
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_backup_more_locations: Question = {
  id: 'axis_rsw_backup_more_locations', section: 'backups', type: 'multi',
  label: 'Are backups also kept in either of these places?',
  help: 'An MSSP is a managed security service provider. A secondary data centre is a second site with its own servers.',
  choices: c([['mssp', 'With a managed security service provider'], ['secondary_dc', 'At a secondary data centre'], ['none', 'Neither']]),
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_backup_overview: Question = {
  id: 'axis_rsw_backup_overview', section: 'backups', type: 'textarea',
  label: 'Describe your backup set-up and who can get into the backups',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_backup_pam: Question = {
  id: 'axis_rsw_backup_pam', section: 'backups', ...yn,
  label: 'Is administrator access to the backups controlled through a privileged access management (PAM) tool?',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_backup_controls_other: Question = {
  id: 'axis_rsw_backup_controls_other', section: 'backups', type: 'text',
  label: 'Any other protections on the backups', showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_backup_keys_offline: Question = {
  id: 'axis_rsw_backup_keys_offline', section: 'backups', type: 'yesno_na',
  label: 'If backups are encrypted, are the encryption keys kept offline?',
  help: '"Not applicable" if backups are not encrypted.',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
const COPY_FREQ = c([['daily', 'At least daily'], ['weekly', 'At least weekly'], ['monthly', 'At least monthly'], ['quarterly', 'At least quarterly'], ['never', 'Not done']])
export const axis_rsw_offsite_freq: Question = {
  id: 'axis_rsw_offsite_freq', section: 'backups', type: 'choice',
  label: 'How often are backups copied to off-site storage?', choices: COPY_FREQ,
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const axis_rsw_offline_freq: Question = {
  id: 'axis_rsw_offline_freq', section: 'backups', type: 'choice',
  label: 'How often are backups copied to offline storage (disconnected from the network)?', choices: COPY_FREQ,
  showIf: { q: 'backups_exist', eq: 'yes' },
}

const AXIS_RSW_EXTRAS: Question[] = [
  axis_rsw_edr_pct_endpoints, axis_rsw_edr_pct_servers, axis_rsw_mfa_scope, axis_rsw_pam_mfa, axis_rsw_mfa_methods,
  axis_rsw_sms_personal_device, axis_rsw_mfa_methods_other, axis_rsw_domain_admin_count, axis_rsw_admin_directory,
  axis_rsw_admin_directory_other, axis_rsw_rdp_controls, axis_rsw_rdp_other, axis_rsw_vuln_process,
  axis_rsw_critical_patch_target, axis_rsw_normal_patch_target, axis_rsw_soc_managed, axis_rsw_soc_notes, axis_rsw_eol_plan,
  axis_rsw_segmented, axis_rsw_segment_basis, axis_rsw_segment_notes, axis_rsw_training_topics, axis_rsw_training_other,
  axis_rsw_sim_style, axis_rsw_click_rate, axis_rsw_report_rate, axis_rsw_report_button, axis_rsw_repeat_clickers,
  axis_rsw_backup_media, axis_rsw_backup_more_locations, axis_rsw_backup_overview, axis_rsw_backup_pam,
  axis_rsw_backup_controls_other, axis_rsw_backup_keys_offline, axis_rsw_offsite_freq, axis_rsw_offline_freq,
]

const G = 'Governance & controls'
const T = 'Training & awareness'
const B = 'Backups'
const R = 'Recovery time & impact'

export const axis_rsw_1012729: FormMap = {
  id: 'axis_rsw_1012729',
  carrier: 'AXIS',
  title: 'AXIS Cyber Ransomware Supplemental Application',
  formNumber: 'AXIS 1012729',
  edition: '0122 (printed 01/22)',
  kind: 'supplemental_ransomware',
  sourceUrl: 'https://www.axiscapital.com/docs/default-source/default-document-library/axis-1012729-0122.pdf',
  recognize: {
    sha256: ['86169db4c02d40e90585a524ae2647ff265a203eb1d2f689850ec4ed2a20beb4'],
    fieldSignature: ['Does the Applicant employ any intrusion detection', 'Microsoft 365 Advanced Threat Protection ATPDefend',
      'Please identify the number of domain and service a', 'Is Remote Desktop Protocol RDP enabled-0',
      'Does the Applicant have a Security Operations Cent-0', 'If yes what  of the Applicants servers is EDR depl'],
  },
  fillable: false,
  notFillableReason: 'The publisher locked this PDF against changes, so we make an answer sheet instead. Use it to type your answers into the PDF in Adobe Acrobat Reader, or hand it to your broker.',
  totalFields: 147,
  coverageNote: 'Answer sheet only. The signature, date and the producers’ page are left for you and your broker.',
  fills: [],
  sheet: [
    s('Applicant', 'applicant_name'),
    s('Applicant', 'address_street', 'mailing address'), s('Applicant', 'address_city'), s('Applicant', 'address_state'), s('Applicant', 'address_zip'),
    // Governance & controls
    s(G, 'ids_ips', 'intrusion detection and prevention'),
    s(G, 'edr_used'), s(G, 'axis_rsw_edr_pct_endpoints'), s(G, 'axis_rsw_edr_pct_servers'),
    s(G, 'edr_vendor', 'EDR company and product names'), s(G, 'edr_other'),
    s(G, 'hfd_o365_addons', 'uses Microsoft 365; ATP/Defender; MFA for all 365 users'),
    s(G, 'mfa_remote_access', 'MFA: remote access'),
    s(G, 'corvus_mfa_critical_apps', 'MFA: critical information'),
    sHas(G, 'axis_rsw_mfa_scope', 'personal_devices', 'MFA: personal devices'),
    sHas(G, 'axis_rsw_mfa_scope', 'vendor_access', 'MFA: third-party / vendor access'),
    sHas(G, 'axis_rsw_mfa_scope', 'noncritical', 'MFA: non-critical information and applications'),
    s(G, 'atbay_pam', 'uses a privileged access management (PAM) tool'), s(G, 'axis_rsw_pam_mfa'),
    s(G, 'corvus_priv_controls', 'if no PAM tool: describe how admin accounts are secured'),
    s(G, 'axis_rsw_mfa_methods', 'second factor: SMS, biometric, authenticator app, second email, certificate, security key'),
    s(G, 'axis_rsw_sms_personal_device', 'if SMS: non-corporate device'),
    s(G, 'axis_rsw_mfa_methods_other'),
    s(G, 'axis_rsw_domain_admin_count'),
    s(G, 'axis_rsw_admin_directory'), s(G, 'axis_rsw_admin_directory_other'),
    sHas(G, 'tmhcc_email_auth', 'spf', 'SPF'), sHas(G, 'tmhcc_email_auth', 'dkim', 'DKIM'), sHas(G, 'tmhcc_email_auth', 'dmarc', 'DMARC'),
    s(G, 'tmhcc_admin_monitoring', 'all administrator access watched for unusual behaviour'),
    s(G, 'hfd_rdp_protection', 'is RDP enabled? "turned off" = No'),
    s(G, 'axis_rdp_reach', 'RDP reachable internally / externally'),
    s(G, 'axis_rsw_rdp_controls'), s(G, 'axis_rsw_rdp_other'),
    s(G, 'axis_rsw_vuln_process'),
    s(G, 'axis_rsw_critical_patch_target'), s(G, 'axis_rsw_normal_patch_target'),
    s(G, 'tmhcc_soc'), s(G, 'tmhcc_soc_247'), s(G, 'axis_rsw_soc_managed'), s(G, 'axis_rsw_soc_notes'),
    s(G, 'eol_software'), s(G, 'axis_rsw_eol_plan'),
    s(G, 'axis_rsw_segmented'), s(G, 'axis_rsw_segment_basis'), s(G, 'axis_rsw_segment_notes'),
    // Training & awareness
    s(T, 'axis_rsw_training_topics', 'mandatory, at least yearly, for staff and contractors'), s(T, 'axis_rsw_training_other'),
    s(T, 'tmhcc_all_staff_phishing_sim', 'phishing simulations for all employees'),
    s(T, 'phishing_training_frequency', 'printed choices: monthly, quarterly, twice a year, yearly'),
    s(T, 'axis_rsw_sim_style'),
    s(T, 'axis_rsw_click_rate'), s(T, 'axis_rsw_report_rate'),
    s(T, 'axis_rsw_report_button'),
    s(T, 'corvus_seg_used', 'sandbox for checking suspicious emails and attachments'),
    s(T, 'axis_rsw_repeat_clickers'),
    // Backups
    s(B, 'backups_exist'),
    s(B, 'backup_frequency', 'printed choices also include quarterly, twice a year and yearly'),
    s(B, 'axis_rsw_backup_media'),
    s(B, 'axis_backup_locations', 'on premises, offline, off-site'), s(B, 'axis_rsw_backup_more_locations', 'MSSP, secondary data centre'),
    s(B, 'axis_rsw_backup_overview'),
    sHas(B, 'corvus_backup_controls', 'mfa_console', 'backups protected by MFA'),
    s(B, 'backup_encrypted'),
    sHas(B, 'corvus_backup_controls', 'segmented', 'backups segmented'),
    s(B, 'tmhcc_backup_malware_check', 'virus / malware scanning'),
    s(B, 'backup_immutable'),
    s(B, 'axis_rsw_backup_pam'),
    s(B, 'axis_rsw_backup_controls_other'),
    sHas(B, 'corvus_backup_controls', 'unique_credentials', 'unique backup logins kept apart from other credentials'),
    s(B, 'axis_rsw_backup_keys_offline'),
    s(B, 'axis_rsw_offsite_freq'), s(B, 'axis_rsw_offline_freq'),
    s(B, 'corvus_dr_test_frequency', 'full recovery from backup tested; printed choices: monthly, quarterly, yearly'),
    // Recovery time & impact
    s(R, 'hfd_restore_hours', 'recovery time objective; printed bands: under 8, 8-12, 12-24, 24-48, over 48 hours'),
    s(R, 'bcp_drp_tested', 'recovery times checked in the past 12 months'),
    s(R, 'hfd_impact_time', 'time until the business is materially interrupted; printed bands: under 1, 1-8, 8-12, 12-24, 24-48 hours'),
    s('Additional comments', 'tmhcc_security_comments'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
  extraQuestions: AXIS_RSW_EXTRAS,
}
