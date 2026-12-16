// At-Bay - Cyber Insurance Application
// Form AB-CYB-APP, edition 06/2026. Field listing: research/pdf-fields/at-bay-AB-CYB-APP-0626-cyber-application.json
//
// Fills 128 of 149 fields. Left blank on purpose:
//   - the signature, signature date and signer e-mail (we do not ask for the signer's own e-mail);
//   - the "Optional ... describe / clarify" free-text boxes (records, data protection, HIPAA/PCI,
//     payment processing, backups, networks, media), and the Q31 "if yes, details" box: we have
//     no answer that fits them, and guessing would put words in the applicant's mouth;
//   - additional security contacts 02 and 03 (we only ask for one);
//   - the four Q26 EDR boxes our product list does not have (Cybereason, Cycraft, Cynet, IBM QRadar):
//     a visitor who uses one picks "Other" and the Other/Unknown box plus details line are filled.
// Questions 18-21 (security controls list, MFA on email / remote access, VPN use) have no fillable
// boxes in the PDF; they appear on the answer sheet only.
//
// Every checkbox is its own field with on-state "Yes" (Yes and No are separate boxes). Widget
// order was pinned from the rects: in each group the first box has a positive height and the rest
// negative, so the field number order is the printed top-to-bottom order. Two-column vendor lists
// run down the left column first (lower numbers), then the right.
//
// One-directional mappings (only the logically implied answer is filled):
//   - Q4 ID numbers / payment cards / PHI: our "yes" to collects_card_data or collects_phi ticks the
//     box; a "no" leaves it untouched (the form's wording is broader). ID numbers use an extra.
//   - Q12 training: our yearly-training "yes" ticks Yes; No is ticked only when there is no yearly
//     training AND phishing training is "never".
//   - Q14 offline/cloud backups: "no backups at all" ticks No; otherwise the At-Bay extra decides.
//   - Q29 legal review: our media_legal_review allows "a lawyer OR a formal process", so only our
//     "no" is implied (ticks No); a "yes" leaves both boxes clear.
//   - Q30 loss over $10,000: No is implied when we have no incident, no claim and no media complaint
//     in 3 years; otherwise the At-Bay extra decides.
//   - Q9 "N/A" is ticked when the business does not take cards.
//
// Research transcription (forms.json, our abbreviated wording):
//       01  applicant_name                     text           Name
//       01  applicant_address                  text           Address
//       01  industry                           text           Primary industry
//       01  website_domains                    text           Website/domains incl email domains
//       01  revenue_last_fy                    currency       Prior FY gross revenue
//       01  employee_count                     number         Employees
//       02  pct_revenue_online                 percent        % revenue ecommerce / online advertising
//       03  pii_record_count                   number         Number of individuals whose sensitive info is stored/processed
//       04  pii_record_types                   multi_choice   Types: financial account, payment card, PHI, credentials
//       05  encryption_at_rest                 yes_no         Encrypt data on databases/servers
//       06  written_data_policies              yes_no         Written policies/frameworks for storing/securing/transferring sensitive info
//       07  hipaa_compliant                    yes_no_na      Confirmed HIPAA compliance
//       08  pci_compliant                      yes_no_na      Confirmed PCI-DSS compliance
//       09  pci_level                          choice         PCI level
//       10  outsource_payment_processing       yes_no_na      Fully outsource card processing
//       11  dual_approval_wire                 yes_no         Wires > $25,000 authorized by 2+ employees
//       12  security_training_annual           yes_no         Network security training for all employees (phishing)
//       13  backups_exist                      yes_no         Procedures/tools to back up and restore
//       14  backup_offline                     yes_no         Offline backups or cloud provider backups
//       15  backup_storage_method              multi_choice   How backups stored (air-gapped, no separation, cloud sync, dedicated cloud) + ve
//       16  backup_immutable                   yes_no_unknown Critical backups immutable
//       17  bcp_drp_tested                     yes_no         BC/DR plan tested in last year
//       18  security_controls_list             multi_choice   Controls used: AV, DLP, IDS/IPS, MFA, pen tests
//       19  mfa_email                          yes_no         MFA on all email access
//       20  mfa_remote_access                  yes_no         MFA on all remote access incl VPN
//       21  vpn_used                           yes_no_unknown Uses VPN
//       22  vpn_hosting                        choice         VPN hosting cloud/on-prem/hybrid
//       23  vpn_vendor                         multi_choice   VPN products used (list of ~18 vendors)
//       24  msp_used                           yes_no_unknown Uses MSP (+names)
//       25  email_security_gateway             multi_choice   Inbound email security product (SEG vendor list)
//       26  edr_product                        multi_choice   EDR product (vendor list)
//       27  edr_monitoring                     choice         How EDR managed (3rd party 24/7, in-house 24/7, in-house business hours, not mon
//       28  media_licensed_content             yes_no_na      Posts content under third-party license
//       29  media_legal_review                 yes_no_na      Legal review of content before publishing
//       30  cyber_incident_3y                  yes_no         Cyber event/loss/claim > $10,000 in last 3 years
//       31  known_circumstances                yes_no         Aware of circumstances that could give rise to claim
//      sig  security_contact                   text           Security contact(s) name/email/phone (required: 1)
import type { AnswerValue, Choice, Fill, FormMap, Question } from '../types'
import { check, fullAddress, join, s, sHas, text, ynPair } from './helpers'
import { atbay_vpn_hosting, atbay_vpn_other, atbay_vpn_vendors, edrOther } from './atbay_shared'

const c = (pairs: Array<[string, string]>): Choice[] => pairs.map(([v, label]) => ({ v, label }))
const one = (v: AnswerValue | undefined): string => (v == null || Array.isArray(v) ? '' : v)

// ------------------------------------------------------------------ extras (this form only)
const atbay_pct_ecommerce: Question = {
  id: 'atbay_pct_ecommerce', section: 'basics', type: 'percent',
  label: 'Share of yearly revenue from online sales (ecommerce) (%)',
}
const atbay_pct_online_ads: Question = {
  id: 'atbay_pct_online_ads', section: 'basics', type: 'percent',
  label: 'Share of yearly revenue from online advertising (%)',
}
const atbay_sensitive_info_types: Question = {
  id: 'atbay_sensitive_info_types', section: 'data', type: 'multi',
  label: 'Does the business store or process any of these about people (customers, staff or others)?',
  help: 'Payment cards and health information are asked separately.',
  choices: c([
    ['id_numbers', 'Government ID numbers (driver’s licence, passport, Social Security or other state or federal ID)'],
    ['financial_accounts', 'Financial account details (for example bank account numbers)'],
    ['credentials', 'Usernames or email addresses together with passwords for online accounts'],
    ['none', 'None of these'],
  ]),
}
const atbay_written_data_policies: Question = {
  id: 'atbay_written_data_policies', section: 'data', type: 'yesno',
  label: 'Are there written policies or a governance framework setting out how sensitive personal and company information must be stored, secured and transferred?',
}
const atbay_dual_auth_25k: Question = {
  id: 'atbay_dual_auth_25k', section: 'vendors', type: 'yesno',
  label: 'Must every funds or wire transfer over $25,000 be authorised and checked by at least two employees before it is sent?',
}
const atbay_backup_offline_or_cloud: Question = {
  id: 'atbay_backup_offline_or_cloud', section: 'backups', type: 'yesno',
  label: 'Are backups kept offline (disconnected from your network) or with a cloud service provider?',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
const atbay_backup_storage: Question = {
  id: 'atbay_backup_storage', section: 'backups', type: 'multi',
  label: 'How are the backup copies stored?',
  help: 'Air-gapped means the copy has no connection to your network. Cloud sync tools (OneDrive, Google Drive, SharePoint) copy files as they change; a dedicated backup service (Acronis, Veeam, CrashPlan and similar) keeps separate backup copies.',
  showIf: { q: 'backups_exist', eq: 'yes' },
  choices: c([
    ['air_gapped', 'Offline / air-gapped'], ['no_separation', 'On the same network, with no separation'],
    ['cloud_sync', 'A cloud sync service'], ['dedicated_cloud', 'A dedicated cloud backup service'], ['unknown', 'Don’t know'],
  ]),
}
const atbay_backup_vendors: Question = {
  id: 'atbay_backup_vendors', section: 'backups', type: 'text',
  label: 'Backup products or vendors used', showIf: { q: 'backups_exist', eq: 'yes' },
}
const atbay_dlp: Question = {
  id: 'atbay_dlp', section: 'devices', type: 'yesno',
  label: 'Do you use data loss prevention (DLP) tools?',
  help: 'DLP tools watch for sensitive information leaving the business (by email, upload or USB drive) and can block or flag it.',
}
const atbay_pen_tests: Question = {
  id: 'atbay_pen_tests', section: 'devices', type: 'yesno',
  label: 'Do you have regular penetration tests?',
  help: 'A penetration test is an authorised, simulated attack on your systems by security testers to find weaknesses.',
}
const atbay_email_security: Question = {
  id: 'atbay_email_security', section: 'devices', type: 'multi',
  label: 'Which inbound email security products do you use?',
  help: 'A secure email gateway (SEG) is a product that screens incoming email for spam, phishing and malware before it reaches inboxes.',
  choices: c([
    ['none', 'No email security gateway'], ['appriver', 'AppRiver'], ['avanan', 'Avanan'], ['barracuda', 'Barracuda'],
    ['darktrace', 'Darktrace'], ['datto', 'Datto'], ['google', 'Google'], ['inky', 'INKY'], ['intermedia', 'Intermedia'],
    ['ironscales', 'Ironscales'], ['microsoft_defender_o365', 'Microsoft Defender for Office 365'], ['mimecast', 'Mimecast'],
    ['perception_point', 'Perception Point'], ['proofpoint', 'Proofpoint'], ['vade', 'Vade'], ['other_unknown', 'Other, or don’t know'],
  ]),
}
const atbay_email_security_other: Question = {
  id: 'atbay_email_security_other', section: 'devices', type: 'text',
  label: 'Other email security product, or what you know about it',
  showIf: { q: 'atbay_email_security', has: 'other_unknown' },
}
const atbay_edr_management: Question = {
  id: 'atbay_edr_management', section: 'devices', type: 'choice',
  label: 'Who watches the endpoint protection (EDR) alerts?',
  showIf: { q: 'edr_used', eq: 'yes' },
  choices: c([
    ['third_party_247', 'An outside provider, around the clock'], ['inhouse_247', 'Our own security team, around the clock'],
    ['inhouse_business_hours', 'Our own team, during business hours'], ['not_monitored', 'Installed but nobody actively watches it'],
    ['unknown', 'Don’t know'],
  ]),
}
const atbay_edr_mssp_name: Question = {
  id: 'atbay_edr_mssp_name', section: 'devices', type: 'text',
  label: 'Name of the outside provider that watches it',
  showIf: { q: 'atbay_edr_management', eq: 'third_party_247' },
}
const atbay_licensed_content: Question = {
  id: 'atbay_licensed_content', section: 'people', type: 'yesno_na',
  label: 'Do you post content licensed from someone else (copyrighted or trademarked material or images) on your website, social media or promotional material?',
}
const atbay_loss_over_10k_3y: Question = {
  id: 'atbay_loss_over_10k_3y', section: 'history', type: 'yesno',
  label: 'Did any incident or claim in the past 3 years involve more than $10,000?',
  showIf: { q: 'cyber_incident_3y', eq: 'yes' },
}

// ------------------------------------------------------------------ fill helpers
/** Q12: yes from yearly training; No only when there is no yearly training and never any phishing training. */
const trainingBox = (f: string, want: 'Yes' | 'No'): Fill => ({
  kind: 'compute', f, qs: ['security_training_annual', 'phishing_training_frequency'], out: 'state',
  fn: get => {
    const annual = one(get('security_training_annual'))
    const phish = one(get('phishing_training_frequency'))
    const ans = annual === 'yes' ? 'Yes' : annual === 'no' && phish === 'never' ? 'No' : null
    if (ans == null) return annual || phish ? 'Off' : null
    return ans === want ? 'Yes' : 'Off'
  },
})

/** Q14: no backups at all -> No; otherwise the At-Bay extra. */
const offlineBox = (f: string, want: 'yes' | 'no'): Fill => ({
  kind: 'compute', f, qs: ['backups_exist', 'atbay_backup_offline_or_cloud'], out: 'state',
  fn: get => {
    const b = one(get('backups_exist'))
    const x = one(get('atbay_backup_offline_or_cloud'))
    const ans = b === 'no' ? 'no' : b === 'yes' && x ? x : null
    if (ans == null) return null
    return ans === want ? 'Yes' : 'Off'
  },
})

/** Q17: formal BC/DR plan tested in the last year. */
const bcpBox = (f: string, want: 'yes' | 'no'): Fill => ({
  kind: 'compute', f, qs: ['bcp_drp_plan', 'bcp_drp_tested'], out: 'state',
  fn: get => {
    const plan = one(get('bcp_drp_plan'))
    const tested = one(get('bcp_drp_tested'))
    const ans = plan === 'no' ? 'no' : plan === 'yes' && tested ? tested : null
    if (ans == null) return null
    return ans === want ? 'Yes' : 'Off'
  },
})

/** Q30: over $10,000 in 3 years. No is implied by no incident, no claim and no media complaint. */
const lossBox = (f: string, want: 'yes' | 'no'): Fill => ({
  kind: 'compute', f, qs: ['cyber_incident_3y', 'claims_3y', 'media_complaints_3y', 'atbay_loss_over_10k_3y'], out: 'state',
  fn: get => {
    const inc = one(get('cyber_incident_3y'))
    const x = one(get('atbay_loss_over_10k_3y'))
    let ans: string | null = null
    if (inc === 'yes' && x) ans = x
    else if (inc === 'no' && one(get('claims_3y')) === 'no' && one(get('media_complaints_3y')) === 'no') ans = 'no'
    if (ans == null) return null
    return ans === want ? 'Yes' : 'Off'
  },
})

/** Tick only on "yes"; a "no" leaves the box untouched (form is broader than our question). */
const yesOnly = (f: string, q: string): Fill => ({
  kind: 'compute', f, qs: [q], out: 'state', fn: get => (one(get(q)) === 'yes' ? 'Yes' : null),
})

/** Q26 boxes that match one of our edr_vendor choices exactly. */
const EDR_BOXES: Array<[string, string]> = [
  ['Check Box87', 'crowdstrike'], ['Check Box91', 'fortinet'], ['Check Box92', 'huntress'], ['Check Box94', 'malwarebytes'],
  ['Check Box95', 'microsoft_defender'], ['Check Box96', 'palo_alto'], ['Check Box97', 'sentinelone'],
  ['Check Box98', 'symantec'], ['Check Box99', 'trellix'],
]

export const atbay_app_0626: FormMap = {
  id: 'atbay_app_0626',
  carrier: "At-Bay",
  title: "Cyber Insurance Application",
  formNumber: "AB-CYB-APP",
  edition: "06/2026",
  kind: 'new_business',
  sourceUrl: "https://www.at-bay.com/wp-content/uploads/2023/09/AB-CYB-APP-_-Cyber-Insurance-Application-_-Ed.06.2026-.pdf",
  recognize: {
    sha256: ['34230ff8e88315c979c5619d7b74f55467c1f3fc828f2d2d198c86ab57d98916'],
    fieldSignature: ["Name of Applicant", "Applicants number of employees", "Optional Provide any clarifying information on the Applicants compliance with HIPAA or PCIDSS", "Optional Provide any additional details on the steps the Applicant takes to protect its networks", "If other or unknown please provide details", "If yes please provide details", "Email", "Phone Number_2"],
  },
  fillable: true,
  totalFields: 149,
  coverageNote: 'Signature, date and signer e-mail are left for you, as are the optional “describe” boxes and extra security contacts 2 and 3. Questions 18 to 21 have no boxes to fill in this PDF; use the answer sheet for them.',
  fills: [
    // 01 Applicant details
    text('Name of Applicant', 'applicant_name'),
    fullAddress('Applicants address'),
    text('Applicants primary industry', 'industry'),
    join('Please list Applicants website or domain Enter all the apply This should include the main website any primary domains used for corporate email franchise or subsidiary websites',
      ['website_domains', 'website_domains_additional']),
    text('Text1', 'revenue_last_fy', 'currency'),
    text('Applicants number of employees', 'employee_count', 'number'),
    // 02 revenue shares (form prints its own %)
    text('Text2', 'atbay_pct_ecommerce', 'percent'),
    text('Text3', 'atbay_pct_online_ads', 'percent'),
    // 03-04 records
    text('Number of individuals', 'pii_record_count', 'number'),
    check('Check Box4', 'atbay_sensitive_info_types', 'id_numbers'),
    check('Check Box5', 'atbay_sensitive_info_types', 'financial_accounts'),
    yesOnly('Check Box6', 'collects_card_data'),   // one-directional
    yesOnly('Check Box7', 'collects_phi'),         // one-directional
    check('Check Box8', 'atbay_sensitive_info_types', 'credentials'),
    // 05-06
    ...ynPair('Check Box9', 'Check Box10', 'encryption_at_rest'),   // our "na" clears both
    ...ynPair('Check Box11', 'Check Box12', 'atbay_written_data_policies'),
    // 07 HIPAA, 08 PCI
    check('Check Box13', 'hipaa_compliant', 'yes'), check('Check Box14', 'hipaa_compliant', 'no'), check('Check Box15', 'hipaa_compliant', 'na'),
    check('Check Box16', 'pci_compliant', 'yes'), check('Check Box17', 'pci_compliant', 'no'), check('Check Box18', 'pci_compliant', 'na'),
    // 09 PCI level ("Don't know" clears all four); N/A when no cards are taken
    check('Check Box19', 'pci_level', '1'), check('Check Box20', 'pci_level', '2'),
    check('Check Box21', 'pci_level', '3'), check('Check Box22', 'pci_level', '4'),
    check('Check Box23', 'collects_card_data', 'no'),
    // 10 outsourced card processing
    check('Check Box24', 'outsource_payment_processing', 'yes'), check('Check Box25', 'outsource_payment_processing', 'no'),
    check('Check Box26', 'outsource_payment_processing', 'na'),
    // 11 dual authorisation over $25,000
    ...ynPair('Check Box27', 'Check Box28', 'atbay_dual_auth_25k'),
    // 12 training (see trainingBox)
    trainingBox('Check Box29', 'Yes'), trainingBox('Check Box30', 'No'),
    // 13-17 backups
    ...ynPair('Check Box31', 'Check Box32', 'backups_exist'),
    offlineBox('Check Box33', 'yes'), offlineBox('Check Box34', 'no'),
    check('Check Box35', 'atbay_backup_storage', 'air_gapped'), check('Check Box36', 'atbay_backup_storage', 'no_separation'),
    check('Check Box37', 'atbay_backup_storage', 'cloud_sync'), check('Check Box38', 'atbay_backup_storage', 'dedicated_cloud'),
    check('Check Box39', 'atbay_backup_storage', 'unknown'),
    text('Please provide the names of the backup vendors', 'atbay_backup_vendors'),
    check('Check Box40', 'backup_immutable', 'yes'), check('Check Box41', 'backup_immutable', 'no'), check('Check Box42', 'backup_immutable', 'unknown'),
    bcpBox('Check Box43', 'yes'), bcpBox('Check Box44', 'no'),
    // 22 VPN hosting
    check('Check Box66', 'atbay_vpn_hosting', 'cloud'), check('Check Box67', 'atbay_vpn_hosting', 'on_prem'),
    check('Check Box69', 'atbay_vpn_hosting', 'hybrid'),
    // 23 VPN products: left column 48-56, right column 57-65
    check('Check Box48', 'atbay_vpn_vendors', 'barracuda_ssl'), check('Check Box49', 'atbay_vpn_vendors', 'check_point'),
    check('Check Box50', 'atbay_vpn_vendors', 'cisco_asa'), check('Check Box51', 'atbay_vpn_vendors', 'citrix_ssl'),
    check('Check Box52', 'atbay_vpn_vendors', 'connectwise'), check('Check Box53', 'atbay_vpn_vendors', 'cyberoam'),
    check('Check Box54', 'atbay_vpn_vendors', 'fortinet'), check('Check Box55', 'atbay_vpn_vendors', 'netmotion'),
    check('Check Box56', 'atbay_vpn_vendors', 'openvpn'),
    check('Check Box57', 'atbay_vpn_vendors', 'palo_alto_globalprotect'), check('Check Box58', 'atbay_vpn_vendors', 'pulse_ivanti_juniper'),
    check('Check Box59', 'atbay_vpn_vendors', 'rdweb'), check('Check Box60', 'atbay_vpn_vendors', 'sonicwall'),
    check('Check Box61', 'atbay_vpn_vendors', 'sophos_cyberoam'), check('Check Box62', 'atbay_vpn_vendors', 'sophos_ssl'),
    check('Check Box63', 'atbay_vpn_vendors', 'watchguard'), check('Check Box64', 'atbay_vpn_vendors', 'zyxel_ssl'),
    check('Check Box65', 'atbay_vpn_vendors', 'other'),
    text('If other please provide details on vendor makes and models of appliances in use', 'atbay_vpn_other'),
    // 24 MSP
    check('Check Box45', 'msp_used', 'yes'), check('Check Box46', 'msp_used', 'no'), check('Check Box47', 'msp_used', 'unknown'),
    text('If yes please provide the names of MSP in use', 'msp_names'),
    // 25 email security: left column 70-77, right column 78-85
    check('Check Box70', 'atbay_email_security', 'none'), check('Check Box71', 'atbay_email_security', 'appriver'),
    check('Check Box72', 'atbay_email_security', 'avanan'), check('Check Box73', 'atbay_email_security', 'barracuda'),
    check('Check Box74', 'atbay_email_security', 'darktrace'), check('Check Box75', 'atbay_email_security', 'datto'),
    check('Check Box76', 'atbay_email_security', 'google'), check('Check Box77', 'atbay_email_security', 'inky'),
    check('Check Box78', 'atbay_email_security', 'intermedia'), check('Check Box79', 'atbay_email_security', 'ironscales'),
    check('Check Box80', 'atbay_email_security', 'microsoft_defender_o365'), check('Check Box81', 'atbay_email_security', 'mimecast'),
    check('Check Box82', 'atbay_email_security', 'perception_point'), check('Check Box83', 'atbay_email_security', 'proofpoint'),
    check('Check Box84', 'atbay_email_security', 'vade'), check('Check Box85', 'atbay_email_security', 'other_unknown'),
    text('If other or unknownplease provide details', 'atbay_email_security_other'),
    // 26 EDR products: left column 86-94, right column 95-100
    check('Check Box86', 'edr_used', 'no'),
    ...EDR_BOXES.map(([f, v]) => check(f, 'edr_vendor', v)),
    ...edrOther('Check Box100', 'If other or unknown please provide details', EDR_BOXES.map(([, v]) => v)),
    // 27 EDR management
    check('Check Box101', 'atbay_edr_management', 'third_party_247'), check('Check Box102', 'atbay_edr_management', 'inhouse_247'),
    check('Check Box103', 'atbay_edr_management', 'inhouse_business_hours'), check('Check Box104', 'atbay_edr_management', 'not_monitored'),
    check('Check Box105', 'atbay_edr_management', 'unknown'),
    text('If EDR solutions are managed by a thirdparty provider please provide the name of the thirdparty vendor', 'atbay_edr_mssp_name'),
    // 28 licensed content, 29 legal review (No only: one-directional)
    check('Check Box106', 'atbay_licensed_content', 'yes'), check('Check Box107', 'atbay_licensed_content', 'no'),
    check('Check Box108', 'atbay_licensed_content', 'na'),
    { kind: 'compute', f: 'Check Box110', qs: ['media_legal_review'], out: 'state', fn: get => (one(get('media_legal_review')) === 'no' ? 'Yes' : null) },
    // 30 (boxes 114/115, upper on page 10) and 31 (boxes 112/113, lower)
    lossBox('Check Box114', 'yes'), lossBox('Check Box115', 'no'),
    { kind: 'text', f: 'If yes please provide details including corrective actions taken and if available prior carrier loss runs', q: 'cyber_incident_description',
      when: { q: 'atbay_loss_over_10k_3y', eq: 'yes' } },
    ...ynPair('Check Box112', 'Check Box113', 'known_circumstances'),
    // Signatures (printed name/title only) and primary security contact
    text('Authorized Representative Title', 'signer_title'),
    text('Authorized Representative Name', 'signer_name'),
    text('Security Contact Name 01', 'security_contact_name'),
    text('Email', 'security_contact_email'),
    text('Phone Number', 'security_contact_phone'),
  ],
  sheet: [
    s('01', 'applicant_name'), s('01', 'address_street'), s('01', 'address_city'), s('01', 'address_state'), s('01', 'address_zip'),
    s('01', 'industry'), s('01', 'website_domains'), s('01', 'website_domains_additional'), s('01', 'revenue_last_fy'), s('01', 'employee_count'),
    s('02', 'atbay_pct_ecommerce'), s('02', 'atbay_pct_online_ads'),
    s('03', 'pii_record_count'),
    sHas('04', 'atbay_sensitive_info_types', 'id_numbers'), sHas('04', 'atbay_sensitive_info_types', 'financial_accounts'),
    s('04', 'collects_card_data', 'payment card information'), s('04', 'collects_phi', 'protected health information'),
    sHas('04', 'atbay_sensitive_info_types', 'credentials'),
    s('05', 'encryption_at_rest'), s('06', 'atbay_written_data_policies'),
    s('07', 'hipaa_compliant'), s('08', 'pci_compliant'), s('09', 'pci_level'), s('10', 'outsource_payment_processing'),
    s('11', 'atbay_dual_auth_25k'),
    s('12', 'security_training_annual'), s('12', 'phishing_training_frequency'),
    s('13', 'backups_exist'), s('14', 'atbay_backup_offline_or_cloud'), s('15', 'atbay_backup_storage'), s('15', 'atbay_backup_vendors'),
    s('16', 'backup_immutable'), s('17', 'bcp_drp_plan'), s('17', 'bcp_drp_tested'),
    s('18', 'antivirus', 'Antivirus'), s('18', 'atbay_dlp', 'Data loss prevention'), s('18', 'ids_ips', 'IDS/IPS'),
    s('18', 'mfa_email', 'Multi-factor authentication (see your MFA answers)'), s('18', 'atbay_pen_tests', 'Regular penetration tests'),
    s('19', 'mfa_email'), s('20', 'mfa_remote_access'),
    sHas('21', 'remote_access_methods', 'vpn', 'Uses a VPN'),
    s('22', 'atbay_vpn_hosting'), s('23', 'atbay_vpn_vendors'), s('23', 'atbay_vpn_other'),
    s('24', 'msp_used'), s('24', 'msp_names'),
    s('25', 'atbay_email_security'), s('25', 'atbay_email_security_other'),
    s('26', 'edr_used'), s('26', 'edr_vendor'), s('26', 'edr_other'),
    s('27', 'atbay_edr_management'), s('27', 'atbay_edr_mssp_name'),
    s('28', 'atbay_licensed_content'), s('29', 'media_legal_review', 'form asks specifically about legal review'),
    s('30', 'cyber_incident_3y'), s('30', 'claims_3y'), s('30', 'media_complaints_3y'), s('30', 'atbay_loss_over_10k_3y'),
    s('30', 'cyber_incident_description'),
    s('31', 'known_circumstances'),
    s('Signatures', 'signer_title'), s('Signatures', 'signer_name'),
    s('Security contact 01', 'security_contact_name', 'must be a full-time employee'),
    s('Security contact 01', 'security_contact_email'), s('Security contact 01', 'security_contact_phone'),
  ],
  extraQuestions: [
    atbay_pct_ecommerce, atbay_pct_online_ads, atbay_sensitive_info_types, atbay_written_data_policies, atbay_dual_auth_25k,
    atbay_backup_offline_or_cloud, atbay_backup_storage, atbay_backup_vendors, atbay_dlp, atbay_pen_tests,
    atbay_vpn_hosting, atbay_vpn_vendors, atbay_vpn_other, atbay_email_security, atbay_email_security_other,
    atbay_edr_management, atbay_edr_mssp_name, atbay_licensed_content, atbay_loss_over_10k_3y,
  ],
}
