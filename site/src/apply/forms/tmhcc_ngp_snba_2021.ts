// Tokio Marine HCC - NetGuard Plus Cyber Liability Insurance Short Form Application
// Form NGP-SNBA, edition 1.2021. Field listing: research/pdf-fields/tmhcc-NGPSNBA-12021-netguard-plus-short-form.json
// Questions are on pp 1-4; pp 5-6 are a glossary with no fields.
//
// Fills 91 of 95 fields. Left blank on purpose: the fax number (we do not ask for one), the IT
// contact's signature line in section 5 ('IT_signature'), and the applicant's signature and
// signature date. The printed names next to both signature lines are filled.
//
// Field names are mostly descriptive; a few are not:
//   - 'revenues_two_years_ago' / 'two_fiscal_month' / 'two_fiscal_years' are the third revenue column.
//   - 'are_backups_encrypted1'..'8' are the eight "check all that apply" backup boxes of 7g(c), in
//     printed order (checked against widget positions); their on-states are leftovers from another
//     form ('local', 'network', 'tape', 'off site storage', 'cloud', 'other', 'cloud', 'other').
//   - 'remote_desktop_protocol_RDP' is 7c(1) "MFA on all remote access, including RDP".
//   - 4c radios export "No" as '0'; 7a/7b radios use capitalised 'Yes' / 'No'.
//
// Judgement calls:
//   - Remote access (7c) is worked out from remote_access_methods: "No remote access" and "Only
//     cloud apps" mean no. 7c(1) is only filled when there is remote access.
//   - 7a pre-screening uses email_filtering; the sandbox follow-up uses corvus_seg_used.
//   - 7e EDR with central monitoring of all endpoints: yes when edr_used and edr_all_endpoints are
//     both yes; no when either is no.
//   - 7g(b) restore time: "More than 3 days" fits two boxes and is left for the visitor.
//   - The third revenue column reuses bzl659_revenue_prior_fy (the fiscal year before the most
//     recent complete one).
//   - 9a(1) is yes when claims_3y OR media_complaints_3y is yes (the form's list covers both
//     privacy/security and content complaints), no when both are no.
//
// One-directional mappings (the other answer leaves the box for the visitor):
//   4b  attorney review AND confirmed compliance  <- biometric_legal_review "no" only
//   8a(1) finance staff training                  <- fundstransfer_training "yes" only (ours adds "yearly")
//   8a(2) other staff social-engineering training <- security_training_annual "yes" only
//   8b(3) separation of authority                 <- dual_approval_wire "yes" only
//   8b(4)/(5) call-back on known number           <- fundstransfer_oob_verify / vendor_bank_change_verify "no" only
//   9a(3),(4),(6) breach notice / extortion / cyber-attack losses <- cyber_incident_3y "no" only
import type { FormMap } from '../types'
import { s, state, text, yn } from './helpers'
import {
  EDR_OPTS_2021, NGAV_OPTIONS, T, ans, anyYes, backupBoxes, backupFreq, edrAll, edrDropdown, fyPart, gate, gateTri,
  legalForm, mfaProvider2021, noIfAllNo, radio, remoteAccess, rtoRadio, textToDropdown, wires,
  tmhcc_backup_malware_check, tmhcc_backup_restore_tested_6m, tmhcc_backup_sync_mfa, tmhcc_email_web_or_personal_device,
  tmhcc_fraud_loss_3y, tmhcc_it_security_designations, tmhcc_it_security_staff_count, tmhcc_it_staff_count,
  tmhcc_mfa_cloud_services, tmhcc_mfa_provider, tmhcc_mfa_provider_other, tmhcc_netsec_managed, tmhcc_network_outage_3y,
  tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor, tmhcc_privacy_regulator_3y, tmhcc_provider_outage_3y,
  tmhcc_provider_outage_3y_bi, tmhcc_security_comments, tmhcc_security_contact_title,
} from './tmhcc_shared'

const YN = { yes: 'yes', no: 'no' }
const YNcap = { yes: 'Yes', no: 'No' }

export const tmhcc_ngp_snba_2021: FormMap = {
  id: 'tmhcc_ngp_snba_2021',
  carrier: 'Tokio Marine HCC',
  title: 'NetGuard Plus Cyber Liability Insurance Short Form Application',
  formNumber: 'NGP-SNBA',
  edition: '1.2021',
  kind: 'new_business',
  sourceUrl: 'https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/NetGuard-Plus-Application_0-10M_March-2021_NGPSNBA-12021.pdf',
  recognize: {
    sha256: ['aabc6fcc7cee8cf7615d55f90196100b0cea0a682b8da96a949ba0bc7ef964b2'],
    fieldSignature: ['operation_nature', 'revenues_two_years_ago', 'applicant_network_security', 'IT_security_personnel',
      'delivery_to_the_end-user', 'systems_endpoints_NGAV', 'without_financial_accounting_responsibilities', 'incident_allegation'],
  },
  fillable: true,
  totalFields: 95,
  coverageNote: 'Signatures, the signature date and the fax number are left for you. Some yes/no boxes are only filled when your answers settle them; the rest are listed on the answer sheet.',
  extraQuestions: [
    T.current_fy_end, T.holds_private_info, T.records_paper, T.records_electronic, T.cloud_storage, T.cloud_provider,
    T.server_segregation, T.role_based_access, T.phishing_simulation, T.wire_transfers, T.wire_request_form,
    T.wire_written_authorization,
    tmhcc_security_contact_title, tmhcc_it_security_designations, tmhcc_netsec_managed, tmhcc_it_staff_count,
    tmhcc_it_security_staff_count, tmhcc_mfa_cloud_services, tmhcc_email_web_or_personal_device, tmhcc_mfa_provider,
    tmhcc_mfa_provider_other, tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor, tmhcc_backup_sync_mfa,
    tmhcc_backup_restore_tested_6m, tmhcc_backup_malware_check, tmhcc_security_comments, tmhcc_privacy_regulator_3y,
    tmhcc_network_outage_3y, tmhcc_fraud_loss_3y, tmhcc_provider_outage_3y, tmhcc_provider_outage_3y_bi,
  ],
  fills: [
    // 1. General information
    text('name', 'applicant_name'),
    text('address_1', 'address_street'),
    text('city', 'address_city'),
    text('state', 'address_state'),
    text('zip', 'address_zip'),
    text('phone', 'phone'),
    text('website', 'website_domains'),
    // 2. Form of business
    ...legalForm('legal_structure', 'legal_structure_other'),
    text('date_established', 'year_established', 'year'),
    text('operation_nature', 'business_description'),
    text('total_number_employees', 'employee_count', 'number'),
    // 3. Revenues
    fyPart('current_fiscal_month', 'month', 0), fyPart('current_fiscal_year', 'year', 0),
    fyPart('last_fiscal_month', 'month', 1), fyPart('last_fiscal_year', 'year', 1),
    fyPart('two_fiscal_month', 'month', 2), fyPart('two_fiscal_years', 'year', 2),
    text('annual_revenue_current_year', 'revenue_current_fy', 'currency'),
    text('revenues_one_year_ago', 'revenue_last_fy', 'currency'),
    text('revenues_two_years_ago', 'bzl659_revenue_prior_fy', 'currency'),
    // 4. Records
    yn('collect_sensitive_information', 'tmhcc_holds_private_info', YN),
    text('paper_records_count', 'tmhcc_records_paper', 'number'),
    text('electronic_records_count', 'tmhcc_records_electronic', 'number'),
    yn('collect_biometric_information', 'biometric_data', YN),
    yn('confirmed_compliance_laws', 'biometric_legal_review', { no: 'no' }),
    yn('credit_card_transactions', 'collects_card_data', { yes: 'yes', no: '0' }),
    yn('pci_dss_compliant', 'pci_compliant', { yes: 'yes', no: '0' }),
    // 5. IT department
    text('network_security_name', 'security_contact_name'),
    text('network_security_title', 'tmhcc_security_contact_title'),
    text('network_security_phone', 'security_contact_phone'),
    text('network_security_email', 'security_contact_email'),
    text('IT_security_designations', 'tmhcc_it_security_designations'),
    state('applicant_network_security', 'tmhcc_netsec_managed', [[{ eq: 'outsourced' }, 'outsourced'], [{ eq: 'inhouse' }, 'internally_in-house']]),
    text('IT_personnel', 'tmhcc_it_staff_count', 'number'),
    text('IT_security_personnel', 'tmhcc_it_security_staff_count', 'number'),
    text('IT_name', 'security_contact_name'),
    // 6. Information and network security controls
    yn('use_cloud_provider', 'tmhcc_cloud_storage', YN),
    text('cloud_provider_name', 'tmhcc_cloud_provider'),
    radio('use_MFA', ['tmhcc_cloud_storage', 'tmhcc_mfa_cloud_services'], gate('tmhcc_cloud_storage', 'yes', ans('tmhcc_mfa_cloud_services'))),
    yn('encrypt_sensitive_confidential', 'encryption_at_rest', YN),
    radio('segregation_servers', ['encryption_at_rest', 'tmhcc_server_segregation'], gate('encryption_at_rest', 'no', ans('tmhcc_server_segregation'))),
    radio('role_based_assignments', ['encryption_at_rest', 'tmhcc_role_based_access'], gate('encryption_at_rest', 'no', ans('tmhcc_role_based_access'))),
    // 7. Ransomware controls
    yn('malicious_attachments_links', 'email_filtering', YNcap),
    radio('delivery_to_the_end-user', ['email_filtering', 'corvus_seg_used'], gate('email_filtering', 'yes', ans('corvus_seg_used')), YNcap),
    yn('non_corporate_device', 'tmhcc_email_web_or_personal_device', YN),
    radio('enforce_MFA', ['tmhcc_email_web_or_personal_device', 'mfa_email'], gate('tmhcc_email_web_or_personal_device', 'yes', ans('mfa_email')), YNcap),
    radio('remote_access_to_your_network', ['remote_access_methods'], remoteAccess),
    radio('remote_desktop_protocol_RDP', ['remote_access_methods', 'mfa_remote_access'], gateTri(remoteAccess, ans('mfa_remote_access'))),
    ...mfaProvider2021('MFA provider', 'other_MFA_provider'),
    yn('systems_endpoints_NGAV', 'tmhcc_ngav_all_endpoints', YN),
    ...textToDropdown('NGAV provider', 'name_secure_provider_NGAV', 'tmhcc_ngav_vendor', NGAV_OPTIONS,
      ans('tmhcc_ngav_all_endpoints'), ['tmhcc_ngav_all_endpoints']),
    radio('systems_endpoints_EDR', ['edr_used', 'edr_all_endpoints'], edrAll),
    ...edrDropdown('EDR provider', 'other_EDR_provider', EDR_OPTS_2021),
    yn('MFA_to_protect', 'mfa_privileged', YN),
    yn('solution_for_critical_data', 'backups_exist', YN),
    backupFreq('how_frequently'),
    rtoRadio('malware_ransomware_network', { d0: '0-24', d1_3: '1-3' }),
    ...backupBoxes(),
    text('additional_comments_7', 'tmhcc_security_comments'),
    // 8. Phishing controls
    yn('with_financial_accounting_responsibilities', 'fundstransfer_training', { yes: 'yes' }),
    yn('without_financial_accounting_responsibilities', 'security_training_annual', { yes: 'yes' }),
    yn('include_phishing_simulation', 'tmhcc_phishing_simulation', YN),
    yn('send_receive_wire_transfers', 'tmhcc_wire_transfers', YN),
    wires('documentation_form', 'tmhcc_wire_request_form', YN),
    wires('wire_transfers', 'tmhcc_wire_written_authorization', YN),
    wires('authority_protocol', 'dual_approval_wire', { yes: 'yes' }),
    wires('confirming_protocol', 'fundstransfer_oob_verify', { no: 'no' }),
    wires('protocol_confirming_vendor', 'vendor_bank_change_verify', { no: 'no' }),
    // 9. Loss history (past 3 years)
    radio('complaints_written_demands', ['claims_3y', 'media_complaints_3y'], anyYes(['claims_3y', 'media_complaints_3y'])),
    yn('privacy_regulatory_proceedings', 'tmhcc_privacy_regulator_3y', YN),
    radio('breach_notification', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    radio('extortion_demand', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('network_outage', 'tmhcc_network_outage_3y', YN),
    radio('property_damage_business_interruption', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('telecomunication_phishing_fraud', 'tmhcc_fraud_loss_3y', YN),
    yn('incident_allegation', 'known_circumstances', YN),
    yn('provider_interruption_longer_than_4hours', 'tmhcc_provider_outage_3y', YN),
    radio('provider_interruption_longer_than_4hours_explain', ['tmhcc_provider_outage_3y', 'tmhcc_provider_outage_3y_bi'],
      gate('tmhcc_provider_outage_3y', 'yes', ans('tmhcc_provider_outage_3y_bi'))),
    // Signature block: printed name and title only.
    text('print_name', 'signer_name'),
    text('title', 'signer_title'),
  ],
  sheet: [
    s('1', 'applicant_name'), s('1', 'address_street'), s('1', 'address_city'), s('1', 'address_state'), s('1', 'address_zip'),
    s('1', 'phone'), s('1', 'website_domains'),
    s('2a', 'legal_form'), s('2b', 'year_established'), s('2c', 'business_description'), s('2d', 'employee_count'),
    s('2e', 'subsidiaries_list', 'attach a list: what each does, how related, % owned'),
    s('3', 'tmhcc_current_fy_end'), s('3', 'revenue_current_fy', 'current year (projected)'), s('3', 'revenue_last_fy', 'last fiscal year'),
    s('3', 'bzl659_revenue_prior_fy', 'two fiscal years ago'),
    s('4a', 'tmhcc_holds_private_info'), s('4a', 'tmhcc_records_paper'), s('4a', 'tmhcc_records_electronic'),
    s('4b', 'biometric_data'), s('4b', 'biometric_legal_review', 'form also asks that compliance with the law was confirmed'),
    s('4c', 'collects_card_data'), s('4c', 'pci_compliant'),
    s('5a', 'security_contact_name'), s('5a', 'tmhcc_security_contact_title'), s('5a', 'security_contact_phone'),
    s('5a', 'security_contact_email'), s('5a', 'tmhcc_it_security_designations'),
    s('5b', 'tmhcc_netsec_managed'), s('5c', 'tmhcc_it_staff_count'), s('5d', 'tmhcc_it_security_staff_count'),
    s('6a', 'tmhcc_cloud_storage'), s('6a', 'tmhcc_cloud_provider'), s('6b', 'tmhcc_mfa_cloud_services'),
    s('6c', 'encryption_at_rest'), s('6c(1)', 'tmhcc_server_segregation'), s('6c(2)', 'tmhcc_role_based_access'),
    s('7a', 'email_filtering', 'form: pre-screening email for malicious attachments and links'),
    s('7a', 'corvus_seg_used', 'form: sandbox testing of attachments before delivery'),
    s('7b', 'tmhcc_email_web_or_personal_device'), s('7b', 'mfa_email'),
    s('7c', 'remote_access_methods', 'form asks whether remote access to the network is allowed'),
    s('7c(1)', 'mfa_remote_access'), s('7c(1)', 'tmhcc_mfa_provider'), s('7c(1)', 'tmhcc_mfa_provider_other'),
    s('7d', 'tmhcc_ngav_all_endpoints'), s('7d', 'tmhcc_ngav_vendor'),
    s('7e', 'edr_used', 'form: EDR with central monitoring and logging'), s('7e', 'edr_all_endpoints'), s('7e', 'edr_vendor'),
    s('7f', 'mfa_privileged'),
    s('7g', 'backups_exist'), s('7g(a)', 'backup_frequency'), s('7g(b)', 'rto_hours'),
    s('7g(c)', 'backup_encrypted'), s('7g(c)', 'backup_separated'),
    s('7g(c)', 'corvus_backup_controls', 'separate logins for backups; MFA on backups'),
    s('7g(c)', 'bzl863_backup_sync'), s('7g(c)', 'tmhcc_backup_sync_mfa'),
    s('7g(c)', 'tmhcc_backup_restore_tested_6m'), s('7g(c)', 'tmhcc_backup_malware_check'),
    s('Comments', 'tmhcc_security_comments'),
    s('8a(1)', 'fundstransfer_training', 'form asks about staff with finance or accounting duties'),
    s('8a(2)', 'security_training_annual', 'form asks about social-engineering training for everyone else'),
    s('8a', 'tmhcc_phishing_simulation'),
    s('8b', 'tmhcc_wire_transfers'), s('8b(1)', 'tmhcc_wire_request_form'), s('8b(2)', 'tmhcc_wire_written_authorization'),
    s('8b(3)', 'dual_approval_wire', 'form asks about a separation-of-authority procedure'),
    s('8b(4)', 'fundstransfer_oob_verify', 'form asks for a phone call to a number already on file'),
    s('8b(5)', 'vendor_bank_change_verify', 'form also covers changes to contact details and mailing addresses, by phone'),
    s('9a(1)', 'claims_3y'), s('9a(1)', 'media_complaints_3y'),
    s('9a(2)', 'tmhcc_privacy_regulator_3y'),
    s('9a(3)', 'cyber_incident_3y', 'form: notified anyone of a breach'),
    s('9a(4)', 'cyber_incident_3y', 'form: extortion demand or threat'),
    s('9a(5)', 'tmhcc_network_outage_3y'),
    s('9a(6)', 'cyber_incident_3y', 'form: damage or business-interruption loss from a cyber attack'),
    s('9a(7)', 'tmhcc_fraud_loss_3y'),
    s('9b', 'known_circumstances'),
    s('9c', 'tmhcc_provider_outage_3y'), s('9c', 'tmhcc_provider_outage_3y_bi'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}
