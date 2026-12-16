// Corvus (Travelers) - Ransomware Supplemental Application
// Form (none shown), edition 07/31/22 per filename (PDF copy via Alliant). Field listing: research/pdf-fields/corvus-ransomware-supplemental-073122.json
//
// Fills 100 of 147 fields. Left blank on purpose:
// - the signature date ('Date');
// - every "Other ..." checkbox and its text line (1c5, 1d8, 3a6, 3b's "Other frequency" text except
//   for "less than monthly", 3c5, 3d9, 3f's "Other", 4a7, 5c07/5c13/5c21 and '5c 22', 5d8, 6a7, 6b6, 6c6):
//   we do not ask for free-text "other" answers;
// - the per-line vendor names beside ticked boxes (3c, 5a VPN / remote software, 5d, 6a), except
//   the MSP, MSSP and MDR lines in 1d;
// - 5a "Citrix": our choice is "Citrix or another virtual desktop", which is broader than Citrix.
// (The signature box is a signature field and is not counted.)
//
// State names: each checkbox has its own export value (read from the JSON, e.g. '1c1' is '2');
// "No ..." boxes are usually '1'. Yes/No radios '2a', '3e', '5b': '0' = Yes, '1' = No.
// '2d' (phishing): '0' Ad-hoc, '1' Quarterly, '2' Semi-annually, '3' Annually, '4' Never (no Monthly box).
// '3b' (backup): '0' Continuously, '1' Daily, '2' Weekly, '3' Monthly, '4' Never, '5' Other.
// '3f' (testing): '0' Monthly, '1' Quarterly, '2' Bi-annually, '3' Annually, '4' Untested, '5' Other.
//
// "No protection / No controls / No network security / No security controls / No encryption" boxes are
// computed: ticked only when the visitor picked "none" AND the related master answers are not yes.
import type { AnswerValue, FormMap, Question } from '../types'
import { check, s, sHas, text, yn } from './helpers'
import {
  corvus_backup_controls, corvus_data_access_controls, corvus_email_security_vendor, corvus_file_level_encryption,
  corvus_mdr_name, corvus_priv_controls,
} from './corvus_shared'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const YN = { yes: '0', no: '1' }
type Get = (id: string) => AnswerValue | undefined
const has = (v: AnswerValue | undefined, x: string) => Array.isArray(v) ? v.includes(x) : v === x

const corvus_cloud_platforms: Question = {
  id: 'corvus_cloud_platforms', section: 'devices', type: 'multi',
  label: 'Which cloud hosting platforms do you run servers or applications on?',
  help: 'This means renting servers or hosting your own applications with a cloud provider. Ready-made online services you only log in to (such as Microsoft 365 email or an online accounting app) do not count here.',
  choices: c([['azure', 'Microsoft Azure'], ['aws', 'Amazon Web Services (AWS)'], ['gcp', 'Google Cloud Platform'], ['none', 'None']]),
}

const corvus_it_management: Question = {
  id: 'corvus_it_management', section: 'vendors', type: 'multi',
  label: 'Who looks after your IT and security? (other than a general managed IT provider, which is asked separately)',
  help: 'Pick every one that applies. An MSSP (managed security service provider) is an outside firm that runs security tools or monitoring for you. MDR (managed detection and response) is an outside team that watches computers for attacks around the clock and responds.',
  choices: c([
    ['internal_it', 'Our own IT staff'], ['internal_security', 'Our own security staff'],
    ['mssp', 'A managed security service provider (MSSP)'], ['mdr', 'A managed detection and response (MDR) service'],
    ['no_it_team', 'No dedicated IT team'], ['no_security_team', 'No dedicated security team'],
  ]),
}

const corvus_mssp_name: Question = {
  id: 'corvus_mssp_name', section: 'vendors', type: 'text',
  label: 'Name of your managed security service provider (MSSP)', showIf: { q: 'corvus_it_management', has: 'mssp' },
}

const corvus_email_features: Question = {
  id: 'corvus_email_features', section: 'devices', type: 'multi',
  label: 'Which features are switched on in your email security?',
  help: 'Pick every one that applies. Impersonation protection flags emails pretending to be your own staff or executives. Sandboxing opens attachments or links in an isolated test area first to see whether they are harmful. Macros are small programs inside Office documents.',
  choices: c([
    ['spam_phishing', 'Spam and phishing filtering'], ['impersonation', 'Protection against impersonation of staff'],
    ['attachment_sandbox', 'Attachment sandboxing'], ['url_sandbox', 'Link (URL) sandboxing'],
    ['block_executables', 'Blocking program-type attachments (such as .exe, .bat, .vbs)'],
    ['block_macros', 'Blocking Office documents that contain macros'], ['none', 'None of these'],
  ]),
}

const corvus_backup_scope: Question = {
  id: 'corvus_backup_scope', section: 'backups', type: 'multi',
  label: 'What is included in your backups?',
  help: 'Pick every one that applies. SaaS applications are online services you log in to, such as Microsoft 365 or an online accounting system.',
  choices: c([
    ['critical', 'Business-critical systems'], ['all_servers', 'All servers'], ['all_workstations', 'All staff computers'],
    ['saas', 'Online (SaaS) applications'], ['none', 'Nothing is backed up'],
  ]),
}

const corvus_backup_solutions: Question = {
  id: 'corvus_backup_solutions', section: 'backups', type: 'multi',
  label: 'What kinds of backup solution do you use?',
  help: 'Pick every one that applies. On-site backup software runs on your own equipment (for example Veeam). Off-site backup sends copies elsewhere, such as tape or cloud storage. Backup as a service is a provider that runs the whole backup for you.',
  choices: c([
    ['onsite_software', 'Backup software on our own premises'], ['offsite', 'Off-site copies (tape, cloud storage)'],
    ['baas', 'Backup as a service from a provider'], ['none', 'None'],
  ]),
}

const corvus_dr_test_frequency: Question = {
  id: 'corvus_dr_test_frequency', section: 'backups', type: 'choice',
  label: 'How often do you test that backups restore and that your disaster recovery plan works?',
  choices: c([['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['twice_yearly', 'Twice a year'], ['annually', 'Once a year'], ['untested', 'Not tested']]),
}

const corvus_endpoint_products: Question = {
  id: 'corvus_endpoint_products', section: 'devices', type: 'multi',
  label: 'Which of these endpoint security products do you use?',
  help: 'Pick every one that applies, by its exact product name. Standard antivirus blocks known malicious files. Next-generation antivirus (NGAV) also looks for suspicious behaviour. EDR (endpoint detection and response) watches each computer continuously and can contain an attack. If a group has none of yours, pick its "none" option; other products can be written on the form by hand.',
  choices: c([
    ['mcafee_mvision', 'Standard antivirus: McAfee MVISION Endpoint Security'],
    ['symantec_endpoint_security', 'Standard antivirus: Symantec Endpoint Security'],
    ['webroot', 'Standard antivirus: Webroot Endpoint Protection'],
    ['malwarebytes', 'Standard antivirus: Malwarebytes'],
    ['defender_builtin', 'Standard antivirus: Microsoft Defender (built into Windows)'],
    ['no_standard_av', 'No standard antivirus'],
    ['cylance', 'Next-gen antivirus: Cylance'],
    ['crowdstrike_protect', 'Next-gen antivirus: CrowdStrike Falcon (prevention)'],
    ['sentinelone_core', 'Next-gen antivirus: SentinelOne Singularity Core'],
    ['sophos_intercept_x', 'Next-gen antivirus: Sophos Intercept X Advanced'],
    ['no_ngav', 'No next-gen antivirus'],
    ['crowdstrike_insight', 'EDR: CrowdStrike Falcon Insight'],
    ['sentinelone_complete', 'EDR: SentinelOne Singularity Complete'],
    ['sophos_intercept_x_xdr', 'EDR: Sophos Intercept X Advanced with XDR'],
    ['fireeye', 'EDR: FireEye Endpoint Security'],
    ['defender_for_endpoint', 'EDR: Microsoft Defender for Endpoint'],
    ['carbon_black', 'EDR: VMware Carbon Black Endpoint'],
    ['no_edr', 'No EDR'],
  ]),
}

const corvus_network_security: Question = {
  id: 'corvus_network_security', section: 'devices', type: 'multi',
  label: 'Which kinds of network security do you have? (intrusion detection is asked separately)',
  help: 'Pick every one that applies. A next-generation firewall also inspects the applications and content in traffic. A secure web gateway or web filter blocks risky websites. Protective DNS blocks connections to known bad domain names. CASB / SASE are cloud services that control and secure access to cloud apps.',
  choices: c([
    ['traditional_firewall', 'Traditional firewall'], ['next_gen_firewall', 'Next-generation firewall'],
    ['web_filtering', 'Secure web gateway, web proxy or web filtering'], ['protective_dns', 'Protective DNS'],
    ['casb_sase', 'CASB or SASE'], ['none', 'None of these'],
  ]),
}

const corvus_sensitive_data_locations: Question = {
  id: 'corvus_sensitive_data_locations', section: 'data', type: 'multi',
  label: 'Where is sensitive data kept, or likely to end up?',
  help: 'Pick every one that applies, including places staff download sensitive data to.',
  choices: c([
    ['mobile', 'Phones and tablets'], ['workstations', 'Staff computers'], ['onprem_servers', 'Servers on our premises'],
    ['cloud_platform', 'A cloud platform (AWS, Azure, Google Cloud)'], ['saas', 'Online services (HR, payroll and similar)'],
    ['none', 'We hold no sensitive data'],
  ]),
}

/** Tick a "No ..." box only when the multi says none and none of the related yes/no answers is yes. */
const noneBox = (f: string, multi: string, alsoNotYes: string[]) => ({
  kind: 'compute' as const, f, qs: [multi, ...alsoNotYes], out: 'state' as const,
  fn: (get: Get) => {
    const m = get(multi)
    if (m == null || (Array.isArray(m) && m.length === 0)) return null
    return has(m, 'none') && alsoNotYes.every(q => get(q) !== 'yes') ? '1' : 'Off'
  },
})

export const corvus_rsa_0722: FormMap = {
  id: 'corvus_rsa_0722',
  carrier: "Corvus (Travelers)",
  title: "Ransomware Supplemental Application",
  formNumber: "(none shown)",
  edition: "07/31/22 per filename (PDF copy via Alliant)",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://alliant.com/media/3anac2cr/corvus-ransomware-supplemental-application_-073122.pdf",
  recognize: {
    sha256: ['c91b85e346c7111951d11a92dff86dfeb3c7b6cd4d4713604e78c190f9568035'],
    fieldSignature: ["1a", "1d8", "3b", "3d10", "5a5", "5c011", "5d 4", "6a6"],
  },
  fillable: true,
  totalFields: 147,
  coverageNote: 'Signature and date are left for you, as are the "Other" boxes and the vendor-name lines beside each ticked item (except your IT, security and MDR providers). Tick Citrix in 5a yourself if it applies.',
  fills: [
    // 1
    text('1a', 'applicant_name'),
    text('1b', 'employee_count', 'number'),
    check('1c1', 'corvus_cloud_platforms', 'azure', '2'),
    check('1c2', 'corvus_cloud_platforms', 'aws', '3'),
    check('1c3', 'corvus_cloud_platforms', 'gcp', '4'),
    check('1c4', 'corvus_cloud_platforms', 'none', '1'),
    check('1d3', 'corvus_it_management', 'internal_it', '2'),
    check('1d4', 'corvus_it_management', 'internal_security', '3'),
    check('1d5', 'msp_used', 'yes', '4'),
    text('1d 5', 'msp_names'),
    check('1d6', 'corvus_it_management', 'mssp', '5'),
    { kind: 'text', f: '1d 6', q: 'corvus_mssp_name', when: { q: 'corvus_it_management', has: 'mssp' } },
    check('1d7', 'corvus_it_management', 'mdr', '6'),
    { kind: 'text', f: '1d 7', q: 'corvus_mdr_name', when: { q: 'corvus_it_management', has: 'mdr' } },
    check('1d2', 'corvus_it_management', 'no_it_team', '1'),
    check('1d9', 'corvus_it_management', 'no_security_team', '1'),
    // 2
    yn('2a', 'mfa_email', YN),                  // no N/A box: N/A clears it
    text('2b', 'corvus_email_security_vendor'),
    check('2c1', 'corvus_email_features', 'spam_phishing', '1'),
    check('2c2', 'corvus_email_features', 'impersonation', '2'),
    check('2c3', 'corvus_email_features', 'attachment_sandbox', '3'),
    check('2c4', 'corvus_email_features', 'url_sandbox', '4'),
    check('2c5', 'corvus_email_features', 'block_executables', '5'),
    check('2c6', 'corvus_email_features', 'block_macros', '6'),
    { kind: 'state', f: '2d', q: 'phishing_training_frequency',
      map: { ad_hoc: '0', quarterly: '1', semiannually: '2', annually: '3', never: '4' } },  // 'monthly' has no box: clears
    // 3
    check('3a1', 'corvus_backup_scope', 'critical', '2'),
    check('3a2', 'corvus_backup_scope', 'all_servers', '3'),
    check('3a3', 'corvus_backup_scope', 'all_workstations', '4'),
    check('3a4', 'corvus_backup_scope', 'saas', '5'),
    check('3a5', 'corvus_backup_scope', 'none', '1'),
    {
      kind: 'compute', f: '3b', qs: ['backups_exist', 'backup_frequency'], out: 'state',
      fn: get => {
        if (get('backups_exist') === 'no') return '4'
        const m: Record<string, string> = { continuous: '0', daily: '1', weekly: '2', monthly: '3', less: '5' }
        const f = get('backup_frequency')
        return typeof f === 'string' && m[f] ? m[f] : null
      },
    },
    {
      kind: 'compute', f: '3b 6', qs: ['backups_exist', 'backup_frequency'], out: 'text',
      fn: get => get('backups_exist') !== 'no' && get('backup_frequency') === 'less' ? 'Less often than monthly' : null,
    },
    check('3c2', 'corvus_backup_solutions', 'onsite_software', '2'),
    check('3c3', 'corvus_backup_solutions', 'offsite', '3'),
    check('3c4', 'corvus_backup_solutions', 'baas', '4'),
    check('3c6', 'corvus_backup_solutions', 'none', '1'),
    check('3d2', 'corvus_backup_controls', 'mfa_console', '2'),
    check('3d3', 'corvus_backup_controls', 'mfa_files', '3'),
    check('3d4', 'corvus_backup_controls', 'not_domain_joined', '4'),
    check('3d5', 'corvus_backup_controls', 'unique_credentials', '5'),
    check('3d6', 'corvus_backup_controls', 'segmented', '6'),
    check('3d7', 'backup_immutable', 'yes', '7'),
    check('3d8', 'backup_separated', 'yes', '8'),   // offline or air-gapped copy
    noneBox('3d10', 'corvus_backup_controls', ['backup_immutable', 'backup_separated']),
    yn('3e', 'bcp_drp_plan', YN),
    { kind: 'state', f: '3f', q: 'corvus_dr_test_frequency',
      map: { monthly: '0', quarterly: '1', twice_yearly: '2', annually: '3', untested: '4' } },
    // 4
    check('4a2', 'corvus_priv_controls', 'separate_admin_accounts', '2'),
    check('4a3', 'corvus_priv_controls', 'no_user_admin_rights', '3'),
    check('4a4', 'corvus_priv_controls', 'unique_local_admin', '4'),
    check('4a5', 'corvus_priv_controls', 'password_vault', '5'),
    check('4a6', 'mfa_privileged', 'yes', '6'),
    noneBox('4a8', 'corvus_priv_controls', ['mfa_privileged']),
    // 5
    check('5a2', 'remote_access_methods', 'rdp', '2'),
    check('5a4', 'remote_access_methods', 'vpn', '4'),
    check('5a5', 'remote_access_methods', 'rmm', '5'),
    check('5a7', 'remote_access_methods', 'none', '1'),
    check('5a6', 'remote_access_methods', { in: ['ztna', 'other'] }, '6'),
    yn('5b', 'mfa_remote_access', YN),          // no N/A box: N/A clears it
    check('5c02', 'corvus_endpoint_products', 'mcafee_mvision', '02'),
    check('5c03', 'corvus_endpoint_products', 'symantec_endpoint_security', '03'),
    check('5c04', 'corvus_endpoint_products', 'webroot', '04'),
    check('5c05', 'corvus_endpoint_products', 'malwarebytes', '05'),
    check('5c06', 'corvus_endpoint_products', 'defender_builtin', '06'),
    check('5c010', 'corvus_endpoint_products', 'no_standard_av', '01'),
    check('5c09', 'corvus_endpoint_products', 'cylance', '09'),
    check('5c10', 'corvus_endpoint_products', 'crowdstrike_protect', '10'),
    check('5c11', 'corvus_endpoint_products', 'sentinelone_core', '11'),
    check('5c12', 'corvus_endpoint_products', 'sophos_intercept_x', '12'),
    check('5c011', 'corvus_endpoint_products', 'no_ngav', '08'),
    check('5c15', 'corvus_endpoint_products', 'crowdstrike_insight', '15'),
    check('5c16', 'corvus_endpoint_products', 'sentinelone_complete', '16'),
    check('5c17', 'corvus_endpoint_products', 'sophos_intercept_x_xdr', '17'),
    check('5c18', 'corvus_endpoint_products', 'fireeye', '18'),
    check('5c19', 'corvus_endpoint_products', 'defender_for_endpoint', '19'),
    check('5c20', 'corvus_endpoint_products', 'carbon_black', '20'),
    check('5c22', 'corvus_endpoint_products', 'no_edr', '14'),
    check('5d2', 'corvus_network_security', 'traditional_firewall', '2'),
    check('5d3', 'corvus_network_security', 'next_gen_firewall', '3'),
    check('5d4', 'ids_ips', 'yes', '4'),
    check('5d5', 'corvus_network_security', 'web_filtering', '5'),
    check('5d6', 'corvus_network_security', 'protective_dns', '6'),
    check('5d7', 'corvus_network_security', 'casb_sase', '7'),
    noneBox('5d9', 'corvus_network_security', ['ids_ips']),
    // 6
    check('6a2', 'corvus_sensitive_data_locations', 'mobile', '2'),
    check('6a3', 'corvus_sensitive_data_locations', 'workstations', '3'),
    check('6a4', 'corvus_sensitive_data_locations', 'onprem_servers', '4'),
    check('6a5', 'corvus_sensitive_data_locations', 'cloud_platform', '5'),
    check('6a6', 'corvus_sensitive_data_locations', 'saas', '6'),
    check('6a8', 'corvus_sensitive_data_locations', 'none', '1'),
    check('6b2', 'corvus_data_access_controls', 'least_privilege', '2'),
    check('6b3', 'corvus_data_access_controls', 'segmentation', '3'),
    check('6b4', 'corvus_data_access_controls', 'mfa_sensitive', '4'),
    check('6b5', 'logging_monitoring', 'yes', '5'),
    noneBox('6b7', 'corvus_data_access_controls', ['logging_monitoring']),
    check('6c2', 'encryption_endpoints', 'yes', '2'),       // full-disk encryption
    check('6c3', 'encryption_mobile', 'yes', '3'),
    check('6c4', 'corvus_file_level_encryption', 'yes', '4'),
    check('6c5', 'encryption_in_transit', 'yes', '5'),
    {
      // "No encryption": only when all four encryption answers are no (or N/A for phones / transit).
      kind: 'compute', f: '6c7', qs: ['encryption_endpoints', 'encryption_mobile', 'corvus_file_level_encryption', 'encryption_in_transit'], out: 'state',
      fn: get => {
        const vals = ['encryption_endpoints', 'encryption_mobile', 'corvus_file_level_encryption', 'encryption_in_transit'].map(q => get(q))
        if (vals.some(v => v === 'yes')) return 'Off'
        if (vals.every(v => v === 'no' || v === 'na')) return '1'
        return null
      },
    },
    text('Print Name', 'signer_name'),
  ],
  sheet: [
    s('1a', 'applicant_name'), s('1b', 'employee_count'),
    s('1c', 'corvus_cloud_platforms'),
    s('1d', 'corvus_it_management'), s('1d', 'msp_used', 'MSP box'), s('1d', 'msp_names'), s('1d', 'corvus_mssp_name'), s('1d', 'corvus_mdr_name'),
    s('2a', 'mfa_email'), s('2b', 'corvus_email_security_vendor'), s('2c', 'corvus_email_features'),
    s('2d', 'phishing_training_frequency'),
    s('3a', 'corvus_backup_scope'),
    s('3b', 'backups_exist'), s('3b', 'backup_frequency'),
    s('3c', 'corvus_backup_solutions', 'list the vendor beside each ticked line'),
    s('3d', 'corvus_backup_controls'), s('3d', 'backup_immutable', 'immutable backups'), s('3d', 'backup_separated', 'offline or air-gapped copy'),
    s('3e', 'bcp_drp_plan'),
    s('3f', 'corvus_dr_test_frequency'),
    s('4a', 'corvus_priv_controls'), s('4a', 'mfa_privileged', 'MFA for internal admin use'),
    s('5a', 'remote_access_methods', 'list the vendor beside each ticked line'),
    sHas('5a', 'remote_access_methods', 'citrix', 'Citrix box: tick only for Citrix itself'),
    s('5b', 'mfa_remote_access'),
    s('5c', 'corvus_endpoint_products'),
    s('5d', 'corvus_network_security', 'list the vendor beside each ticked line'), s('5d', 'ids_ips', 'IDS/IPS box'),
    s('6a', 'corvus_sensitive_data_locations', 'list the vendor beside each ticked line'),
    s('6b', 'corvus_data_access_controls'), s('6b', 'logging_monitoring', 'logging and monitoring box'),
    s('6c', 'encryption_endpoints', 'full disk encryption'), s('6c', 'encryption_mobile', 'mobile devices'),
    s('6c', 'corvus_file_level_encryption', 'file level'), s('6c', 'encryption_in_transit', 'data in transit'),
    s('Signature', 'signer_name'),
  ],
  extraQuestions: [
    corvus_cloud_platforms, corvus_it_management, corvus_mssp_name, corvus_mdr_name, corvus_email_security_vendor,
    corvus_email_features, corvus_backup_scope, corvus_backup_solutions, corvus_backup_controls, corvus_dr_test_frequency,
    corvus_priv_controls, corvus_endpoint_products, corvus_network_security, corvus_sensitive_data_locations,
    corvus_data_access_controls, corvus_file_level_encryption,
  ],
}
