// Travelers - CyberRisk Application (long form)
// Form CYB-14102, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14102-cyberrisk-application.json
//
// Fills 118 of 157 fields. Left blank on purpose:
// - signatures: the electronic-signature checkbox, the authorized representative's signature and
//   date, and the producer name/signature, licence number and date;
// - the per-coverage "Limit Requested / Retention Requested" table (16 coverage parts x 2 = 32
//   fields). We only ask for one overall limit (written to "Aggregate Limit Requested", Q18) and one
//   retention; how those split across coverage parts is for the visitor and their agent;
// - "RequestedTerms", an unlabelled free-text line under the "Requested Terms" heading.
//
// Most Yes/No questions are one checkbox field whose widgets carry the on-states "Yes", "No" (and
// "N/A" where printed), so they use `yn` / `ynna`. Our "not applicable" leaves a Yes/No-only field clear.
//
// Mapping notes (one-directional, combined or approximate mappings):
// - 2: banded from pii_record_count. The form counts people whose data of the kinds in Q1 (card,
//   medical, SSN, HR) is held; our question counts people whose personal information is held.
// - 6e <- security_training_annual (the form says "privacy and information security" training).
// - 7d "critical patches within 30 days" <- patch_critical_timeframe: automatic / within a week /
//   within a month -> Yes; longer -> No; "don't know" leaves it clear.
// - 7e IDS / 7f IPS: our ids_ips asks about both together. ids_ips = no -> No on both. When yes, an
//   extra (trv_ids_ips_kind) says which; "prevention" leaves IDS clear (prevention tools usually
//   detect too) and "don't know" leaves both clear.
// - 7i (MFA for remote access to the network AND to systems holding sensitive data in bulk) is
//   computed: Yes only when both mfa_remote_access and mfa_email_and_sensitive_remote are yes; No
//   when mfa_remote_access is no; N/A when both are "not applicable"; otherwise left clear (a no on
//   the combined email question may be about email alone).
// - 7j <- mfa_email. Ours covers all email sign-ins, which includes remote ones, so yes -> Yes. A no
//   maps to No (the rare case of MFA only on remote email sign-ins would make that too strict).
// - 7k (remote access limited to VPN) is computed from remote_access_methods, one-directional: Yes
//   when VPN is picked and no other remote method is (cloud apps alone do not count); N/A when "no
//   remote access" is the only choice; otherwise clear (RDP or remote tools may run inside the VPN,
//   so we cannot say No).
// - 10a <- media_legal_review, yes only: our question (review for copyright, trademark and privacy)
//   is wider than the form's (intellectual property), so a yes implies Yes but a no does not imply No.
// - 10b <- media_takedown_procedure (removing infringing content after a complaint).
// - 13 <- rto_hours; "1 to 3 days" and "more than 3 days" both -> "More than 24 hours".
// - 16 is computed: Yes when cyber_incident_3y or claims_3y is yes; No only when both are no.
// - 6 (a-d, f) and 14 (a-f) are extra multi-select questions whose choices cover every printed item
//   plus "none of these": each box is Yes when picked and No otherwise. 15 likewise, with one
//   provider-name question per service.
import type { Fill, FormMap, Question } from '../types'
import { check, s, sHas, select, state, text, yn, ynna } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const cards = { q: 'collects_card_data', eq: 'yes' } as const

const PRIVACY = c([
  ['privacy_officer', 'A named person who keeps track of privacy laws and rules on handling sensitive information'],
  ['privacy_policy_reviewed', 'A public privacy policy that a lawyer has reviewed'],
  ['data_classification', 'Procedures for labelling sensitive data and keeping an inventory of where it is'],
  ['data_retention', 'Procedures for how long records are kept and how they are destroyed'],
  ['least_privilege', 'Access to sensitive data and systems limited to the people whose job needs it'],
  ['none', 'None of these'],
])
const VENDOR = c([
  ['written_policies', 'Written policies saying what security vendors must have'],
  ['access_review', 'Regular review and updating of what vendors can access'],
  ['prompt_revocation', 'Vendor access removed promptly when no longer needed'],
  ['access_logging', 'Vendor access to your systems logged and monitored'],
  ['insurance_required', 'Vendors must carry their own professional liability or cyber insurance'],
  ['indemnity', 'Contracts with vendors include hold-harmless or indemnity terms in your favour'],
  ['none', 'None of these'],
])
// Order matches the form (left column, then right, row by row). [our value, label, check field, provider field]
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

const providerQ = (v: string, label: string): Question => ({
  id: `trv_provider_${v}`, section: 'vendors', type: 'text', label: `${label}: name of the outside provider`,
  showIf: { q: 'trv_outsourced_services', has: v },
})

const extras: Question[] = [
  { id: 'trv_pci_assessment_12m', section: 'data', type: 'yesno', showIf: cards,
    label: 'Was your most recent PCI assessment done in the past 12 months?',
    help: 'A PCI assessment checks card-payment security against the PCI DSS standard. For small merchants it is usually a yearly self-assessment questionnaire.' },
  { id: 'trv_collects_hr_data', section: 'data', type: 'yesno',
    label: 'Does the business (or a provider for it) hold employee or HR records?',
    help: 'For example payroll, tax forms, benefits or personnel files.' },
  { id: 'trv_hipaa_covered', section: 'data', type: 'yesno',
    label: 'Is the business a healthcare provider, a "covered entity" or a "business associate" under HIPAA?',
    help: 'Covered entities are healthcare providers, health plans and clearinghouses. A business associate handles health information on behalf of one of them.' },
  { id: 'trv_gdpr_subject', section: 'data', type: 'yesno',
    label: 'Is the business subject to the EU General Data Protection Regulation (GDPR)?',
    help: 'GDPR is the European Union’s data protection law. It can apply to businesses outside the EU that offer goods or services to people in the EU or track their behaviour.' },
  { id: 'trv_gdpr_compliant', section: 'data', type: 'yesno', showIf: { q: 'trv_gdpr_subject', eq: 'yes' },
    label: 'Is the business currently compliant with GDPR?' },
  { id: 'trv_privacy_controls', section: 'people', type: 'multi', choices: PRIVACY,
    label: 'Which of these privacy practices does the business have in place now?',
    help: 'Pick every one that applies, or "None of these".' },
  { id: 'trv_patch_automated', section: 'devices', type: 'yesno', showIf: { q: 'patch_process', eq: 'yes' },
    label: 'Is installing updates (patches) automated?' },
  { id: 'trv_ids_ips_kind', section: 'devices', type: 'choice', showIf: { q: 'ids_ips', eq: 'yes' },
    label: 'Which kind of intrusion tool is it?',
    help: 'Intrusion detection (IDS) watches traffic and raises alerts. Intrusion prevention (IPS) can also block the traffic it flags.',
    choices: c([['ids', 'Detection only (IDS)'], ['ips', 'Prevention (IPS)'], ['both', 'Both IDS and IPS'], ['unknown', 'Don’t know']]) },
  { id: 'trv_dlp', section: 'devices', type: 'yesno',
    label: 'Do you use data loss prevention (DLP)?',
    help: 'DLP tools spot and block sensitive data (such as card or Social Security numbers) from being sent or copied out of the business.' },
  { id: 'trv_backup_automated', section: 'backups', type: 'yesno', showIf: { q: 'backups_exist', eq: 'yes' },
    label: 'Do backups run automatically?' },
  { id: 'trv_pen_test_annual', section: 'devices', type: 'yesno',
    label: 'Is a penetration test done every year?',
    help: 'A penetration test is an authorised, simulated attack on your systems to find weaknesses.' },
  { id: 'trv_pen_test_third_party', section: 'devices', type: 'yesno', showIf: { q: 'trv_pen_test_annual', eq: 'yes' },
    label: 'Is it done by an outside company?' },
  { id: 'trv_net_assessment_annual', section: 'devices', type: 'yesno',
    label: 'Is a network security assessment done every year?',
    help: 'A review of how the network is set up and protected, often including a vulnerability scan.' },
  { id: 'trv_net_assessment_third_party', section: 'devices', type: 'yesno', showIf: { q: 'trv_net_assessment_annual', eq: 'yes' },
    label: 'Is it done by an outside company?' },
  { id: 'trv_password_complexity', section: 'access', type: 'yesno',
    label: 'Do your systems enforce password rules (minimum length or complexity)?' },
  { id: 'trv_card_p2pe', section: 'data', type: 'yesno', showIf: cards,
    label: 'Are all card payments processed with end-to-end or point-to-point encryption?',
    help: 'Point-to-point encryption (P2PE) scrambles card data inside the card reader so it stays unreadable until it reaches the payment processor.' },
  { id: 'trv_card_tokenized', section: 'data', type: 'yesno', showIf: cards,
    label: 'Is stored card data encrypted or replaced by tokens?',
    help: 'Tokenization replaces the card number with a stand-in value that is useless if stolen.' },
  { id: 'trv_card_emv', section: 'data', type: 'yesno_na', showIf: cards,
    label: 'Are in-person card payments taken on chip (EMV) readers?',
    help: 'EMV is the chip on payment cards. "Not applicable" if you take no in-person card payments.' },
  { id: 'trv_media_coverage_wanted', section: 'coverage', type: 'yesno',
    label: 'Do you want media liability coverage (claims about content you publish)?',
    help: 'Media liability covers claims such as copyright or trademark infringement, defamation or invasion of privacy arising from your website, ads or other published material.' },
  { id: 'trv_media_ip_program', section: 'people', type: 'yesno',
    label: 'Is there a written program for managing intellectual property rights (copyrights, trademarks, licences)?' },
  { id: 'trv_media_allegation_response', section: 'people', type: 'yesno',
    label: 'Is there a formal procedure for responding when someone says your content is libellous, infringing or violates their privacy?' },
  { id: 'trv_plans_tested', section: 'backups', type: 'yesno_na',
    label: 'Are your disaster recovery and incident response plans tested regularly, with serious gaps fixed?',
    help: '"Not applicable" if there are no such plans.' },
  { id: 'trv_vendor_controls', section: 'vendors', type: 'multi', choices: VENDOR,
    label: 'For vendors that can reach your systems or confidential information, which of these are in place?',
    help: 'Pick every one that applies, or "None of these".' },
  { id: 'trv_outsourced_services', section: 'vendors', type: 'multi',
    choices: [...OUTSOURCED.map(([v, label]) => ({ v, label })), { v: 'none', label: 'None of these' }],
    label: 'Which of these services are done for the business by outside companies?',
    help: 'Pick every one that applies, or "None of these".' },
  ...OUTSOURCED.map(([v, label]) => providerQ(v, label)),
  { id: 'trv_hosting_outage_impact', section: 'vendors', type: 'textarea',
    showIf: { q: 'trv_outsourced_services', in: ['data_center_hosting', 'it_infrastructure'] },
    label: 'If your outside hosting or IT infrastructure provider became unavailable, what would the effect on the business be?' },
  { id: 'trv_hosting_alternative', section: 'vendors', type: 'textarea',
    showIf: { q: 'trv_outsourced_services', in: ['data_center_hosting', 'it_infrastructure'] },
    label: 'Is there a fallback if that provider fails or has an outage? Describe it.' },
  { id: 'trv_payment_alt', section: 'vendors', type: 'yesno', showIf: { q: 'trv_outsourced_services', has: 'payment_processing' },
    label: 'If your outside payment processor failed or had an outage, could you still take card payments another way?' },
  { id: 'trv_payment_alt_details', section: 'vendors', type: 'textarea', showIf: { q: 'trv_outsourced_services', has: 'payment_processing' },
    label: 'Details of that backup way of taking card payments' },
]

/** Box ticked Yes when a multi includes `v`, No when the multi is answered without it. */
const multiYn = (f: string, q: string, v: string): Fill => state(f, q, [[{ has: v }, 'Yes'], [{ answered: true }, 'No']])
const GI = 'General information'
const str = (v: unknown) => (typeof v === 'string' ? v : '')

export const travelers_14102: FormMap = {
  id: 'travelers_14102',
  carrier: "Travelers",
  title: "CyberRisk Application (long form)",
  formNumber: "CYB-14102",
  edition: "01-19",
  kind: 'new_business',
  sourceUrl: "https://asset.trvstatic.com/download/assets/cyb-14102.pdf/be54e56263c911ee9821de2badfa5774",
  recognize: {
    sha256: ['7bc9a50b37fe96a7ecf3153748e507da3031efaae5489cbe8846c7264bd7e506'],
    fieldSignature: ["InsuredName", "RegulatoryProceedingsRetention", "TelecomLimit", "ITInfrastructure-Provider", "EntityTypeNonProfit", "4CB-HealthcareProvider", "7iCB-BulkSensativeData", "10cCB-Responding"],
  },
  fillable: true,
  totalFields: 157,
  coverageNote: 'Signature, signature date and the agent’s section are left blank. The per-coverage limit and retention table is also left blank; only the overall limit is filled.',
  fills: [
    text('InsuredName', 'applicant_name'),
    text('InsuredAddress', 'address_street'),
    text('InsuredCity', 'address_city'),
    select('InsuredState', 'address_state'),
    text('InsuredZipCode', 'address_zip'),
    text('ApplicantWebsite', 'website_domains'),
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
    // 1. Data inventory
    yn('1aCB-CreditDebitCardData', 'collects_card_data'),
    yn('1aiCB-Compliant', 'pci_compliant'),
    text('CreditCardTransactions', 'card_txn_volume', 'number'),
    { kind: 'state', f: '1aiiiCB-Level', q: 'pci_level', map: { '1': '1', '2': '2', '3': '3', '4': '4' } }, // "don't know" clears
    yn('1aiiiCB-PCI', 'trv_pci_assessment_12m'),
    yn('1bCB-MedicalInformation', 'collects_phi'),
    yn('1cCB-SSNumbers', 'collects_ssn'),
    yn('1dCB-HRInformation', 'trv_collects_hr_data'),
    // 2. Number of people (bands)
    state('NumberofUniqueIndividualsCB', 'pii_record_count', [
      [{ range: [null, 99999] }, 'Fewer'],
      [{ range: [100000, 250000] }, '00,000 - 250,000'],
      [{ range: [250001, 500000] }, '250,001 - 500,000'],
      [{ range: [500001, 1000000] }, '500,001 - 1,000,000'],
      [{ range: [1000001, 2500000] }, '1,000,001 - 2,500,000'],
      [{ range: [2500001, 5000000] }, '2,500,001 - 5,000,000'],
      [{ range: [5000001, null] }, '5,000,000'],
    ]),
    // 3. Encryption
    ynna('3aCB-Database', 'encryption_at_rest'),
    ynna('3bCB-Transit', 'encryption_in_transit'),
    ynna('3cCB-Mobile', 'encryption_mobile'),
    ynna('3dCB-EmployeeOwned', 'encryption_employee_devices'),
    ynna('3eCB-ThirdParty', 'encryption_third_party'),
    // 4-5. HIPAA, GDPR
    yn('4CB-HealthcareProvider', 'trv_hipaa_covered'),
    yn('4CB-HealthcareProviderYes', 'hipaa_compliant'),
    yn('5CB-DataProtection', 'trv_gdpr_subject'),
    yn('5CB-DataProtectionGDPR', 'trv_gdpr_compliant'),
    // 6. Privacy controls
    multiYn('6aCB-CheifPrivacyOfficer', 'trv_privacy_controls', 'privacy_officer'),
    multiYn('6bCB-Publicly', 'trv_privacy_controls', 'privacy_policy_reviewed'),
    multiYn('6cCB-SensitiveData', 'trv_privacy_controls', 'data_classification'),
    multiYn('6dCB-DataRetention', 'trv_privacy_controls', 'data_retention'),
    yn('6eCB-AnnualPrivacy', 'security_training_annual'),
    multiYn('6fCB-RestrictedAccess', 'trv_privacy_controls', 'least_privilege'),
    // 7. Network security controls
    yn('7aCB-ChiefInformationOfficers', 'security_owner'),
    yn('7bCB-Firewall', 'firewall'),
    yn('7cCB-UptoDate', 'antivirus'),
    yn('7dCB-Download', 'patch_process'),
    yn('7dCB-DownloadAutomated', 'trv_patch_automated'),
    state('7dCB-DownloadAutomatedPatches', 'patch_critical_timeframe', [[{ in: ['automatic', 'week', 'month'] }, 'Yes'], [{ eq: 'longer' }, 'No']]),
    { kind: 'compute', f: '7eCB-IDS', qs: ['ids_ips', 'trv_ids_ips_kind'], out: 'state', fn: get => {
      if (get('ids_ips') === 'no') return 'No'
      if (get('ids_ips') !== 'yes') return null
      const k = str(get('trv_ids_ips_kind'))
      return k === 'ids' || k === 'both' ? 'Yes' : null
    } },
    { kind: 'compute', f: '7fCB-IPS', qs: ['ids_ips', 'trv_ids_ips_kind'], out: 'state', fn: get => {
      if (get('ids_ips') === 'no') return 'No'
      if (get('ids_ips') !== 'yes') return null
      const k = str(get('trv_ids_ips_kind'))
      return k === 'ips' || k === 'both' ? 'Yes' : k === 'ids' ? 'No' : null
    } },
    yn('7gCB-DLP', 'trv_dlp'),
    ynna('7hCB-PrivilegedAccess', 'mfa_privileged'),
    { kind: 'compute', f: '7iCB-BulkSensativeData', qs: ['mfa_remote_access', 'mfa_email_and_sensitive_remote'], out: 'state', fn: get => {
      const net = get('mfa_remote_access'), bulk = get('mfa_email_and_sensitive_remote')
      if (net === 'no') return 'No'
      if (net === 'yes' && bulk === 'yes') return 'Yes'
      if (net === 'na' && bulk === 'na') return 'N/A'
      return null
    } },
    ynna('7jCB-RemoteEmail', 'mfa_email'),
    { kind: 'compute', f: '7kCB-VPN', qs: ['remote_access_methods'], out: 'state', fn: get => {
      const v = get('remote_access_methods')
      const sel = Array.isArray(v) ? v : v ? [v] : []
      if (!sel.length) return null
      if (sel.length === 1 && sel[0] === 'none') return 'N/A'
      const others = ['rdp', 'citrix', 'rmm', 'ztna', 'other']
      if (sel.includes('vpn') && !sel.some(x => others.includes(x))) return 'Yes'
      return null
    } },
    yn('7lCB-Backup', 'backups_exist'),
    yn('7lCB-BackupAutomated', 'trv_backup_automated'),
    yn('7lCB-BackupTested', 'backup_tested_annually'),
    yn('7mCB-PenetrationTesting', 'trv_pen_test_annual'),
    yn('7mCB-PenetrationTestingThirdParty', 'trv_pen_test_third_party'),
    yn('7nCB-AnnualNetwork', 'trv_net_assessment_annual'),
    yn('7nCB-AnnualNetworkYes', 'trv_net_assessment_third_party'),
    yn('7oCB-SystematicStorage', 'logging_monitoring'),
    yn('8pCB-EnforcedPassword', 'trv_password_complexity'), // printed as 7p; the PDF field name says 8p
    yn('7qCB-Terminate', 'offboarding_access_termination'),
    // 8. Payment card controls
    yn('8aCB-ProcessPayments', 'trv_card_p2pe'),
    yn('8bCB-Encrypts', 'trv_card_tokenized'),
    ynna('8cCB-EMV', 'trv_card_emv'),
    // 9-10. Content liability
    check('CommunicationsNotRequested', 'trv_media_coverage_wanted', 'no'),
    yn('9CB-WrittenProgram', 'trv_media_ip_program'),
    yn('10aCB-Avoiding', 'media_legal_review', { yes: 'Yes' }), // one-directional, see header
    yn('10bCB-Editing', 'media_takedown_procedure'),
    yn('10cCB-Responding', 'trv_media_allegation_response'),
    // 11-13. Continuity and incident response
    yn('11aCB-DisasterPlan', 'bcp_drp_plan'),
    yn('11bCB-IncidentResponsePlan', 'incident_response_plan'),
    ynna('11CB-PlansTestedRegularly', 'trv_plans_tested'),
    { kind: 'state', f: '13CB-TestingResults', q: 'rto_hours',
      map: { unknown: 'Unknown', '0-12': '0-12', '12-24': '12-24', '24-72': 'Morethan24', '72+': 'Morethan24' } },
    // 14. Vendor controls
    multiYn('14aCB-WrittenPolicies', 'trv_vendor_controls', 'written_policies'),
    multiYn('14bCB-PeriodicReview', 'trv_vendor_controls', 'access_review'),
    multiYn('14cCBRevocation', 'trv_vendor_controls', 'prompt_revocation'),
    multiYn('14dCBLogging', 'trv_vendor_controls', 'access_logging'),
    multiYn('14eCB-Vendors', 'trv_vendor_controls', 'insurance_required'),
    multiYn('14fCB-HoldHarmless', 'trv_vendor_controls', 'indemnity'),
    // 15. Outsourced services
    ...OUTSOURCED.flatMap(([v, , box, provider]): Fill[] => [
      multiYn(box, 'trv_outsourced_services', v),
      { kind: 'text', f: provider, q: `trv_provider_${v}`, when: { q: 'trv_outsourced_services', has: v } },
    ]),
    text('ServicesUnavailiable', 'trv_hosting_outage_impact'),
    text('FailureorOutage', 'trv_hosting_alternative'),
    yn('PaymentProcessingYesCB', 'trv_payment_alt'),
    text('PaymentProcessingDetails', 'trv_payment_alt_details'),
    // 16-17. Loss information
    { kind: 'compute', f: '16CB-Past3Years', qs: ['cyber_incident_3y', 'claims_3y'], out: 'state', fn: get => {
      const a = get('cyber_incident_3y'), b = get('claims_3y')
      if (a === 'yes' || b === 'yes') return 'Yes'
      if (a === 'no' && b === 'no') return 'No'
      return null
    } },
    yn('17CB-ClaimAgainst', 'known_circumstances'),
    // 18-19. Requested terms and current coverage
    text('AggregateLimitRequested', 'limit_requested', 'currency'),
    text('EffectiveDateRequested', 'desired_effective_date', 'date'),
    yn('19CB-CyberriskCoverage', 'cyber_current_coverage'),
    text('ExpiringCarrier', 'current_carrier'),
    text('ExpiringLimit', 'current_limit', 'currency'),
    text('DateFirstPurchased', 'cyber_first_purchased', 'date'),
    // Signature block (printed name/title only), agency, additional information
    { kind: 'join', f: 'AuthorizedRep-NameTitle', parts: ['signer_name', 'signer_title'], sep: ', ' },
    text('AgencyName', 'broker_agency'),
    { kind: 'join', f: 'AgencyContact', parts: ['broker_contact', 'broker_email'], sep: ', ' },
    text('AgencyPhoneNum', 'broker_phone'),
    text('AdditionalInfo', 'coverage_notes'),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s(GI, 'website_domains'), s(GI, 'year_established'), s(GI, 'naics'), s(GI, 'total_assets'), s(GI, 'revenue_last_fy'), s(GI, 'entity_type'),
    s('1a', 'collects_card_data'), s('1a(i)', 'pci_compliant'), s('1a(ii)', 'card_txn_volume'), s('1a(iii)', 'pci_level'),
    s('1a(iv)', 'trv_pci_assessment_12m'), s('1b', 'collects_phi'), s('1c', 'collects_ssn'), s('1d', 'trv_collects_hr_data'),
    s('2', 'pii_record_count'),
    s('3a', 'encryption_at_rest'), s('3b', 'encryption_in_transit'), s('3c', 'encryption_mobile'), s('3d', 'encryption_employee_devices'),
    s('3e', 'encryption_third_party'),
    s('4', 'trv_hipaa_covered'), s('4', 'hipaa_compliant', 'if a HIPAA entity'),
    s('5', 'trv_gdpr_subject'), s('5', 'trv_gdpr_compliant', 'if subject to GDPR'),
    sHas('6a', 'trv_privacy_controls', 'privacy_officer'), sHas('6b', 'trv_privacy_controls', 'privacy_policy_reviewed'),
    sHas('6c', 'trv_privacy_controls', 'data_classification'), sHas('6d', 'trv_privacy_controls', 'data_retention'),
    s('6e', 'security_training_annual'), sHas('6f', 'trv_privacy_controls', 'least_privilege'),
    s('7a', 'security_owner'), s('7b', 'firewall'), s('7c', 'antivirus'), s('7d', 'patch_process'), s('7d', 'trv_patch_automated'),
    s('7d', 'patch_critical_timeframe', 'within 30 days?'),
    s('7e', 'ids_ips'), s('7e', 'trv_ids_ips_kind', 'IDS'), s('7f', 'ids_ips'), s('7f', 'trv_ids_ips_kind', 'IPS'),
    s('7g', 'trv_dlp'), s('7h', 'mfa_privileged'),
    s('7i', 'mfa_remote_access'), s('7i', 'mfa_email_and_sensitive_remote', 'systems with sensitive data in bulk'),
    s('7j', 'mfa_email'), s('7k', 'remote_access_methods', 'VPN only?'),
    s('7l', 'backups_exist'), s('7l', 'trv_backup_automated'), s('7l', 'backup_tested_annually'),
    s('7m', 'trv_pen_test_annual'), s('7m', 'trv_pen_test_third_party'),
    s('7n', 'trv_net_assessment_annual'), s('7n', 'trv_net_assessment_third_party'),
    s('7o', 'logging_monitoring'), s('7p', 'trv_password_complexity'), s('7q', 'offboarding_access_termination'),
    s('8a', 'trv_card_p2pe'), s('8b', 'trv_card_tokenized'), s('8c', 'trv_card_emv'),
    s('Content liability', 'trv_media_coverage_wanted', 'box: media coverage not requested'),
    s('9', 'trv_media_ip_program'), s('10a', 'media_legal_review'), s('10b', 'media_takedown_procedure'),
    s('10c', 'trv_media_allegation_response'),
    s('11a', 'bcp_drp_plan'), s('11b', 'incident_response_plan'), s('12', 'trv_plans_tested'), s('13', 'rto_hours'),
    sHas('14a', 'trv_vendor_controls', 'written_policies'), sHas('14b', 'trv_vendor_controls', 'access_review'),
    sHas('14c', 'trv_vendor_controls', 'prompt_revocation'), sHas('14d', 'trv_vendor_controls', 'access_logging'),
    sHas('14e', 'trv_vendor_controls', 'insurance_required'), sHas('14f', 'trv_vendor_controls', 'indemnity'),
    ...OUTSOURCED.flatMap(([v, label]) => [sHas('15', 'trv_outsourced_services', v, label), s('15', `trv_provider_${v}`, `${label} provider`)]),
    s('15a', 'trv_hosting_outage_impact'), s('15b', 'trv_hosting_alternative'),
    s('15', 'trv_payment_alt', 'payment processing fallback'), s('15', 'trv_payment_alt_details'),
    s('16', 'cyber_incident_3y'), s('16', 'claims_3y'), s('17', 'known_circumstances'),
    s('Requested terms table', 'retention_requested', 'per-coverage limits and retentions are left for you and your agent'),
    s('18', 'limit_requested', 'aggregate limit'), s('18', 'desired_effective_date'),
    s('19', 'cyber_current_coverage'), s('19', 'current_carrier'), s('19', 'current_limit'), s('19', 'cyber_first_purchased'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
