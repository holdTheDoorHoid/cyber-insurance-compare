// Corvus (Travelers) - Smart Cyber Insurance Application
// Form Version 3.2, edition 09/2024. Field listing: research/pdf-fields/corvus-smart-cyber-application-v3.2-0924.json
//
// Fills 61 of 62 fields. Left blank on purpose: the signature date ('Date 5'). (The signature
// box itself is a signature field and is not counted.)
//
// Radio groups: every Yes/No(/N/A) group's widget on-states are '0' = Yes, '1' = No, '2' = N/A
// (checked against the widget positions under the printed Yes / No / N/A labels).
// Q7 record-count radio '7' states by widget position: '0' 0-250,000; '3' 250,001-500,000;
// '5' 500,001-1,000,000; '1' 1,000,001-2,500,000; '4' 2,500,001-5,000,000; '6' 5,000,001-10,000,000;
// '2' more than 10M (with the estimate in text field '29').
// Q10 frequency radio '9a': '1' Continuous, '3' Daily, '0' Weekly, '2' Monthly.
//
// Judgement calls:
// - 5a "previous 12 months" revenue is filled from revenue_last_fy (most recent fiscal year).
// - Q18 (field '14') is Yes when all employees get yearly security training; No only when they do
//   not AND phishing training is never or occasional. Otherwise left blank.
// - Q21 (field '17') covers the applicant OR its outsourced processor: N/A when no cards are taken;
//   Yes when the business is PCI compliant; No only when it is not AND processing is not outsourced.
//   (Not compliant but outsourced: left blank, since we do not know the processor's status.)
// - Q22 (field '18') is ONE-DIRECTIONAL: No only when the visitor said no incident, no privacy/security
//   claim and no published-content complaint in 3 years. A yes on our broader incident question
//   (which also counts plain system failures) leaves it blank for the visitor to decide.
// - 'Email 5' (Applicant Email) is filled with the application contact's email.
import type { FormMap, Question } from '../types'
import { check, fullAddress, s, state, text, yn } from './helpers'
import {
  corvus_backup_controls, corvus_data_access_controls, corvus_email_security_vendor, corvus_file_level_encryption,
  corvus_mdr_name, corvus_priv_controls,
} from './corvus_shared'

const YN = { yes: '0', no: '1' }
const YNNA = { yes: '0', no: '1', na: '2' }

const corvus_seg_used: Question = {
  id: 'corvus_seg_used', section: 'devices', type: 'yesno',
  label: 'Do you use an advanced email security product that tests links and attachments in a safe sandbox?',
  help: 'Often called a secure email gateway (SEG). Sandboxing means opening a link or attachment in an isolated test area first to see whether it is harmful. Other common features are protection against impersonation of executives and pulling a bad email back out of inboxes after delivery.',
}

const corvus_mfa_critical_apps: Question = {
  id: 'corvus_mfa_critical_apps', section: 'access', type: 'yesno',
  label: 'Is MFA required to sign in to all of your critical business applications?',
  help: 'Critical applications are the ones the business cannot run without, for example accounting, payroll, customer records or line-of-business software.',
}

const corvus_endpoint_types: Question = {
  id: 'corvus_endpoint_types', section: 'devices', type: 'multi',
  label: 'Which kinds of endpoint security do you have?',
  help: 'Pick every one that applies. Next-generation antivirus (NGAV) looks for suspicious behaviour, not just known viruses. EDR watches each computer continuously and can block and undo attacks. MDR is a service where an outside team watches and responds around the clock. XDR extends EDR to email, cloud and network in one tool.',
  choices: [
    { v: 'ngav', label: 'Next-generation antivirus (NGAV)' },
    { v: 'edr', label: 'Endpoint detection and response (EDR)' },
    { v: 'mdr', label: 'Managed detection and response (MDR)' },
    { v: 'xdr', label: 'Extended detection and response (XDR)' },
    { v: 'none', label: 'None of these' },
  ],
}

const corvus_ngav_product: Question = {
  id: 'corvus_ngav_product', section: 'devices', type: 'text',
  label: 'Next-generation antivirus product and vendor', showIf: { q: 'corvus_endpoint_types', has: 'ngav' },
}
const corvus_edr_product: Question = {
  id: 'corvus_edr_product', section: 'devices', type: 'text',
  label: 'EDR product and vendor', showIf: { q: 'corvus_endpoint_types', has: 'edr' },
}
const corvus_xdr_product: Question = {
  id: 'corvus_xdr_product', section: 'devices', type: 'text',
  label: 'XDR product and vendor', showIf: { q: 'corvus_endpoint_types', has: 'xdr' },
}

const corvus_pen_test_annual: Question = {
  id: 'corvus_pen_test_annual', section: 'devices', type: 'yesno',
  label: 'Is your network penetration-tested at least once a year?',
  help: 'A penetration test is a hired, authorised attempt to break in, done to find weaknesses before real attackers do. It is usually done by an outside firm.',
}

const corvus_media_rights: Question = {
  id: 'corvus_media_rights', section: 'people', type: 'yesno_na',
  label: 'When you publish images, music, video or text made by others, do you always get the rights or permission first?',
  help: 'For example licences for stock photos or music, or written consent from people shown. "Not applicable" if you never publish material made by others.',
}

export const corvus_smart_v32: FormMap = {
  id: 'corvus_smart_v32',
  carrier: "Corvus (Travelers)",
  title: "Smart Cyber Insurance Application",
  formNumber: "Version 3.2",
  edition: "09/2024",
  kind: 'new_business',
  sourceUrl: "https://help.corvusinsurance.com/hubfs/Corvus%20Smart%20Cyber%20Application.pdf",
  recognize: {
    sha256: ['fb587041084d9cb5aa9d5d13ad40c9eb8275395f48ccb7d3d7bbf231283f8982'],
    fieldSignature: ["5b", "3a", "6", "9", "10c", "12e", "16", "19"],
  },
  fillable: true,
  totalFields: 62,
  coverageNote: 'Signature and date are left for you. Question 22 is only filled when every answer is no; otherwise tick it yourself.',
  fills: [
    text('1', 'applicant_name'),
    fullAddress('2'),
    text('3a', 'website_domains'),
    text('3b', 'website_domains_additional'),
    text('5', 'industry'),                      // printed item 4, Nature of Business
    text('5a', 'revenue_last_fy', 'currency$'),
    text('5b', 'revenue_next_12m', 'currency$'),
    yn('6', 'has_subsidiaries', YN),
    text('6a', 'subsidiaries_list'),
    state('7', 'pii_record_count', [
      [{ range: [0, 250000] }, '0'],
      [{ range: [250001, 500000] }, '3'],
      [{ range: [500001, 1000000] }, '5'],
      [{ range: [1000001, 2500000] }, '1'],
      [{ range: [2500001, 5000000] }, '4'],
      [{ range: [5000001, 10000000] }, '6'],
      [{ range: [10000001, null] }, '2'],
    ]),
    { kind: 'text', f: '29', q: 'pii_record_count', fmt: 'number', when: { q: 'pii_record_count', range: [10000001, null] } },
    yn('8-1', 'biometric_data', YN),            // printed Q8
    yn('8a', 'email_filtering', YN),            // printed Q9
    yn('8b', 'corvus_seg_used', YN),            // printed Q9b
    { kind: 'text', f: '17b 3', q: 'corvus_email_security_vendor', when: { q: 'corvus_seg_used', eq: 'yes' } },
    yn('9', 'backups_exist', YN),               // printed Q10
    { kind: 'state', f: '9a', q: 'backup_frequency', map: { continuous: '1', daily: '3', weekly: '0', monthly: '2' } },  // 'less' clears
    // 10b
    check('Check Box 150', 'corvus_backup_controls', 'segmented'),
    check('Check Box 152', 'backup_separated', 'yes'),   // offline or air-gapped copy
    check('Check Box 147', 'corvus_backup_controls', 'cloud'),
    check('Check Box 146', 'corvus_backup_controls', 'not_domain_joined'),
    check('Check Box 151', 'backup_immutable', 'yes'),
    check('Check Box 148', 'corvus_backup_controls', 'unique_credentials'),
    check('9-6', 'corvus_backup_controls', { in: ['mfa_console', 'mfa_files'] }),  // "MFA required for access to backups"
    check('Check Box 149', 'corvus_backup_controls', 'geo_copies'),
    // 11
    yn('10a', 'mfa_remote_access', YNNA),
    yn('10b', 'mfa_privileged', YN),            // no N/A box on this line: N/A clears it
    yn('10c', 'mfa_email', YN),
    yn('10d', 'corvus_mfa_critical_apps', YN),
    // 12
    check('Check Box 198', 'corvus_priv_controls', 'separate_admin_accounts'),
    check('Check Box 199', 'corvus_priv_controls', 'password_vault'),
    check('Check Box 201', 'corvus_priv_controls', 'no_user_admin_rights'),
    check('Check Box 200', 'corvus_priv_controls', 'unique_local_admin'),
    // 13
    check('Check Box 167', 'corvus_endpoint_types', 'ngav'),
    check('Check Box 166', 'corvus_endpoint_types', 'edr'),
    check('Check Box 168', 'corvus_endpoint_types', 'mdr'),
    check('Check Box 169', 'corvus_endpoint_types', 'xdr'),
    { kind: 'text', f: '12b', q: 'corvus_ngav_product', when: { q: 'corvus_endpoint_types', has: 'ngav' } },
    { kind: 'text', f: '12c', q: 'corvus_edr_product', when: { q: 'corvus_endpoint_types', has: 'edr' } },
    { kind: 'text', f: '12d', q: 'corvus_mdr_name', when: { q: 'corvus_endpoint_types', has: 'mdr' } },
    { kind: 'text', f: '12e', q: 'corvus_xdr_product', when: { q: 'corvus_endpoint_types', has: 'xdr' } },
    // 14
    check('Check Box 180', 'corvus_data_access_controls', 'least_privilege'),
    check('Check Box 183', 'corvus_data_access_controls', 'segmentation'),
    check('Check Box 181', 'logging_monitoring', 'yes'),
    check('Check Box 185', 'corvus_data_access_controls', 'mfa_sensitive'),
    check('Check Box 182', 'corvus_file_level_encryption', 'yes'),
    check('Check Box 186', 'encryption_in_transit', 'yes'),
    // 15-24
    yn('24a', 'bcp_drp_plan', YN),
    yn('24b', 'bcp_drp_tested', YN),
    yn('25', 'ids_ips', YN),
    yn('26', 'corvus_pen_test_annual', YN),
    {
      kind: 'compute', f: '14', qs: ['security_training_annual', 'phishing_training_frequency'], out: 'state',
      fn: get => {
        const t = get('security_training_annual'), p = get('phishing_training_frequency')
        if (t === 'yes') return '0'
        if (t === 'no' && (p === 'never' || p === 'ad_hoc')) return '1'
        return null
      },
    },
    yn('15', 'fundstransfer_oob_verify', YN),
    yn('16', 'corvus_media_rights', YNNA),
    {
      kind: 'compute', f: '17', qs: ['collects_card_data', 'pci_compliant', 'outsource_payment_processing'], out: 'state',
      fn: get => {
        const cards = get('collects_card_data'), p = get('pci_compliant'), o = get('outsource_payment_processing')
        if (cards === 'no' || p === 'na') return '2'
        if (p === 'yes') return '0'
        if (p === 'no' && o === 'no') return '1'
        return null
      },
    },
    {
      kind: 'compute', f: '18', qs: ['cyber_incident_3y', 'claims_3y', 'media_complaints_3y'], out: 'state',
      fn: get => (get('cyber_incident_3y') === 'no' && get('claims_3y') === 'no' && get('media_complaints_3y') === 'no') ? '1' : null,
    },
    yn('19', 'known_circumstances', YN),
    yn('20', 'network_outage_6h', YN),
    text('Print 5', 'signer_name'),
    text('Title 5', 'signer_title'),
    text('Email 5', 'contact_email'),
  ],
  sheet: [
    s('1', 'applicant_name'),
    s('2', 'address_street'), s('2', 'address_city'), s('2', 'address_state'), s('2', 'address_zip'),
    s('3a', 'website_domains'), s('3b', 'website_domains_additional'),
    s('4', 'industry'),
    s('5a', 'revenue_last_fy', 'the form asks for the previous 12 months'), s('5b', 'revenue_next_12m'),
    s('6', 'has_subsidiaries'), s('6', 'subsidiaries_list', 'also attach an organization chart'),
    s('7', 'pii_record_count', 'tick the matching range; over 10 million, write the estimate'),
    s('8', 'biometric_data'),
    s('9', 'email_filtering'),
    s('9b', 'corvus_seg_used'), s('9b', 'corvus_email_security_vendor', 'only if 9b is yes'),
    s('10', 'backups_exist'), s('10', 'backup_frequency'),
    s('10b', 'backup_separated', 'offline or air-gapped copy'), s('10b', 'backup_immutable', 'immutable backups'),
    s('10b', 'corvus_backup_controls'),
    s('11a', 'mfa_remote_access'), s('11b', 'mfa_privileged'), s('11c', 'mfa_email'), s('11d', 'corvus_mfa_critical_apps'),
    s('12', 'corvus_priv_controls'),
    s('13', 'corvus_endpoint_types'),
    s('13', 'corvus_ngav_product'), s('13', 'corvus_edr_product'), s('13', 'corvus_mdr_name'), s('13', 'corvus_xdr_product'),
    s('14', 'corvus_data_access_controls'), s('14', 'logging_monitoring', 'logging and monitoring box'),
    s('14', 'corvus_file_level_encryption', 'encryption at rest (file level) box'),
    s('14', 'encryption_in_transit', 'data in transit box'),
    s('15', 'bcp_drp_plan'), s('15', 'bcp_drp_tested'),
    s('16', 'ids_ips'),
    s('17', 'corvus_pen_test_annual'),
    s('18', 'security_training_annual'), s('18', 'phishing_training_frequency', 'security OR phishing training for all employees, yearly'),
    s('19', 'fundstransfer_oob_verify'),
    s('20', 'corvus_media_rights'),
    s('21', 'collects_card_data'), s('21', 'pci_compliant'), s('21', 'outsource_payment_processing', 'your processor’s compliance counts too'),
    s('22', 'cyber_incident_3y', 'security or privacy incidents only'), s('22', 'claims_3y'), s('22', 'media_complaints_3y', 'media liability claims'),
    s('23', 'known_circumstances'),
    s('24', 'network_outage_6h'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'contact_email', 'applicant email'),
  ],
  extraQuestions: [
    corvus_seg_used, corvus_email_security_vendor, corvus_backup_controls, corvus_mfa_critical_apps, corvus_priv_controls,
    corvus_endpoint_types, corvus_ngav_product, corvus_edr_product, corvus_mdr_name, corvus_xdr_product,
    corvus_data_access_controls, corvus_file_level_encryption, corvus_pen_test_annual, corvus_media_rights,
  ],
}
