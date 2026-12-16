// At-Bay - Cyber Ransomware Supplemental Application (for >$100M revenue accounts)
// Form AB-CYB-RSA, edition 06/2026. Field listing: research/pdf-fields/at-bay-AB-CYB-RSA-0626-ransomware-supplemental.json
//
// Fills 118 of 129 fields. Left blank on purpose:
//   - the signature, signature date and signer e-mail (we do not ask for the signer's own e-mail);
//   - the free-text "additional details" boxes after Q7, Q10 and Q16, and the "please provide
//     details" lines under the RDP, RMM, SASE/ZTNA and other-remote-access options of Q17: we have
//     no answer that fits them;
//   - Q14's "XDR Agent" box. The PDF prints "Palo Alto Cortex" and "XDR Agent" on two lines with a
//     box each (and "Trellix (formerly FireEye) Webroot" on one line with a single box). We tick only
//     the "Palo Alto Cortex" box for Palo Alto, and the Trellix line for Trellix; Webroot goes to
//     "Other" with its name in the details line, because that shared line is ambiguous.
//
// Every checkbox is its own field with on-state "Yes". Box order was pinned from the widget rects
// (PDF page 1 is a cover, so printed page "1 of 8" is PDF page 2). Two-column lists: Q14 left
// column is boxes 56-68 (BitDefender..McAfee), right column 69-78 (Microsoft Defender standard..Other).
//
// One-directional / derived mappings:
//   - Q2 "MSP/MSSP" box comes from our msp_used ("yes" ticks it; "no"/"don't know" clear it).
//   - Q10 boxes come from our yes/no MFA questions: remote access (also ticks "contractors and
//     vendors > accessing remotely", since our question covers contractors and vendors), email and
//     admin accounts. "Not applicable" clears the box. The two scopes we do not ask about are an extra.
//   - Q14 endpoint products: only edr_vendor choices that match a printed box exactly; everything
//     else (Huntress, Webroot, WithSecure, Cisco, Other) ticks "Other" and is named in the details line.
//     Our list is EDR products; plain antivirus-only users leave Q14 for the answer sheet.
//   - Q16 "No end-of-life hardware/software" is ticked when our eol_software is "no".
//
// Research transcription (forms.json, our abbreviated wording):
//       01  applicant_name                     text           Name
//       01  website_domains                    text           Websites/domains
//       01  revenue_last_fy                    currency       Prior FY revenue
//       02  it_management                      multi_choice   Who manages IT (internal, MSP/MSSP, none, other)
//       03  security_management                multi_choice   Who manages IT security; 24/7 monitoring; MDR vendor
//       04  outsourced_security_functions      multi_choice   Functions outsourced: endpoint, monitoring, IR, vuln mgmt, IAM, email security
//       05  it_architecture                    choice         IT architecture on-prem / hybrid / cloud native
//       06  patch_management_maturity          choice         Patch management: none / ad hoc / manual scheduled / automated
//       07  patch_critical_timeframe           choice         Time to install critical/high patches
//       08  siem                               choice         SIEM and % of critical assets ingested
//       09  sso_idp                            choice         Identity provider/SSO
//       10  mfa_scope                          multi_choice   Where MFA deployed: remote, email, critical assets, privileged, contractors, sen
//       11  workstation_admin_rights           choice         Control of local admin on workstations
//       12  pam                                choice         Privileged Access Management usage
//       13  network_security_tech              multi_choice   Firewall, IDS/IPS, web gateway, other + vendors
//       14  endpoint_vendor                    multi_choice   Endpoint security products (~20 vendors)
//       15  edr_coverage                       choice         Deployment extent of endpoint security
//       16  eol_software                       multi_choice   End-of-life hardware/software status
//       17  remote_access_methods              multi_choice   Remote access: RDP, VPN (+hosting), RMM, SASE/ZTNA, other
//       18  ot_usage                           choice         Operational technology usage / segmentation
//       19  ot_remote_access                   choice         Internet remote access to OT and MFA
//      sig  security_contact                   text           Security contact
import type { Choice, FormMap, Question } from '../types'
import { check, join, s, sHas, text } from './helpers'
import { atbay_vpn_hosting, atbay_vpn_other, atbay_vpn_vendors, edrOther, vpnDetails } from './atbay_shared'

const c = (pairs: Array<[string, string]>): Choice[] => pairs.map(([v, label]) => ({ v, label }))

// ------------------------------------------------------------------ extras (this form only)
const atbay_it_managed_by: Question = {
  id: 'atbay_it_managed_by', section: 'vendors', type: 'multi',
  label: 'Apart from any outside IT provider, who looks after the business’s IT?',
  help: 'Whether an outside managed provider (MSP) is used is asked separately.',
  choices: c([['internal_it', 'Our own IT staff'], ['no_dedicated_team', 'Nobody is dedicated to IT'], ['other', 'Someone else']]),
}
const atbay_it_managed_other: Question = {
  id: 'atbay_it_managed_other', section: 'vendors', type: 'text',
  label: 'Who else looks after IT?', showIf: { q: 'atbay_it_managed_by', has: 'other' },
}
const atbay_security_managed_by: Question = {
  id: 'atbay_security_managed_by', section: 'vendors', type: 'multi',
  label: 'Who looks after IT security (patching, settings, watching for attacks)?',
  help: 'MDR (managed detection and response) is a service where an outside team watches your systems for attacks and responds.',
  choices: c([
    ['internal_team', 'Our own IT or security team'],
    ['monitoring_247', 'Our team monitors security around the clock, including weekends and holidays'],
    ['monitoring_business_hours', 'Our team monitors security during business hours only'],
    ['outsourced_mdr', 'An outside provider that offers security services such as MDR'],
    ['no_team', 'No dedicated IT or security team'],
  ]),
}
const atbay_mdr_vendor: Question = {
  id: 'atbay_mdr_vendor', section: 'vendors', type: 'text',
  label: 'Name of the outside security (MSP / MDR) provider', showIf: { q: 'atbay_security_managed_by', has: 'outsourced_mdr' },
}
const atbay_outsourced_functions: Question = {
  id: 'atbay_outsourced_functions', section: 'vendors', type: 'multi',
  label: 'If some security work is outsourced, which parts does the outside provider handle?',
  choices: c([
    ['endpoint', 'Endpoint protection (such as EDR)'], ['monitoring', 'Watching endpoints or the network for attacks'],
    ['incident_response', 'Incident response'], ['vuln_mgmt', 'Vulnerability management (patching and settings)'],
    ['iam', 'Identity and access (user accounts, privileges, MFA)'], ['email_security', 'Email security (for example checking reported phishing)'],
    ['other', 'Something else'],
  ]),
}
const atbay_outsourced_other: Question = {
  id: 'atbay_outsourced_other', section: 'vendors', type: 'text',
  label: 'What else does the provider handle?', showIf: { q: 'atbay_outsourced_functions', has: 'other' },
}
const atbay_it_architecture: Question = {
  id: 'atbay_it_architecture', section: 'devices', type: 'choice',
  label: 'Where do your systems run?',
  help: 'On-premises means servers and equipment you own in your office or data centre. Staff computers do not count.',
  choices: c([['on_prem', 'Only on-premises'], ['hybrid', 'A mix of on-premises and cloud'], ['cloud_native', 'Cloud, with little or no on-premises equipment']]),
}
const atbay_patch_approach: Question = {
  id: 'atbay_patch_approach', section: 'devices', type: 'choice',
  label: 'Which best describes how software updates (patches) are handled?',
  choices: c([
    ['none', 'No formal patching programme'], ['ad_hoc', 'Updates are applied when IT staff have time'],
    ['manual_schedule', 'IT staff install updates by hand on a set schedule'], ['automated', 'Updates install automatically as they come out'],
  ]),
}
const atbay_siem: Question = {
  id: 'atbay_siem', section: 'devices', type: 'choice',
  label: 'Do you use a SIEM, and how much of your critical systems feed into it?',
  help: 'A SIEM (security information and event management) system collects logs from your systems in one place and flags suspicious activity.',
  choices: c([['no', 'No SIEM'], ['yes_90_100', 'Yes, 90–100% of critical systems'], ['yes_75_90', 'Yes, 75–90%'], ['yes_under_75', 'Yes, under 75%']]),
}
const atbay_sso: Question = {
  id: 'atbay_sso', section: 'access', type: 'choice',
  label: 'Do you use an identity provider or single sign-on (SSO)?',
  help: 'SSO lets staff sign in once, through one identity service (for example Microsoft Entra ID, Okta or Google), to reach many apps.',
  choices: c([['yes', 'Yes'], ['no', 'No'], ['partial', 'Partly']]),
}
const atbay_sso_product: Question = {
  id: 'atbay_sso_product', section: 'access', type: 'text',
  label: 'Which identity / SSO product, and how widely it is used', showIf: { q: 'atbay_sso', in: ['yes', 'partial'] },
}
const atbay_mfa_more: Question = {
  id: 'atbay_mfa_more', section: 'access', type: 'multi',
  label: 'Is MFA also required in either of these places?',
  help: 'MFA (multi-factor authentication) needs a second proof besides the password.',
  choices: c([
    ['internal_critical', 'For critical information or key systems inside your own network'],
    ['contractor_sensitive_apps', 'For contractors and vendors reaching sensitive information or cloud / web apps'],
    ['none', 'Neither'],
  ]),
}
const atbay_workstation_admin: Question = {
  id: 'atbay_workstation_admin', section: 'access', type: 'choice',
  label: 'Who has administrator rights on staff computers?',
  help: 'Administrator rights let a user install software and change system settings on that computer.',
  choices: c([
    ['all_users', 'Every employee on their own computer'],
    ['it_only_shared', 'Only IT staff, using the same login for admin and everyday work'],
    ['it_only_separate', 'Only IT staff, using a separate login for admin work'],
  ]),
}
const atbay_pam: Question = {
  id: 'atbay_pam', section: 'access', type: 'choice',
  label: 'Do you use a privileged access management (PAM) tool?',
  help: 'PAM tools lock away the passwords of powerful accounts (such as domain or database administrators), hand them out when needed, and can record what is done with them.',
  choices: c([
    ['none', 'No PAM tool'], ['credentials', 'Yes, to control access to admin account passwords'],
    ['credentials_and_monitoring', 'Yes, to control those passwords and also watch how admin rights are used'],
  ]),
}
const atbay_firewall_vendors: Question = {
  id: 'atbay_firewall_vendors', section: 'devices', type: 'text', label: 'Firewall make(s)', showIf: { q: 'firewall', eq: 'yes' },
}
const atbay_ids_vendors: Question = {
  id: 'atbay_ids_vendors', section: 'devices', type: 'text', label: 'Intrusion detection / prevention product(s)', showIf: { q: 'ids_ips', eq: 'yes' },
}
const atbay_web_gateway: Question = {
  id: 'atbay_web_gateway', section: 'devices', type: 'yesno',
  label: 'Do you use a secure web gateway, web proxy or web filtering?',
  help: 'These tools sit between staff and the internet and block dangerous or unwanted websites.',
}
const atbay_web_gateway_vendors: Question = {
  id: 'atbay_web_gateway_vendors', section: 'devices', type: 'text', label: 'Web gateway / filtering product(s)', showIf: { q: 'atbay_web_gateway', eq: 'yes' },
}
const atbay_other_netsec: Question = {
  id: 'atbay_other_netsec', section: 'devices', type: 'text', label: 'Any other network security tools (name and vendor)',
}
const atbay_endpoint_deployment: Question = {
  id: 'atbay_endpoint_deployment', section: 'devices', type: 'choice',
  label: 'Where is endpoint security (antivirus or EDR) installed?',
  choices: c([
    ['none', 'Nowhere: no endpoint security'], ['some_workstations', 'On some staff computers but not others'],
    ['servers_only', 'On nearly all servers, but not staff computers'], ['workstations_only', 'On nearly all staff computers, but not servers'],
    ['all', 'On nearly all staff computers and servers'], ['multiple', 'Several endpoint products together, to cover computers and servers'],
  ]),
}
const atbay_eol_mitigations: Question = {
  id: 'atbay_eol_mitigations', section: 'devices', type: 'multi',
  label: 'For the unsupported (end-of-life) hardware or software, which of these apply?',
  showIf: { q: 'eol_software', eq: 'yes' },
  choices: c([
    ['extended_support', 'Extended support is bought where available'], ['segmented', 'It is kept on a separate part of the network'],
    ['not_internet', 'It cannot be reached from the internet'],
  ]),
}
const atbay_remote_tools: Question = {
  id: 'atbay_remote_tools', section: 'access', type: 'multi',
  label: 'Which kinds of remote access software do you use?',
  help: 'RMM (remote monitoring and management) tools are what IT providers use to manage computers remotely.',
  showIf: { q: 'remote_access_methods', in: ['rmm', 'citrix', 'other'] },
  choices: c([
    ['rmm', 'RMM or remote-desktop platforms such as Citrix, N-able or NinjaOne'],
    ['other_tools', 'Other remote tools such as TeamViewer, Splashtop or VNC'],
  ]),
}
const atbay_ot_usage: Question = {
  id: 'atbay_ot_usage', section: 'devices', type: 'choice',
  label: 'Do you use operational technology (OT), and how is it separated from office IT?',
  help: 'OT means computer-controlled equipment that runs physical processes: factory machines, building controls, medical or lab devices and similar.',
  choices: c([
    ['none', 'No OT'], ['same_network', 'Yes, on the same network as office IT'],
    ['separate_logical', 'Yes, on a separate network segment (firewall, VLAN or similar between them)'],
    ['separate_physical', 'Yes, on a physically separate network with no connection to office IT'],
  ]),
}
const atbay_ot_remote: Question = {
  id: 'atbay_ot_remote', section: 'devices', type: 'choice',
  label: 'Can the OT network be reached remotely from the internet?',
  showIf: { q: 'atbay_ot_usage', in: ['same_network', 'separate_logical', 'separate_physical'] },
  choices: c([
    ['no', 'No'], ['password', 'Yes, with a username and password'], ['mfa', 'Yes, and MFA is required'],
  ]),
}

/** Q14 boxes that match one of our edr_vendor choices exactly. */
const EDR_BOXES: Array<[string, string]> = [
  ['Check Box56', 'bitdefender'], ['Check Box57', 'carbon_black'], ['Check Box59', 'crowdstrike'], ['Check Box62', 'cylance'],
  ['Check Box64', 'eset'], ['Check Box65', 'fortinet'], ['Check Box67', 'malwarebytes'],
  ['Check Box70', 'microsoft_defender'], ['Check Box71', 'palo_alto'], ['Check Box73', 'sentinelone'], ['Check Box74', 'sophos'],
  ['Check Box75', 'symantec'], ['Check Box76', 'trend_micro'], ['Check Box77', 'trellix'],
]

export const atbay_rsa_0626: FormMap = {
  id: 'atbay_rsa_0626',
  carrier: "At-Bay",
  title: "Cyber Ransomware Supplemental Application (for >$100M revenue accounts)",
  formNumber: "AB-CYB-RSA",
  edition: "06/2026",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://www.at-bay.com/applications/cyber-ransomware-supplemental-for-100m-revenue-accounts/ab-cyb-rws-_-ransomware-supplemental-application/",
  recognize: {
    sha256: ['704f1b04a9b8f5f1ee77e6c3b77c21e4ca6b76b2446ac0f0e33ca25b57962404'],
    fieldSignature: ["Name of Applicant", "If Other please provide details", "Please provide additional details_2", "Traditional  NextGen Firewall", "Other network security", "Please provide details", "Please provide details_4", "Authorized Representative Name"],
  },
  fillable: true,
  totalFields: 129,
  coverageNote: 'Signature, date and signer e-mail are left for you, as are the optional “details” lines under Q7, Q10, Q16 and the remote-access options. Endpoint products not printed on the form are marked “Other” and named.',
  fills: [
    // 01
    text('Name of Applicant', 'applicant_name'),
    join('Please list Applicants website or domain Enter all the apply This should include the main website any primary domains used for corporate email franchise or subsidiary websites',
      ['website_domains', 'website_domains_additional']),
    text('Text6', 'revenue_last_fy', 'currency'),
    // 02 who manages IT (left: Internal IT, MSP; right: No dedicated team, Other)
    check('Check Box2', 'atbay_it_managed_by', 'internal_it'),
    check('Check Box3', 'msp_used', 'yes'),
    check('Check Box4', 'atbay_it_managed_by', 'no_dedicated_team'),
    check('Check Box5', 'atbay_it_managed_by', 'other'),
    { kind: 'text', f: 'If MSPMSSP please provide details', q: 'msp_names', when: { q: 'msp_used', eq: 'yes' } },
    text('If Other please provide details', 'atbay_it_managed_other'),
    // 03 who manages IT security (7 internal, 8/9 its 24/7 / business-hours sub-options, 10 MSP/MDR, 11 none)
    check('Check Box7', 'atbay_security_managed_by', 'internal_team'),
    check('Check Box8', 'atbay_security_managed_by', 'monitoring_247'),
    check('Check Box9', 'atbay_security_managed_by', 'monitoring_business_hours'),
    check('Check Box10', 'atbay_security_managed_by', 'outsourced_mdr'),
    check('Check Box11', 'atbay_security_managed_by', 'no_team'),
    text('If utilizing MSP  MDR please identify vendor', 'atbay_mdr_vendor'),
    // 04 outsourced functions (Box19 = email security sits above Box18 = other)
    check('Check Box12', 'atbay_outsourced_functions', 'endpoint'), check('Check Box13', 'atbay_outsourced_functions', 'monitoring'),
    check('Check Box14', 'atbay_outsourced_functions', 'incident_response'), check('Check Box15', 'atbay_outsourced_functions', 'vuln_mgmt'),
    check('Check Box16', 'atbay_outsourced_functions', 'iam'), check('Check Box19', 'atbay_outsourced_functions', 'email_security'),
    check('Check Box18', 'atbay_outsourced_functions', 'other'),
    text('Please provide additional details', 'atbay_outsourced_other'),
    // 05 architecture, 06 patch approach, 07 critical patch time ("Don't know" clears all four)
    check('Check Box20', 'atbay_it_architecture', 'on_prem'), check('Check Box21', 'atbay_it_architecture', 'hybrid'),
    check('Check Box22', 'atbay_it_architecture', 'cloud_native'),
    check('Check Box23', 'atbay_patch_approach', 'none'), check('Check Box24', 'atbay_patch_approach', 'ad_hoc'),
    check('Check Box25', 'atbay_patch_approach', 'manual_schedule'), check('Check Box26', 'atbay_patch_approach', 'automated'),
    check('Check Box27', 'patch_critical_timeframe', 'automatic'), check('Check Box28', 'patch_critical_timeframe', 'week'),
    check('Check Box29', 'patch_critical_timeframe', 'month'), check('Check Box30', 'patch_critical_timeframe', 'longer'),
    // 08 SIEM (31 Yes, 33/34/35 its % sub-options, 32 No)
    check('Check Box31', 'atbay_siem', { in: ['yes_90_100', 'yes_75_90', 'yes_under_75'] }),
    check('Check Box33', 'atbay_siem', 'yes_90_100'), check('Check Box34', 'atbay_siem', 'yes_75_90'),
    check('Check Box35', 'atbay_siem', 'yes_under_75'), check('Check Box32', 'atbay_siem', 'no'),
    // 09 SSO
    check('Check Box36', 'atbay_sso', 'yes'), check('Check Box37', 'atbay_sso', 'no'), check('Check Box38', 'atbay_sso', 'partial'),
    text('Please specify product andor deployment of identity provider  Single SignOn SSO solution', 'atbay_sso_product'),
    // 10 MFA scope
    check('Check Box39', 'mfa_remote_access', 'yes'),
    check('Check Box40', 'mfa_email', 'yes'),
    check('Check Box41', 'atbay_mfa_more', 'internal_critical'),
    check('Check Box42', 'mfa_privileged', 'yes'),
    check('Check Box43', 'mfa_remote_access', 'yes'),
    check('Check Box43', 'atbay_mfa_more', 'contractor_sensitive_apps'),
    check('Check Box44', 'mfa_remote_access', 'yes'),
    check('Check Box45', 'atbay_mfa_more', 'contractor_sensitive_apps'),
    // 11 workstation admin, 12 PAM
    check('Check Box46', 'atbay_workstation_admin', 'all_users'), check('Check Box47', 'atbay_workstation_admin', 'it_only_shared'),
    check('Check Box48', 'atbay_workstation_admin', 'it_only_separate'),
    check('Check Box49', 'atbay_pam', 'none'), check('Check Box50', 'atbay_pam', 'credentials'),
    check('Check Box51', 'atbay_pam', 'credentials_and_monitoring'),
    // 13 network security
    check('Check Box52', 'firewall', 'yes'), text('Traditional  NextGen Firewall', 'atbay_firewall_vendors'),
    check('Check Box53', 'ids_ips', 'yes'), text('Intrusion Detection  Prevention System', 'atbay_ids_vendors'),
    check('Check Box54', 'atbay_web_gateway', 'yes'), text('Secure Web Gateway  Web Proxy  Network Filtering', 'atbay_web_gateway_vendors'),
    check('Check Box55', 'atbay_other_netsec', { answered: true }), text('Other network security', 'atbay_other_netsec'),
    // 14 endpoint products
    ...EDR_BOXES.map(([f, v]) => check(f, 'edr_vendor', v)),
    ...edrOther('Check Box78', 'If Other please provide details_2', EDR_BOXES.map(([, v]) => v)),
    // 15 deployment
    check('Check Box79', 'atbay_endpoint_deployment', 'none'), check('Check Box80', 'atbay_endpoint_deployment', 'some_workstations'),
    check('Check Box81', 'atbay_endpoint_deployment', 'servers_only'), check('Check Box82', 'atbay_endpoint_deployment', 'workstations_only'),
    check('Check Box83', 'atbay_endpoint_deployment', 'all'), check('Check Box84', 'atbay_endpoint_deployment', 'multiple'),
    // 16 end-of-life
    check('Check Box85', 'eol_software', 'no'),
    check('Check Box86', 'atbay_eol_mitigations', 'extended_support'), check('Check Box87', 'atbay_eol_mitigations', 'segmented'),
    check('Check Box88', 'atbay_eol_mitigations', 'not_internet'),
    // 17 remote access
    check('Check Box89', 'remote_access_methods', 'rdp'),
    check('Check Box90', 'remote_access_methods', 'vpn'),
    vpnDetails('Please provide details_2'),
    check('Check Box91', 'atbay_vpn_hosting', 'cloud'), check('Check Box92', 'atbay_vpn_hosting', 'on_prem'),
    check('Check Box93', 'atbay_vpn_hosting', 'hybrid'),
    check('Check Box94', 'atbay_remote_tools', 'rmm'),
    check('Check Box95', 'remote_access_methods', 'ztna'),
    check('Check Box96', 'atbay_remote_tools', 'other_tools'),
    // 18 OT (97 none, 98 same, 104 separate logical, 100 separate physical), 19 OT remote
    check('Check Box97', 'atbay_ot_usage', 'none'), check('Check Box98', 'atbay_ot_usage', 'same_network'),
    check('Check Box104', 'atbay_ot_usage', 'separate_logical'), check('Check Box100', 'atbay_ot_usage', 'separate_physical'),
    check('Check Box101', 'atbay_ot_remote', 'no'), check('Check Box102', 'atbay_ot_remote', 'password'),
    check('Check Box103', 'atbay_ot_remote', 'mfa'),
    // Signatures (printed name/title only) and primary security contact
    text('Authorized Representative Title', 'signer_title'),
    text('Authorized Representative Name', 'signer_name'),
    text('Security Contact Name 01', 'security_contact_name'),
    text('Email', 'security_contact_email'),
    text('Phone Number', 'security_contact_phone'),
  ],
  sheet: [
    s('01', 'applicant_name'), s('01', 'website_domains'), s('01', 'website_domains_additional'), s('01', 'revenue_last_fy'),
    s('02', 'msp_used'), s('02', 'msp_names'), s('02', 'atbay_it_managed_by'), s('02', 'atbay_it_managed_other'),
    s('03', 'atbay_security_managed_by'), s('03', 'atbay_mdr_vendor'),
    s('04', 'atbay_outsourced_functions'), s('04', 'atbay_outsourced_other'),
    s('05', 'atbay_it_architecture'), s('06', 'atbay_patch_approach'), s('07', 'patch_critical_timeframe'),
    s('08', 'atbay_siem'), s('09', 'atbay_sso'), s('09', 'atbay_sso_product'),
    s('10', 'mfa_remote_access', 'remote access, incl. contractors and vendors'), s('10', 'mfa_email', 'email'),
    s('10', 'mfa_privileged', 'admin accounts'), s('10', 'atbay_mfa_more'),
    s('11', 'atbay_workstation_admin'), s('12', 'atbay_pam'),
    s('13', 'firewall'), s('13', 'atbay_firewall_vendors'), s('13', 'ids_ips'), s('13', 'atbay_ids_vendors'),
    s('13', 'atbay_web_gateway'), s('13', 'atbay_web_gateway_vendors'), s('13', 'atbay_other_netsec'),
    s('14', 'edr_vendor'), s('14', 'edr_other'), s('14', 'antivirus', 'plain antivirus counts here too'),
    s('15', 'atbay_endpoint_deployment'),
    s('16', 'eol_software'), s('16', 'atbay_eol_mitigations'),
    sHas('17', 'remote_access_methods', 'rdp', 'RDP'), sHas('17', 'remote_access_methods', 'vpn', 'VPN'),
    s('17', 'atbay_vpn_vendors'), s('17', 'atbay_vpn_other'), s('17', 'atbay_vpn_hosting'),
    sHas('17', 'remote_access_methods', 'ztna', 'SASE / zero trust'), s('17', 'atbay_remote_tools'),
    s('18', 'atbay_ot_usage'), s('19', 'atbay_ot_remote'),
    s('Signatures', 'signer_title'), s('Signatures', 'signer_name'),
    s('Security contact 01', 'security_contact_name', 'must be a full-time employee'),
    s('Security contact 01', 'security_contact_email'), s('Security contact 01', 'security_contact_phone'),
  ],
  extraQuestions: [
    atbay_it_managed_by, atbay_it_managed_other, atbay_security_managed_by, atbay_mdr_vendor, atbay_outsourced_functions,
    atbay_outsourced_other, atbay_it_architecture, atbay_patch_approach, atbay_siem, atbay_sso, atbay_sso_product,
    atbay_mfa_more, atbay_workstation_admin, atbay_pam, atbay_firewall_vendors, atbay_ids_vendors, atbay_web_gateway,
    atbay_web_gateway_vendors, atbay_other_netsec, atbay_endpoint_deployment, atbay_eol_mitigations, atbay_remote_tools,
    atbay_vpn_hosting, atbay_vpn_vendors, atbay_vpn_other, atbay_ot_usage, atbay_ot_remote,
  ],
}
