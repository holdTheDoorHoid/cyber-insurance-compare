// Tokio Marine HCC - NetGuard Plus Cyber Liability Insurance Renewal Application
// Form NGP-RNA, edition 10.2020. Field listing: research/pdf-fields/tmhcc-NGPRNA-102020-netguard-plus-renewal.json
// Questions are on pp 1-3. The layout is close to the TechGuard renewal (tmhcc_teorna_2020.ts) and
// uses the same question set where the wording matches.
//
// Fills 73 of 76 fields. Left blank on purpose: the fax number (not asked) and the signature and
// signature date. The printed name and title are filled. The form prints "Total number of
// employees" (2a) but has no field for it; it is on the answer sheet.
//
// Field-name quirks: 'paper_records_counts' is the ELECTRONIC records box (checked by position);
// 2b's "No" exports '6'; 4b and 6g(4)(a)/(b) export "No" as '2'; 5e exports "No" as '0';
// 'phishing_simulation' lists its "No" button first. 6g(4)(a) "physically disconnected" is
// 'disconnected_from_your_network' and (b) "segregated with 2-factor access" is
// 'malware_ransomware_attack' (by position).
//
// Judgement calls:
//   - Remote access (6a) is worked out from remote_access_methods ("No remote access" and "Only
//     cloud apps" mean no); 6a(1) and 6a(2) are only filled when there is remote access.
//   - 6b RDP/RDG disabled and "RDP protected by MFA" come from hfd_rdp_protection (one answer):
//     "turned off" = disabled; "requires MFA" = protected; "none of these" = not protected; the other
//     protections leave the MFA box for the visitor.
//   - 6e "EDR or NGAV on all endpoints": yes when EDR is on all endpoints or NGAV is; no when neither.
//     The provider line lists the EDR products, or the NGAV product when there is no EDR.
//   - 6g(4)(a) physically disconnected: yes when atbay_backup_storage includes "offline / air-gapped".
//     6g(4)(b) segregated with MFA: yes when backups are separated (backup_separated) and
//     corvus_backup_controls includes an MFA safeguard; no when it includes neither MFA safeguard.
//
// One-directional mappings: as in tmhcc_teorna_2020.ts (2d, 4b, 6f, 7a, 7b(3)-(5), 8a(1),(3),(4),(6)).
import type { FormMap } from '../types'
import { s, state, text, yn } from './helpers'
import {
  EDR_LABELS, T, ans, backupFreq, fyPart, gate, gateTri, legalForm, many, noElseExtra, noIfAllNo, one, radio, remoteAccess,
  rtoRadio, wires,
  tmhcc_ip_allowlist_remote, tmhcc_mfa_cloud_services, tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor,
} from './tmhcc_shared'
import type { Tri } from './tmhcc_shared'

const YN = { yes: 'yes', no: 'no' }
const YN2 = { yes: 'yes', no: '2' }

/** EDR on every endpoint, or NGAV on every endpoint. */
const edrOrNgav: Tri = get => {
  const u = one(get('edr_used')), all = one(get('edr_all_endpoints')), ngav = one(get('tmhcc_ngav_all_endpoints'))
  if ((u === 'yes' && all === 'yes') || ngav === 'yes') return 'yes'
  if ((u === 'no' || all === 'no') && ngav === 'no') return 'no'
  return null
}

const rdpDisabled: Tri = get => {
  const v = one(get('hfd_rdp_protection'))
  if (!v || v === 'see_comments') return null
  return v === 'disabled' ? 'yes' : 'no'
}

export const tmhcc_ngp_rna_2020: FormMap = {
  id: 'tmhcc_ngp_rna_2020',
  carrier: 'Tokio Marine HCC',
  title: 'NetGuard Plus Cyber Liability Insurance Renewal Application',
  formNumber: 'NGP-RNA',
  edition: '10.2020',
  kind: 'renewal',
  sourceUrl: 'https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/NetGuard-Plus-Renewal-Application_NGPRNA-102020.pdf',
  recognize: {
    sha256: ['185b896b8a6aec6d020b433fe52448c4b02cde758f55dd62698d83990bdcfde0'],
    fieldSignature: ['primary_contact_name', 'platform_security', '2-factor_authentication_to_secure', 'remote_access_connections',
      'disabled_rdp_rdg_on_all_systems', '2-factor_authentication_network_administrator_accounts',
      'disconnected_from_your_network', 'cyber_crime_losses'],
  },
  fillable: true,
  totalFields: 76,
  coverageNote: 'Signature, date and fax number are left for you. Some yes/no boxes are only filled when your answers settle them; the rest are listed on the answer sheet.',
  extraQuestions: [
    T.name_change_or_merger_12m, T.acquired_entities_12m, T.current_fy_end, T.security_controls_changed_12m,
    T.holds_private_info, T.records_paper, T.records_electronic, T.cloud_storage, T.cloud_provider, T.server_segregation,
    T.role_based_access, T.email_filter_addon, T.email_filter_vendor, T.backup_type, T.backup_type_other, T.backup_provider,
    T.phishing_simulation, T.wire_transfers, T.wire_request_form, T.wire_written_authorization, T.privacy_regulator_12m,
    T.network_outage_12m, T.fraud_loss_12m, T.provider_outage_12m, T.provider_outage_bi, T.notified_all_12m,
    tmhcc_mfa_cloud_services, tmhcc_ip_allowlist_remote, tmhcc_ngav_all_endpoints, tmhcc_ngav_vendor,
  ],
  fills: [
    // 1. General information
    text('name', 'applicant_name'),
    text('address_1', 'address_street'),
    text('phone', 'phone'),
    text('city', 'address_city'),
    text('state', 'address_state'),
    text('zip', 'address_zip'),
    text('website', 'website_domains'),
    text('primary_contact_name', 'contact_name'),
    text('email', 'contact_email'),
    ...legalForm('legal_structure', 'legal_structure_other'),
    // 2. Required additional information
    yn('merger_consolidation', 'tmhcc_name_change_or_merger_12m', { yes: 'yes', no: '6' }),
    yn('security_controls_changes', 'tmhcc_security_controls_changed_12m', YN),
    radio('acquired_subsidiaries', ['mna_12m', 'tmhcc_acquired_entities_12m'], noElseExtra('mna_12m', 'tmhcc_acquired_entities_12m')),
    // 3. Revenues
    fyPart('current_fiscal_month', 'month', 0), fyPart('current_fiscal_year', 'year', 0),
    fyPart('last_fiscal_month', 'month', 1), fyPart('last_fiscal_year', 'year', 1),
    text('annual_revenues_current_year', 'revenue_current_fy', 'currency'),
    text('revenues_one_year_ago', 'revenue_last_fy', 'currency'),
    // 4. Records
    yn('collect_sensitive_information', 'tmhcc_holds_private_info', YN),
    text('paper_records_count', 'tmhcc_records_paper', 'number'),
    text('paper_records_counts', 'tmhcc_records_electronic', 'number'),
    yn('collect_biometric_information', 'biometric_data', YN2),
    yn('confirmed_compliance_laws', 'biometric_legal_review', { no: 'no' }),
    // 5. Information and network security controls
    radio('platform_security', ['antivirus', 'firewall'], get => {
      const a = one(get('antivirus')), b = one(get('firewall'))
      if (a === 'yes' && b === 'yes') return 'yes'
      if (a === 'no' || b === 'no') return 'no'
      return null
    }),
    yn('use_cloud_provider', 'tmhcc_cloud_storage', YN),
    text('name_cloud_provider', 'tmhcc_cloud_provider'),
    radio('2-factor_authentication_to_secure', ['tmhcc_cloud_storage', 'tmhcc_mfa_cloud_services'],
      gate('tmhcc_cloud_storage', 'yes', ans('tmhcc_mfa_cloud_services'))),
    yn('encrypt_sensitive_confidential', 'encryption_at_rest', YN),
    radio('segregation_servers', ['encryption_at_rest', 'tmhcc_server_segregation'], gate('encryption_at_rest', 'no', ans('tmhcc_server_segregation'))),
    radio('role_based_assignments', ['encryption_at_rest', 'tmhcc_role_based_access'], gate('encryption_at_rest', 'no', ans('tmhcc_role_based_access'))),
    yn('credit_card_transactions', 'collects_card_data', { yes: 'yes', no: '0' }),
    yn('pci_dss_compliant', 'pci_compliant', { yes: 'yes', no: '0' }),
    // 6. Ransomware controls
    radio('remote_access_to_your_network', ['remote_access_methods'], remoteAccess),
    radio('2-factor_authentication_network', ['remote_access_methods', 'mfa_remote_access'], gateTri(remoteAccess, ans('mfa_remote_access'))),
    radio('remote_access_connections', ['remote_access_methods', 'tmhcc_ip_allowlist_remote'], gateTri(remoteAccess, ans('tmhcc_ip_allowlist_remote'))),
    radio('disabled_rdp_rdg_on_all_systems', ['hfd_rdp_protection'], rdpDisabled),
    radio('protected_by_two_factor_authentication', ['hfd_rdp_protection'], get => {
      const v = one(get('hfd_rdp_protection'))
      return v === 'mfa' ? 'yes' : v === 'none' ? 'no' : null
    }),
    yn('2-factor_authentication_network_administrator_accounts', 'mfa_privileged', YN),
    yn('2-factor_authentication_email_accounts', 'mfa_email', YN),
    radio('system_endpoints', ['edr_used', 'edr_all_endpoints', 'tmhcc_ngav_all_endpoints'], edrOrNgav),
    { kind: 'compute', f: 'name_ secure_provider', qs: ['edr_used', 'edr_vendor', 'edr_other', 'tmhcc_ngav_all_endpoints', 'tmhcc_ngav_vendor'], out: 'text',
      fn: get => {
        const labels: string[] = []
        if (one(get('edr_used')) === 'yes') {
          const picked = many(get('edr_vendor'))
          labels.push(...picked.filter(x => x !== 'other').map(x => EDR_LABELS[x] ?? x))
          const other = one(get('edr_other'))
          if (picked.includes('other') && other) labels.push(other)
        }
        if (!labels.length && one(get('tmhcc_ngav_all_endpoints')) === 'yes' && one(get('tmhcc_ngav_vendor'))) labels.push(one(get('tmhcc_ngav_vendor')))
        return labels.length ? labels.join(', ') : null
      } },
    radio('email_filtering_solution', ['email_filtering', 'tmhcc_email_filter_addon'], noElseExtra('email_filtering', 'tmhcc_email_filter_addon')),
    text('name_filtering _provider', 'tmhcc_email_filter_vendor'),
    yn('solution_for_critical_data', 'backups_exist', YN),
    backupFreq('how_frequently'),
    state('best_describe_backup_solution', 'tmhcc_backup_type', [
      [{ eq: 'local' }, 'local backup'], [{ eq: 'network_drive' }, 'network drive'], [{ eq: 'tape' }, 'tape backup'],
      [{ eq: 'offsite' }, 'off site storage'], [{ eq: 'cloud' }, 'cloud backup'], [{ eq: 'other' }, 'other'],
    ]),
    { kind: 'text', f: 'backup_other_name', q: 'tmhcc_backup_type_other', when: { q: 'tmhcc_backup_type', eq: 'other' } },
    text('list_backup_provider', 'tmhcc_backup_provider'),
    radio('disconnected_from_your_network', ['atbay_backup_storage'], get => {
      const v = many(get('atbay_backup_storage'))
      if (!v.length || (v.length === 1 && v[0] === 'unknown')) return null
      return v.includes('air_gapped') ? 'yes' : 'no'
    }, YN2),
    radio('malware_ransomware_attack', ['backup_separated', 'corvus_backup_controls'], get => {
      const v = many(get('corvus_backup_controls'))
      if (!v.length) return null
      const mfa = v.includes('mfa_console') || v.includes('mfa_files')
      if (!mfa) return 'no'
      return one(get('backup_separated')) === 'yes' ? 'yes' : null
    }, YN2),
    rtoRadio('malware_ransomware_network', { d0: '0-24', d1_3: '1-3' }),
    // 7. Phishing controls
    yn('social_engineering_training', 'fundstransfer_training', { yes: 'yes' }),
    yn('phishing_simulation', 'tmhcc_phishing_simulation', YN),
    yn('send_receive_wire_transfer', 'tmhcc_wire_transfers', YN),
    wires('documentation_form', 'tmhcc_wire_request_form', YN),
    wires('wire_transfers', 'tmhcc_wire_written_authorization', YN),
    wires('authority_protocol', 'dual_approval_wire', { yes: 'yes' }),
    wires('confirming_protocol', 'fundstransfer_oob_verify', { no: 'no' }),
    wires('protocol_confirming_vendor', 'vendor_bank_change_verify', { no: 'no' }),
    // 8. Loss history (past 12 months)
    radio('complaints_written_demands', ['claims_3y', 'media_complaints_3y'], noIfAllNo(['claims_3y', 'media_complaints_3y'])),
    yn('privacy_regulatory_proceedings', 'tmhcc_privacy_regulator_12m', YN),
    radio('breach_notification', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    radio('extortion_demand', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('network_outage', 'tmhcc_network_outage_12m', YN),
    radio('property_damage_business_interruption', ['cyber_incident_3y'], noIfAllNo(['cyber_incident_3y'])),
    yn('cyber_crime_losses', 'tmhcc_fraud_loss_12m', YN),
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
    s('1', 'phone'), s('1', 'website_domains'), s('1', 'contact_name'), s('1', 'contact_email'), s('1', 'legal_form'),
    s('2a', 'employee_count', 'the form has no box for this; write it in'),
    s('2b', 'tmhcc_name_change_or_merger_12m'), s('2c', 'tmhcc_security_controls_changed_12m'),
    s('2d', 'mna_12m'), s('2d', 'tmhcc_acquired_entities_12m'),
    s('3', 'tmhcc_current_fy_end'), s('3', 'revenue_current_fy'), s('3', 'revenue_last_fy'),
    s('4a', 'tmhcc_holds_private_info'), s('4a', 'tmhcc_records_paper'), s('4a', 'tmhcc_records_electronic'),
    s('4b', 'biometric_data'), s('4b', 'biometric_legal_review', 'form also asks that compliance with the law was confirmed'),
    s('5a', 'antivirus'), s('5a', 'firewall'),
    s('5b', 'tmhcc_cloud_storage'), s('5b', 'tmhcc_cloud_provider'), s('5c', 'tmhcc_mfa_cloud_services'),
    s('5d', 'encryption_at_rest'), s('5d(1)', 'tmhcc_server_segregation'), s('5d(2)', 'tmhcc_role_based_access'),
    s('5e', 'collects_card_data'), s('5e', 'pci_compliant'),
    s('6a', 'remote_access_methods', 'form asks whether remote access to the network is allowed'),
    s('6a(1)', 'mfa_remote_access'), s('6a(2)', 'tmhcc_ip_allowlist_remote'),
    s('6b', 'hfd_rdp_protection', 'form: RDP/RDG turned off everywhere; if not, protected by MFA?'),
    s('6c', 'mfa_privileged'), s('6d', 'mfa_email'),
    s('6e', 'edr_used'), s('6e', 'edr_all_endpoints'), s('6e', 'edr_vendor'),
    s('6e', 'tmhcc_ngav_all_endpoints', 'form accepts EDR or NGAV'), s('6e', 'tmhcc_ngav_vendor'),
    s('6f', 'email_filtering'), s('6f', 'tmhcc_email_filter_addon'), s('6f', 'tmhcc_email_filter_vendor'),
    s('6g', 'backups_exist'), s('6g(1)', 'backup_frequency'), s('6g(2)', 'tmhcc_backup_type'), s('6g(2)', 'tmhcc_backup_type_other'),
    s('6g(3)', 'tmhcc_backup_provider'),
    s('6g(4)(a)', 'atbay_backup_storage', 'form asks whether backups are physically disconnected'),
    s('6g(4)(b)', 'backup_separated'), s('6g(4)(b)', 'corvus_backup_controls', 'form asks for segregation with MFA access'),
    s('6g(5)', 'rto_hours'),
    s('7a', 'fundstransfer_training', 'form asks about staff with finance or accounting duties'), s('7a', 'tmhcc_phishing_simulation'),
    s('7b', 'tmhcc_wire_transfers'), s('7b(1)', 'tmhcc_wire_request_form'), s('7b(2)', 'tmhcc_wire_written_authorization'),
    s('7b(3)', 'dual_approval_wire', 'form asks about a separation-of-authority procedure'),
    s('7b(4)', 'fundstransfer_oob_verify', 'form asks for a phone call to a number already on file'),
    s('7b(5)', 'vendor_bank_change_verify', 'form also covers changes to contact details and mailing addresses, by phone'),
    s('8a(1)', 'claims_3y', 'form asks about the past 12 months'), s('8a(1)', 'media_complaints_3y', 'form asks about the past 12 months'),
    s('8a(2)', 'tmhcc_privacy_regulator_12m'),
    s('8a(3)', 'cyber_incident_3y', 'form: notified anyone of a breach, past 12 months'),
    s('8a(4)', 'cyber_incident_3y', 'form: extortion demand or threat, past 12 months'),
    s('8a(5)', 'tmhcc_network_outage_12m'),
    s('8a(6)', 'cyber_incident_3y', 'form: damage or business-interruption loss from a cyber attack, past 12 months'),
    s('8a(7)', 'tmhcc_fraud_loss_12m'),
    s('8b', 'tmhcc_provider_outage_12m'), s('8b', 'tmhcc_provider_outage_bi'),
    s('8c', 'tmhcc_notified_all_12m'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
  ],
}
