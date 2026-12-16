// Travelers - CyberRisk Renewal Application (long form)
// Form CYB-14202, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14202-cyberrisk-renewal-long.json
//
// The renewal twin of CYB-14102: the same underwriting questions, renumbered (14102's 1-15 are
// 4-18 here), with an expiring policy number, "any changes to limits or retentions?" (1), "known
// circumstances, for increased limits only" (2) and no loss-history or current-coverage section.
// Every mapping, and every extra question, is the one travelers_14102.ts uses (shared via trvQ), so
// the mapping notes in that file's header apply here unchanged.
//
// Fills 114 of 153 fields. Left blank on purpose:
// - signatures: the electronic-signature checkbox, the authorized representative's signature and
//   date, and the producer name/signature, licence number and date (5 + 1 fields);
// - the per-coverage "Limit Requested / Retention Requested" table under Q1 (16 coverage parts x 2 =
//   32 fields). We only ask for one overall limit (written to "Aggregate Limit Requested", Q3) and one
//   retention; how those split across coverage parts is for the visitor and their agent;
// - "RequestedTerms", an unlabelled free-text line under Q1.
//
// Judgement calls specific to the renewal form:
// - 1 <- trv_renewal_change_terms (the extra CYB-14203 asks).
// - 2 asks about known circumstances "solely with respect to increased limits"; mapped to
//   known_circumstances as CYB-14203 does.
// - 3 (aggregate limit requested) <- limit_requested, written whatever 1 says: the form asks for it
//   unconditionally.
import type { Fill, FormMap, Question } from '../types'
import { check, s, sHas, state, text, yn, ynna } from './helpers'
import { header, signoff, trvQ } from './travelers_shared'

const OUTSOURCED: Array<[string, string, string, string]> = [
  ['data_backup', 'Data backup', 'DataBackUp', 'DataBackUp-Provider'],
  ['payment_processing', 'Payment processing', 'PaymentProcessing', 'PaymentProcessing-Provider'],
  ['data_center_hosting', 'Data centre hosting', 'DataCenterHosting', 'DataCenterHosting-Provider'],
  ['physical_security', 'Physical security', 'PhysicalSecurity', 'PhysicalSecurity-Provider'],
  ['it_infrastructure', 'IT infrastructure', 'ITInfrastructure', 'ITInfrastructure-Provider'],
  ['software_development', 'Software development', 'SoftwareDevelopment', 'SoftwareDevelopment-Provider'],
  ['it_security', 'IT security', 'ITSecurity', 'ITSecurity-Provider'],
  ['customer_marketing', 'Customer marketing', 'CustomerMarketing', 'CustomerMarketing-Provider'],
  ['web_hosting', 'Web hosting', 'Webhosting', 'Webhosting-Provider'],
  ['data_processing', 'Data processing', 'DataProcessing', 'DataProcessing-Provider'],
]

const EXTRA_IDS = [
  'trv_renewal_change_terms',
  'trv_pci_assessment_12m', 'trv_collects_hr_data', 'trv_hipaa_covered', 'trv_gdpr_subject', 'trv_gdpr_compliant',
  'trv_privacy_controls', 'trv_patch_automated', 'trv_ids_ips_kind', 'trv_dlp', 'trv_backup_automated',
  'trv_pen_test_annual', 'trv_pen_test_third_party', 'trv_net_assessment_annual', 'trv_net_assessment_third_party',
  'trv_password_complexity', 'trv_card_p2pe', 'trv_card_tokenized', 'trv_card_emv', 'trv_media_coverage_wanted',
  'trv_media_ip_program', 'trv_media_allegation_response', 'trv_plans_tested', 'trv_vendor_controls',
  'trv_outsourced_services', ...OUTSOURCED.map(([v]) => `trv_provider_${v}`),
  'trv_hosting_outage_impact', 'trv_hosting_alternative', 'trv_payment_alt', 'trv_payment_alt_details',
]
const extras: Question[] = EXTRA_IDS.map(trvQ)

/** Box ticked Yes when a multi includes `v`, No when the multi is answered without it. */
const multiYn = (f: string, q: string, v: string): Fill => state(f, q, [[{ has: v }, 'Yes'], [{ answered: true }, 'No']])
const GI = 'General information'
const str = (v: unknown) => (typeof v === 'string' ? v : '')

export const travelers_14202: FormMap = {
  id: 'travelers_14202',
  carrier: 'Travelers',
  title: 'CyberRisk Renewal Application',
  formNumber: 'CYB-14202',
  edition: 'Ed. 01-19',
  kind: 'renewal',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14202.pdf/ae2148d463c911ee959276f195a9a139',
  recognize: {
    sha256: ['d20cf0891048c964c922d07e8cb8853a02b910ac7e0bd23d7ca7c6a5e52f7978'],
    fieldSignature: ['1CB-ApplicantDesire', 'ExpiringPolicyNumber', '4aiiiCB-Level', '10iCB-BulkSensativeData',
      '17fCB-HoldHarmless', '18bCB-Paymentprocessing', 'a.OrganizationUnavaiable', 'ReputationHarmRetention'],
  },
  fillable: true,
  totalFields: 153,
  coverageNote: 'Signature, signature date and the agent’s section are left blank. The per-coverage limit and retention table is also left blank; only the overall limit is filled.',
  fills: [
    ...header(),
    text('ApplicantWebsite', 'website_domains'),
    text('ExpiringPolicyNumber', 'expiring_policy_number'),
    text('YearEstablished', 'year_established', 'year'),
    text('NAICSCd', 'naics'),
    text('TotalAssets', 'total_assets', 'currency'),
    text('AnnualRevenue', 'revenue_last_fy', 'currency'),
    check('EntityTypePrivate', 'entity_type', 'private'),
    check('EntityTypeNonProfit', 'entity_type', 'nonprofit'),
    check('EntityTypeFI', 'entity_type', 'financial_institution'),
    check('EntityTypePubliclyTraded', 'entity_type', 'public'),
    check('EntityTypeFranchisor', 'entity_type', 'franchisor'),
    check('EntityTypeHomeowner', 'entity_type', 'hoa'),
    // 1-3. Requested terms
    yn('1CB-ApplicantDesire', 'trv_renewal_change_terms'),
    yn('2CB-IncreasedLimits', 'known_circumstances'),
    text('AggregateLimitRequested', 'limit_requested', 'currency'),
    // 4. Data inventory
    yn('4aCB-CreditDebitCardData', 'collects_card_data'),
    yn('4aiCB-Compliant', 'pci_compliant'),
    text('CreditCardTransactions', 'card_txn_volume', 'number'),
    { kind: 'state', f: '4aiiiCB-Level', q: 'pci_level', map: { '1': '1', '2': '2', '3': '3', '4': '4' } }, // "don't know" clears
    yn('4aiiiCB-PCI', 'trv_pci_assessment_12m'), // printed as 4a(iv)
    yn('4bCB-MedicalInformation', 'collects_phi'),
    yn('4cCB-SSNumbers', 'collects_ssn'),
    yn('4dCB-HRInformation', 'trv_collects_hr_data'),
    // 5. Number of people (bands)
    state('NumberofUniqueIndividualsCB', 'pii_record_count', [
      [{ range: [null, 99999] }, 'Fewer'],
      [{ range: [100000, 250000] }, '00,000 - 250,000'],
      [{ range: [250001, 500000] }, '250,001 - 500,000'],
      [{ range: [500001, 1000000] }, '500,001 - 1,000,000'],
      [{ range: [1000001, 2500000] }, '1,000,001 - 2,500,000'],
      [{ range: [2500001, 5000000] }, '2,500,001 - 5,000,000'],
      [{ range: [5000001, null] }, '5,000,000'],
    ]),
    // 6. Encryption
    ynna('6aCB-Database', 'encryption_at_rest'),
    ynna('6bCB-Transit', 'encryption_in_transit'),
    ynna('6cCB-Mobile', 'encryption_mobile'),
    ynna('6dCB-EmployeeOwned', 'encryption_employee_devices'),
    ynna('6eCB-ThirdParty', 'encryption_third_party'),
    // 7-8. HIPAA, GDPR
    yn('7CB-HealthcareProvider', 'trv_hipaa_covered'),
    yn('7CB-HealthcareProviderYes', 'hipaa_compliant'),
    yn('8CB-DataProtection', 'trv_gdpr_subject'),
    yn('8CB-DataProtectionGDPR', 'trv_gdpr_compliant'),
    // 9. Privacy controls
    multiYn('9aCB-CheifPrivacyOfficer', 'trv_privacy_controls', 'privacy_officer'),
    multiYn('9bCB-Publicly', 'trv_privacy_controls', 'privacy_policy_reviewed'),
    multiYn('9cCB-SensitiveData', 'trv_privacy_controls', 'data_classification'),
    multiYn('9dCB-DataRetention', 'trv_privacy_controls', 'data_retention'),
    yn('9eCB-AnnualPrivacy', 'security_training_annual'),
    multiYn('9fCB-RestrictedAccess', 'trv_privacy_controls', 'least_privilege'),
    // 10. Network security controls
    yn('10aCB-ChiefInformationOfficers', 'security_owner'),
    yn('10bCB-Firewall', 'firewall'),
    yn('10cCB-UptoDate', 'antivirus'),
    yn('10dCB-Download', 'patch_process'),
    yn('10dCB-DownloadAutomated', 'trv_patch_automated'),
    state('10dCB-DownloadAutomatedPatches', 'patch_critical_timeframe', [[{ in: ['automatic', 'week', 'month'] }, 'Yes'], [{ eq: 'longer' }, 'No']]),
    { kind: 'compute', f: '10eCB-IDS', qs: ['ids_ips', 'trv_ids_ips_kind'], out: 'state', fn: get => {
      if (get('ids_ips') === 'no') return 'No'
      if (get('ids_ips') !== 'yes') return null
      const k = str(get('trv_ids_ips_kind'))
      return k === 'ids' || k === 'both' ? 'Yes' : null
    } },
    { kind: 'compute', f: '10fCB-IPS', qs: ['ids_ips', 'trv_ids_ips_kind'], out: 'state', fn: get => {
      if (get('ids_ips') === 'no') return 'No'
      if (get('ids_ips') !== 'yes') return null
      const k = str(get('trv_ids_ips_kind'))
      return k === 'ips' || k === 'both' ? 'Yes' : k === 'ids' ? 'No' : null
    } },
    yn('10gCB-DLP', 'trv_dlp'),
    ynna('10hCB-PrivilegedAccess', 'mfa_privileged'),
    { kind: 'compute', f: '10iCB-BulkSensativeData', qs: ['mfa_remote_access', 'mfa_email_and_sensitive_remote'], out: 'state', fn: get => {
      const net = get('mfa_remote_access'), bulk = get('mfa_email_and_sensitive_remote')
      if (net === 'no') return 'No'
      if (net === 'yes' && bulk === 'yes') return 'Yes'
      if (net === 'na' && bulk === 'na') return 'N/A'
      return null
    } },
    ynna('10jCB-RemoteEmail', 'mfa_email'),
    { kind: 'compute', f: '10kCB-VPN', qs: ['remote_access_methods'], out: 'state', fn: get => {
      const v = get('remote_access_methods')
      const sel = Array.isArray(v) ? v : v ? [v] : []
      if (!sel.length) return null
      if (sel.length === 1 && sel[0] === 'none') return 'N/A'
      const others = ['rdp', 'citrix', 'rmm', 'ztna', 'other']
      if (sel.includes('vpn') && !sel.some(x => others.includes(x))) return 'Yes'
      return null
    } },
    yn('10lCB-Backup', 'backups_exist'),
    yn('10lCB-BackupAutomated', 'trv_backup_automated'),
    yn('10lCB-BackupTested', 'backup_tested_annually'),
    yn('10mCB-PenetrationTesting', 'trv_pen_test_annual'),
    yn('10mCB-PenetrationTestingThirdParty', 'trv_pen_test_third_party'),
    yn('10nCB-AnnualNetwork', 'trv_net_assessment_annual'),
    yn('10nCB-AnnualNetworkYes', 'trv_net_assessment_third_party'),
    yn('10oCB-SystematicStorage', 'logging_monitoring'),
    yn('10pCB-EnforcedPassword', 'trv_password_complexity'),
    yn('10qCB-Terminate', 'offboarding_access_termination'),
    // 11. Payment card controls
    yn('11aCB-ProcessPayments', 'trv_card_p2pe'),
    yn('11bCB-Encrypts', 'trv_card_tokenized'),
    ynna('11cCB-EMV', 'trv_card_emv'),
    // 12-13. Content liability
    check('CommunicationsNotRequested', 'trv_media_coverage_wanted', 'no'),
    yn('12CB-WrittenProgram', 'trv_media_ip_program'),
    yn('13aCB-Avoiding', 'media_legal_review', { yes: 'Yes' }), // one-directional, see travelers_14102.ts
    yn('13bCB-Editing', 'media_takedown_procedure'),
    yn('13cCB-Responding', 'trv_media_allegation_response'),
    // 14-16. Continuity and incident response
    yn('14aCB-DisasterPlan', 'bcp_drp_plan'),
    yn('14bCB-IncidentResponsePlan', 'incident_response_plan'),
    ynna('15CB-PlansTestedRegularly', 'trv_plans_tested'),
    { kind: 'state', f: '16CB-TestingResults', q: 'rto_hours',
      map: { unknown: 'Unknown', '0-12': '0-12', '12-24': '12-24', '24-72': 'Morethan24', '72+': 'Morethan24' } },
    // 17. Vendor controls
    multiYn('17aCB-WrittenPolicies', 'trv_vendor_controls', 'written_policies'),
    multiYn('17bCB-PeriodicReview', 'trv_vendor_controls', 'access_review'),
    multiYn('17cCBRevocation', 'trv_vendor_controls', 'prompt_revocation'),
    multiYn('17dCBLogging', 'trv_vendor_controls', 'access_logging'),
    multiYn('17eCB-Vendors', 'trv_vendor_controls', 'insurance_required'),
    multiYn('17fCB-HoldHarmless', 'trv_vendor_controls', 'indemnity'),
    // 18. Outsourced services (these boxes also have an N/A widget; we only use Yes / No)
    ...OUTSOURCED.flatMap(([v, , box, provider]): Fill[] => [
      multiYn(box, 'trv_outsourced_services', v),
      { kind: 'text', f: provider, q: `trv_provider_${v}`, when: { q: 'trv_outsourced_services', has: v } },
    ]),
    text('a.OrganizationUnavaiable', 'trv_hosting_outage_impact'),
    text('b.AlternativeSolution', 'trv_hosting_alternative'),
    yn('18bCB-Paymentprocessing', 'trv_payment_alt'),
    text('18-ProvideDetails', 'trv_payment_alt_details'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s(GI, 'website_domains'), s(GI, 'expiring_policy_number'), s(GI, 'year_established'), s(GI, 'naics'), s(GI, 'total_assets'),
    s(GI, 'revenue_last_fy'), s(GI, 'entity_type'),
    s('1', 'trv_renewal_change_terms'),
    s('1 (table)', 'retention_requested', 'per-coverage limits and retentions are left for you and your agent'),
    s('2', 'known_circumstances', 'asked when increasing limits'), s('3', 'limit_requested', 'aggregate limit'),
    s('4a', 'collects_card_data'), s('4a(i)', 'pci_compliant'), s('4a(ii)', 'card_txn_volume'), s('4a(iii)', 'pci_level'),
    s('4a(iv)', 'trv_pci_assessment_12m'), s('4b', 'collects_phi'), s('4c', 'collects_ssn'), s('4d', 'trv_collects_hr_data'),
    s('5', 'pii_record_count'),
    s('6a', 'encryption_at_rest'), s('6b', 'encryption_in_transit'), s('6c', 'encryption_mobile'), s('6d', 'encryption_employee_devices'),
    s('6e', 'encryption_third_party'),
    s('7', 'trv_hipaa_covered'), s('7', 'hipaa_compliant', 'if a HIPAA entity'),
    s('8', 'trv_gdpr_subject'), s('8', 'trv_gdpr_compliant', 'if subject to GDPR'),
    sHas('9a', 'trv_privacy_controls', 'privacy_officer'), sHas('9b', 'trv_privacy_controls', 'privacy_policy_reviewed'),
    sHas('9c', 'trv_privacy_controls', 'data_classification'), sHas('9d', 'trv_privacy_controls', 'data_retention'),
    s('9e', 'security_training_annual'), sHas('9f', 'trv_privacy_controls', 'least_privilege'),
    s('10a', 'security_owner'), s('10b', 'firewall'), s('10c', 'antivirus'), s('10d', 'patch_process'), s('10d', 'trv_patch_automated'),
    s('10d', 'patch_critical_timeframe', 'within 30 days?'),
    s('10e', 'ids_ips'), s('10e', 'trv_ids_ips_kind', 'IDS'), s('10f', 'ids_ips'), s('10f', 'trv_ids_ips_kind', 'IPS'),
    s('10g', 'trv_dlp'), s('10h', 'mfa_privileged'),
    s('10i', 'mfa_remote_access'), s('10i', 'mfa_email_and_sensitive_remote', 'systems with sensitive data in bulk'),
    s('10j', 'mfa_email'), s('10k', 'remote_access_methods', 'VPN only?'),
    s('10l', 'backups_exist'), s('10l', 'trv_backup_automated'), s('10l', 'backup_tested_annually'),
    s('10m', 'trv_pen_test_annual'), s('10m', 'trv_pen_test_third_party'),
    s('10n', 'trv_net_assessment_annual'), s('10n', 'trv_net_assessment_third_party'),
    s('10o', 'logging_monitoring'), s('10p', 'trv_password_complexity'), s('10q', 'offboarding_access_termination'),
    s('11a', 'trv_card_p2pe'), s('11b', 'trv_card_tokenized'), s('11c', 'trv_card_emv'),
    s('Content liability', 'trv_media_coverage_wanted', 'box: media coverage not requested'),
    s('12', 'trv_media_ip_program'), s('13a', 'media_legal_review'), s('13b', 'media_takedown_procedure'),
    s('13c', 'trv_media_allegation_response'),
    s('14a', 'bcp_drp_plan'), s('14b', 'incident_response_plan'), s('15', 'trv_plans_tested'), s('16', 'rto_hours'),
    sHas('17a', 'trv_vendor_controls', 'written_policies'), sHas('17b', 'trv_vendor_controls', 'access_review'),
    sHas('17c', 'trv_vendor_controls', 'prompt_revocation'), sHas('17d', 'trv_vendor_controls', 'access_logging'),
    sHas('17e', 'trv_vendor_controls', 'insurance_required'), sHas('17f', 'trv_vendor_controls', 'indemnity'),
    ...OUTSOURCED.flatMap(([v, label]) => [sHas('18', 'trv_outsourced_services', v, label), s('18', `trv_provider_${v}`, `${label} provider`)]),
    s('18a', 'trv_hosting_outage_impact'), s('18b', 'trv_hosting_alternative'),
    s('18', 'trv_payment_alt', 'payment processing fallback'), s('18', 'trv_payment_alt_details'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
