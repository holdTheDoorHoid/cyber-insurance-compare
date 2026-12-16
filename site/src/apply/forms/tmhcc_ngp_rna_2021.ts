// Tokio Marine HCC - NetGuard Plus Cyber Liability Insurance Renewal Application
// Form NGP-RNA, edition 1.2021. Field listing: research/pdf-fields/tmhcc-NGPRNA-12021-netguard-plus-renewal.json
// Questions are on pp 1-5; pp 6-7 are a glossary with no fields.
//
// Fills 119 of 125 fields. Left blank on purpose: the fax number (not asked), the IT contact's
// signature line ('IT_signature'), the applicant's signature and date, and the "additional
// comments" boxes after sections 6 and 8 (our one security-comments answer goes in the box after
// section 7, the longest security section, so it is not printed three times).
//
// Field-name quirks: the street-address field is named 'address<soft hyphen>_1' (U+00AD); 2b's "No"
// button exports '6'; 6a's "No" button is lower-case 'no' while its "Yes" is 'Yes'; 6b uses 'Yes' /
// 'No'. 6c's four checkboxes (SPF, DKIM, DMARC, None of the above) carry leftover on-states
// ('off site storage', 'cloud', 'other', 'cloud'), as do the eight 8c backup boxes
// ('are_backups_encrypted1'..'8', in printed order). 'remote_desktop_protocol_RDP' is 7d(1) "MFA on
// all remote access, including RDP"; 'use_MFA' is 7b "MFA on cloud services".
//
// Judgement calls (in addition to those in tmhcc_ngp_snba_2021.ts):
//   - 6a external-email tagging: yes when bzl863_email_controls includes "tagging", no otherwise.
//   - 6e Office 365 / ATP add-on come from hfd_o365_addons.
//   - 7h PAM software from atbay_pam (any PAM tool = yes); 7l local admin rights for non-IT users from
//     atbay_workstation_admin ("every employee" = yes); 7q macros allowed by default is the
//     opposite of bzl863_macros_disabled; 7s SIEM from atbay_siem.
//   - 7m patch speed from patch_critical_timeframe: automatic -> 1-3 days, within a week -> 4-7 days,
//     within a month -> 8-30 days, longer -> one month or longer.
//   - 7n(segregated): yes when atbay_eol_mitigations includes "kept on a separate part of the network".
//
// One-directional mappings: as in tmhcc_teorna_2020.ts for 2d, 4b, 9a, 9b(3)-(5) and 10a(1),(3),(4),(6).
import type { Fill, FormMap } from '../types'
import { s, text, yn } from './helpers'
import {
  EDR_OPTS_2021, NGAV_OPTIONS, T, ans, backupBoxes, backupFreq, edrAll, edrDropdown, fyPart, gate, gateTri, invert,
  legalForm, many, mfaProvider2021, noElseExtra, noIfAllNo, one, radio, remoteAccess, rtoRadio, textToDropdown, wires,
  tmhcc_admin_monitoring, tmhcc_admin_monitoring_tool, tmhcc_app_isolation, tmhcc_app_isolation_vendor, tmhcc_asset_inventory,
  tmhcc_asset_inventory_tool, tmhcc_backup_malware_check, tmhcc_backup_restore_tested_6m, tmhcc_backup_sync_mfa,
  tmhcc_dns_provider, tmhcc_email_auth, tmhcc_email_web_or_personal_device, tmhcc_it_security_designations,
  tmhcc_it_security_staff_count, tmhcc_it_staff_count, tmhcc_mfa_cloud_services, tmhcc_mfa_provider, tmhcc_mfa_provider_other,
  tmhcc_netsec_managed, tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor, tmhcc_pam_vendor, tmhcc_powershell_practices,
  tmhcc_protective_dns, tmhcc_security_comments, tmhcc_security_contact_title, tmhcc_soc, tmhcc_soc_247, tmhcc_vuln_tool,
  tmhcc_vuln_tool_other, tmhcc_vuln_tool_vendor,
} from './tmhcc_shared'
import type { Tri } from './tmhcc_shared'

const YN = { yes: 'yes', no: 'no' }
const YNcap = { yes: 'Yes', no: 'No' }

const CONTAINMENT_OPTIONS = ['Apozy', 'Authentic8 Silo', 'BitDefender Brower Isolation', 'Cigloo Remote Browsing',
  'Curose Internet Isolation', 'CyberInc Isla', 'Cyberwall Garrison SAVI', 'Cylance Protect', 'Light Point Web',
  'Menlo Security Insolation Platform', 'Morphisec Endpoint Threat Prevention-Browser Based Attacks', 'Passages by Ntrepid',
  'Puffin Secure Browser', 'Randed AGU', 'Symantec Web Security Service (WSS) Web Isolation', 'WEBGAP Remote Browser']

/** Decision from a choice/multi answer: values listed in `yes` give yes, in `no` give no. */
const pick = (q: string, yes: string[], no: string[]): Tri => get => {
  const vs = many(get(q))
  if (vs.some(v => yes.includes(v))) return 'yes'
  if (vs.length && vs.every(v => no.includes(v))) return 'no'
  return null
}

/** One of the 6c sender-authentication boxes. */
const emailAuthBox = (f: string, value: string, on: string): Fill =>
  ({ kind: 'check', f, q: 'tmhcc_email_auth', when: { has: value }, on })

export const tmhcc_ngp_rna_2021: FormMap = {
  id: 'tmhcc_ngp_rna_2021',
  carrier: 'Tokio Marine HCC',
  title: 'NetGuard Plus Cyber Liability Insurance Renewal Application',
  formNumber: 'NGP-RNA',
  edition: '1.2021',
  kind: 'renewal',
  sourceUrl: 'https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/NetGuard-Plus-Application_10M-Renewal_March-2021_NGPRNA-12021.pdf',
  recognize: {
    sha256: ['fe10d4fb61cf51d0e9625371c556349814a935bbc5b3905ec002218a50308dd8'],
    fieldSignature: ['alert_outside_emails', 'advanced_threat_protection_add-on', 'software_CyberArk_BeyondTrust',
      'unusual_behavior_patterns', 'hardened_baseline_configuration', 'containment_name_provider', 'PowerShell_best_practices',
      'vulnerability_management_tool'],
  },
  fillable: true,
  totalFields: 125,
  coverageNote: 'Signatures, the signature date, the fax number and two of the three comment boxes are left for you. Some yes/no boxes are only filled when your answers settle them; the rest are listed on the answer sheet.',
  extraQuestions: [
    T.name_change_or_merger_12m, T.acquired_entities_12m, T.current_fy_end, T.security_controls_changed_12m,
    T.holds_private_info, T.records_paper, T.records_electronic, T.cloud_storage, T.cloud_provider, T.server_segregation,
    T.role_based_access, T.phishing_simulation, T.wire_transfers, T.wire_request_form, T.wire_written_authorization,
    T.privacy_regulator_12m, T.network_outage_12m, T.fraud_loss_12m, T.provider_outage_12m, T.provider_outage_bi,
    T.notified_all_12m,
    tmhcc_security_contact_title, tmhcc_it_security_designations, tmhcc_netsec_managed, tmhcc_it_staff_count,
    tmhcc_it_security_staff_count, tmhcc_mfa_cloud_services, tmhcc_email_web_or_personal_device, tmhcc_mfa_provider,
    tmhcc_mfa_provider_other, tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor, tmhcc_backup_sync_mfa,
    tmhcc_backup_restore_tested_6m, tmhcc_backup_malware_check, tmhcc_security_comments, tmhcc_email_auth, tmhcc_pam_vendor,
    tmhcc_admin_monitoring, tmhcc_admin_monitoring_tool, tmhcc_asset_inventory, tmhcc_asset_inventory_tool,
    tmhcc_protective_dns, tmhcc_dns_provider, tmhcc_app_isolation, tmhcc_app_isolation_vendor, tmhcc_powershell_practices,
    tmhcc_soc, tmhcc_soc_247, tmhcc_vuln_tool, tmhcc_vuln_tool_vendor, tmhcc_vuln_tool_other,
  ],
  fills: [
    // 1. General information
    text('name', 'applicant_name'),
    text('address­_1', 'address_street'),
    text('city', 'address_city'),
    text('state', 'address_state'),
    text('zip', 'address_zip'),
    text('phone_number', 'phone'),
    text('website', 'website_domains'),
    ...legalForm('legal_structure', 'legal_structure_other'),
    // 2. Required additional information
    text('total_number_employees', 'employee_count', 'number'),
    yn('merger_consolidation', 'tmhcc_name_change_or_merger_12m', { yes: 'yes', no: '6' }),
    yn('security_controls_changes', 'tmhcc_security_controls_changed_12m', YN),
    radio('acquired_subsidiaries', ['mna_12m', 'tmhcc_acquired_entities_12m'], noElseExtra('mna_12m', 'tmhcc_acquired_entities_12m')),
    // 3. Revenues
    fyPart('current_fiscal_month', 'month', 0), fyPart('current_fiscal_year', 'year', 0),
    fyPart('last_fiscal_month', 'month', 1), fyPart('last_fiscal_year', 'year', 1),
    text('annual_revenue_current_year', 'revenue_current_fy', 'currency'),
    text('revenues_one_year_ago', 'revenue_last_fy', 'currency'),
    // 4. Records
    yn('collect_sensitive_information', 'tmhcc_holds_private_info', YN),
    text('paper_records_count', 'tmhcc_records_paper', 'number'),
    text('electronic_records_count', 'tmhcc_records_electronic', 'number'),
    yn('collect_biometric_information', 'biometric_data', YN),
    yn('confirmed_compliance_laws', 'biometric_legal_review', { no: 'no' }),
    yn('credit_card_transactions', 'collects_card_data', YN),
    yn('PCI-DSS_Complaint', 'pci_compliant', YN),
    // 5. IT department
    text('network_security_responsible_name', 'security_contact_name'),
    text('network_security_responsible_title', 'tmhcc_security_contact_title'),
    text('network_security_responsible_phone', 'security_contact_phone'),
    text('network_security_responsible_email', 'security_contact_email'),
    text('IT_security_designations', 'tmhcc_it_security_designations'),
    { kind: 'state', f: 'applicant_network_security', q: 'tmhcc_netsec_managed', map: { outsourced: 'outsourced', inhouse: 'internally_in-house' } },
    text('IT_personnel', 'tmhcc_it_staff_count', 'number'),
    text('IT_security_personnel', 'tmhcc_it_security_staff_count', 'number'),
    text('IT_name', 'security_contact_name'),
    // 6. Email security controls
    { kind: 'compute', f: 'alert_outside_emails', qs: ['bzl863_email_controls'], out: 'state',
      fn: get => { const v = many(get('bzl863_email_controls')); return v.length ? (v.includes('tag_external') ? 'Yes' : 'no') : null } },
    yn('malicious_attachments_links', 'email_filtering', YNcap),
    radio('delivery_to_the_end-user', ['email_filtering', 'corvus_seg_used'], gate('email_filtering', 'yes', ans('corvus_seg_used')), YNcap),
    emailAuthBox('SPF', 'spf', 'off site storage'),
    emailAuthBox('DKIM', 'dkim', 'cloud'),
    emailAuthBox('DMARC', 'dmarc', 'other'),
    emailAuthBox('None of the above', 'none', 'cloud'),
    yn('non-corporate_device', 'tmhcc_email_web_or_personal_device', YN),
    radio('multifactor_authentication', ['tmhcc_email_web_or_personal_device', 'mfa_email'], gate('tmhcc_email_web_or_personal_device', 'yes', ans('mfa_email'))),
    radio('office_365', ['hfd_o365_addons'], pick('hfd_o365_addons', ['atp', 'mfa', 'atp_and_mfa', 'neither'], ['not_used'])),
    radio('advanced_threat_protection_add-on', ['hfd_o365_addons'], pick('hfd_o365_addons', ['atp', 'atp_and_mfa'], ['mfa', 'neither'])),
    // 7. Internal security controls
    yn('use_cloud_provider', 'tmhcc_cloud_storage', YN),
    text('name_cloud_provider', 'tmhcc_cloud_provider'),
    radio('use_MFA', ['tmhcc_cloud_storage', 'tmhcc_mfa_cloud_services'], gate('tmhcc_cloud_storage', 'yes', ans('tmhcc_mfa_cloud_services'))),
    yn('encrypt_sensitive_confidential', 'encryption_at_rest', YN),
    radio('segregation_servers', ['encryption_at_rest', 'tmhcc_server_segregation'], gate('encryption_at_rest', 'no', ans('tmhcc_server_segregation'))),
    radio('role_based_assignments', ['encryption_at_rest', 'tmhcc_role_based_access'], gate('encryption_at_rest', 'no', ans('tmhcc_role_based_access'))),
    radio('remote_access_to_your_network', ['remote_access_methods'], remoteAccess),
    radio('remote_desktop_protocol_RDP', ['remote_access_methods', 'mfa_remote_access'], gateTri(remoteAccess, ans('mfa_remote_access'))),
    ...mfaProvider2021('MFA provider', 'other_MFA_provider'),
    yn('system_endpoints_NGAV', 'tmhcc_ngav_all_endpoints', YN),
    ...textToDropdown('NGAV provider', 'name_ secure_provider_NGAV', 'tmhcc_ngav_vendor', NGAV_OPTIONS,
      ans('tmhcc_ngav_all_endpoints'), ['tmhcc_ngav_all_endpoints']),
    radio('system_endpoints_EDR', ['edr_used', 'edr_all_endpoints'], edrAll),
    ...edrDropdown('EDR provider', 'name_ secure_provider_EDR', EDR_OPTS_2021),
    yn('MFA_to_protect', 'mfa_privileged', YN),
    radio('software_CyberArk_BeyondTrust', ['atbay_pam'], pick('atbay_pam', ['credentials', 'credentials_and_monitoring'], ['none'])),
    text('account_management_software_name', 'tmhcc_pam_vendor'),
    yn('unusual_behavior_patterns', 'tmhcc_admin_monitoring', YN),
    text('unusual_behavior_patterns_name', 'tmhcc_admin_monitoring_tool'),
    yn('hardened_baseline_configuration', 'bzl863_hardened_baseline', YN),
    yn('hardware_assets_deployed', 'tmhcc_asset_inventory', YN),
    text('tool_used_for-this_purpose', 'tmhcc_asset_inventory_tool'),
    radio('rights_laptop_desktop', ['atbay_workstation_admin'], pick('atbay_workstation_admin', ['all_users'], ['it_only_shared', 'it_only_separate'])),
    { kind: 'compute', f: 'critical_patches', qs: ['patch_critical_timeframe'], out: 'state',
      fn: get => ({ automatic: '1-3 days', week: '4-7 days', month: '8-30 days', longer: 'one_moth_longer' } as Record<string, string>)[one(get('patch_critical_timeframe'))] ?? null },
    radio('end_support_software', ['eol_software'], ans('eol_software')),
    radio('segregated_network', ['eol_software', 'atbay_eol_mitigations'], gate('eol_software', 'yes', get => {
      const v = many(get('atbay_eol_mitigations')); return v.length ? (v.includes('segmented') ? 'yes' : 'no') : null })),
    yn('protective _DNS', 'tmhcc_protective_dns', YN),
    text('DNS_provider_name', 'tmhcc_dns_provider'),
    yn('technology_on-all_endpoints', 'tmhcc_app_isolation', YN),
    ...textToDropdown('containment_name_provider', 'isolation_containment_name_provider', 'tmhcc_app_isolation_vendor',
      CONTAINMENT_OPTIONS, ans('tmhcc_app_isolation'), ['tmhcc_app_isolation']),
    radio('Microsoft_Office_Macro', ['bzl863_macros_disabled'], invert(ans('bzl863_macros_disabled'))),
    yn('PowerShell_best_practices', 'tmhcc_powershell_practices', YN),
    radio('utilize_SIEM', ['atbay_siem'], pick('atbay_siem', ['yes_90_100', 'yes_75_90', 'yes_under_75'], ['no'])),
    yn('utilize_SOC', 'tmhcc_soc', YN),
    radio('monitored_24-7', ['tmhcc_soc', 'tmhcc_soc_247'], gate('tmhcc_soc', 'yes', ans('tmhcc_soc_247'))),
    yn('vulnerability_management_tool', 'tmhcc_vuln_tool', YN),
    { kind: 'select', f: 'tool_provider', q: 'tmhcc_vuln_tool_vendor',
      map: { rapid7: 'InsightVM/Rapid7', tenable: 'Nessus/Tenable', qualys: 'Qualys', other: 'Other' } },
    { kind: 'text', f: 'vulnerability_management_tool-name_provider', q: 'tmhcc_vuln_tool_other', when: { q: 'tmhcc_vuln_tool_vendor', eq: 'other' } },
    text('additional_comments7', 'tmhcc_security_comments'),
    // 8. Backup and recovery
    yn('solution_for_critical_data', 'backups_exist', YN),
    backupFreq('how_frequently'),
    rtoRadio('malware_ransomware_network', { d0: '0-24', d1_3: '1-3' }),
    ...backupBoxes(),
    // 9. Phishing controls
    yn('with_financial_accounting_responsibilities', 'fundstransfer_training', { yes: 'yes' }),
    yn('include_phishing_simulation', 'tmhcc_phishing_simulation', YN),
    yn('send_receive_wire_transfer', 'tmhcc_wire_transfers', YN),
    wires('documentation_form', 'tmhcc_wire_request_form', YN),
    wires('wire_transfers', 'tmhcc_wire_written_authorization', YN),
    wires('authority_protocol', 'dual_approval_wire', { yes: 'yes' }),
    wires('confirming_protocol', 'fundstransfer_oob_verify', { no: 'no' }),
    wires('protocol_confirming_vendor', 'vendor_bank_change_verify', { no: 'no' }),
    // 10. Loss history (past 12 months)
    radio('complaints_written_demands', ['claims_3y', 'media_complaints_3y'], noIfAllNo(['claims_3y', 'media_complaints_3y'])),
    yn('privacy_regulatory_proceedings', 'tmhcc_privacy_regulator_12m', YN),
    radio('breach_notification', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    radio('extortion_demand', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('network_outage', 'tmhcc_network_outage_12m', YN),
    radio('property_damage_business_interruption', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('telecomunication_phishing_fraud', 'tmhcc_fraud_loss_12m', YN),
    yn('provider_interruption_longer_than_4hrs', 'tmhcc_provider_outage_12m', YN),
    radio('provider_interruption_longer_than_4hrs_explain', ['tmhcc_provider_outage_12m', 'tmhcc_provider_outage_bi'],
      gate('tmhcc_provider_outage_12m', 'yes', ans('tmhcc_provider_outage_bi'))),
    yn('claims_reported_to_tokio_marine', 'tmhcc_notified_all_12m', { yes: 'yes', no: 'no', na: 'na' }),
    // Signature block: printed name and title only.
    text('print_name', 'signer_name'),
    text('title', 'signer_title'),
  ],
  sheet: [
    s('1', 'applicant_name'), s('1', 'address_street'), s('1', 'address_city'), s('1', 'address_state'), s('1', 'address_zip'),
    s('1', 'phone'), s('1', 'website_domains'), s('1', 'legal_form'),
    s('2a', 'employee_count'), s('2b', 'tmhcc_name_change_or_merger_12m'), s('2c', 'tmhcc_security_controls_changed_12m'),
    s('2d', 'mna_12m'), s('2d', 'tmhcc_acquired_entities_12m'),
    s('3', 'tmhcc_current_fy_end'), s('3', 'revenue_current_fy'), s('3', 'revenue_last_fy'),
    s('4a', 'tmhcc_holds_private_info'), s('4a', 'tmhcc_records_paper'), s('4a', 'tmhcc_records_electronic'),
    s('4b', 'biometric_data'), s('4b', 'biometric_legal_review', 'form also asks that compliance with the law was confirmed'),
    s('4c', 'collects_card_data'), s('4c', 'pci_compliant'),
    s('5a', 'security_contact_name'), s('5a', 'tmhcc_security_contact_title'), s('5a', 'security_contact_phone'),
    s('5a', 'security_contact_email'), s('5a', 'tmhcc_it_security_designations'),
    s('5b', 'tmhcc_netsec_managed'), s('5c', 'tmhcc_it_staff_count'), s('5d', 'tmhcc_it_security_staff_count'),
    s('6a', 'bzl863_email_controls', 'form asks whether emails from outside are tagged'),
    s('6b', 'email_filtering', 'form: pre-screening email for malicious attachments and links'),
    s('6b', 'corvus_seg_used', 'form: sandbox testing of attachments before delivery'),
    s('6c', 'tmhcc_email_auth'),
    s('6d', 'tmhcc_email_web_or_personal_device'), s('6d', 'mfa_email'),
    s('6e', 'hfd_o365_addons', 'form: uses Office 365, and its Advanced Threat Protection add-on'),
    s('7a', 'tmhcc_cloud_storage'), s('7a', 'tmhcc_cloud_provider'), s('7b', 'tmhcc_mfa_cloud_services'),
    s('7c', 'encryption_at_rest'), s('7c(1)', 'tmhcc_server_segregation'), s('7c(2)', 'tmhcc_role_based_access'),
    s('7d', 'remote_access_methods', 'form asks whether remote access to the network is allowed'),
    s('7d(1)', 'mfa_remote_access'), s('7d(1)', 'tmhcc_mfa_provider'), s('7d(1)', 'tmhcc_mfa_provider_other'),
    s('7e', 'tmhcc_ngav_all_endpoints'), s('7e', 'tmhcc_ngav_vendor'),
    s('7f', 'edr_used', 'form: EDR with central monitoring and logging'), s('7f', 'edr_all_endpoints'), s('7f', 'edr_vendor'),
    s('7g', 'mfa_privileged'),
    s('7h', 'atbay_pam'), s('7h', 'tmhcc_pam_vendor'),
    s('7i', 'tmhcc_admin_monitoring'), s('7i', 'tmhcc_admin_monitoring_tool'),
    s('7j', 'bzl863_hardened_baseline'),
    s('7k', 'tmhcc_asset_inventory'), s('7k', 'tmhcc_asset_inventory_tool'),
    s('7l', 'atbay_workstation_admin', 'form asks whether non-IT staff have admin rights on their own computer'),
    s('7m', 'patch_critical_timeframe', 'form asks about critical and high-severity patches'),
    s('7n', 'eol_software'), s('7n', 'atbay_eol_mitigations', 'form asks whether it is segregated from the network'),
    s('7o', 'tmhcc_protective_dns'), s('7o', 'tmhcc_dns_provider'),
    s('7p', 'tmhcc_app_isolation'), s('7p', 'tmhcc_app_isolation_vendor'),
    s('7q', 'bzl863_macros_disabled', 'form asks the opposite: can macros run by default?'),
    s('7r', 'tmhcc_powershell_practices'),
    s('7s', 'atbay_siem'), s('7t', 'tmhcc_soc'), s('7t', 'tmhcc_soc_247'),
    s('7u', 'tmhcc_vuln_tool'), s('7u', 'tmhcc_vuln_tool_vendor'), s('7u', 'tmhcc_vuln_tool_other'),
    s('Comments', 'tmhcc_security_comments'),
    s('8', 'backups_exist'), s('8a', 'backup_frequency'), s('8b', 'rto_hours'),
    s('8c', 'backup_encrypted'), s('8c', 'backup_separated'),
    s('8c', 'corvus_backup_controls', 'separate logins for backups; MFA on backups'),
    s('8c', 'bzl863_backup_sync'), s('8c', 'tmhcc_backup_sync_mfa'),
    s('8c', 'tmhcc_backup_restore_tested_6m'), s('8c', 'tmhcc_backup_malware_check'),
    s('9a', 'fundstransfer_training', 'form asks about staff with finance or accounting duties'), s('9a', 'tmhcc_phishing_simulation'),
    s('9b', 'tmhcc_wire_transfers'), s('9b(1)', 'tmhcc_wire_request_form'), s('9b(2)', 'tmhcc_wire_written_authorization'),
    s('9b(3)', 'dual_approval_wire', 'form asks about a separation-of-authority procedure'),
    s('9b(4)', 'fundstransfer_oob_verify', 'form asks for a phone call to a number already on file'),
    s('9b(5)', 'vendor_bank_change_verify', 'form also covers changes to contact details and mailing addresses, by phone'),
    s('10a(1)', 'claims_3y', 'form asks about the past 12 months'), s('10a(1)', 'media_complaints_3y', 'form asks about the past 12 months'),
    s('10a(2)', 'tmhcc_privacy_regulator_12m'),
    s('10a(3)', 'cyber_incident_3y', 'form: notified anyone of a breach, past 12 months'),
    s('10a(4)', 'cyber_incident_3y', 'form: extortion demand or threat, past 12 months'),
    s('10a(5)', 'tmhcc_network_outage_12m'),
    s('10a(6)', 'cyber_incident_3y', 'form: damage or business-interruption loss from a cyber attack, past 12 months'),
    s('10a(7)', 'tmhcc_fraud_loss_12m'),
    s('10b', 'tmhcc_provider_outage_12m'), s('10b', 'tmhcc_provider_outage_bi'),
    s('10c', 'tmhcc_notified_all_12m'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}
