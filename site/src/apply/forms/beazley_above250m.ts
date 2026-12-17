// Beazley - Cyber Insurance Application $250M+ (applicants with revenues greater than $250M)
// Edition 04/2023 (the footer prints form number F00657, apparently carried over from the Breach
// Response form). Field listing: research/pdf-fields/beazley-cyber-application-above-250m.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption.
//
// Answer sheet: printed questions 1-38 (pages 1-5), plus the "General Information" header block,
// "Additional Disclosures & Clarifications" and the printed name / job title / company on page 8.
// Left off the sheet on purpose: the signature and its date, and the agent's printed name, signature
// and Florida licence number.
//
// Most questions are the same as the below-$250M form (beazley_f00863.ts) and reuse its ids.
// Notes on matching:
// - 3 asks for the security contact's job title too (tmhcc_security_contact_title).
// - 5 is ONE yes/no covering several activities; the sheet shows our activity list with a note.
// - 6 asks for record counts by type: card, health and identifying-number counts reuse the Tokio
//   Marine HCC questions, biometric uses bzl657_records_biometric (shared with F00657).
// - 13 (where backups are kept: corporate network / cloud / offline) uses axis_backup_locations.
// - 15 (how often a test restore is done) uses corvus_dr_test_frequency, which also covers testing
//   the disaster recovery plan; the visitor picks the nearest printed choice.
// - 17 printed choices are no / working hours only / 24-7 (tmhcc_soc + tmhcc_soc_247).
// - 18b uses atbay_eol_mitigations "kept on a separate part of the network".
// - 21 asks whether ordinary users have local admin rights (atbay_workstation_admin: "every
//   employee" = Yes).
// - 23 is about internet-facing systems; our patch question is general.
// - OT section: the "does not apply" box and 32 come from atbay_ot_usage ("No OT" = tick the box;
//   on a separate network = 32 Yes), 33 from atbay_ot_remote (cannot be reached from the internet =
//   Yes); 34-35 are new.
// - 36 asks about mergers completed OR agreed in the past 12 months (mna_12m + bzl_mna_planned).
import type { FormMap, Question } from '../types'
import { s, sHas } from './helpers'
import { BEAZLEY_SHARED } from './beazley_shared'
import { bzl657_records_biometric } from './beazley_bbr_full_f00657'

const OT = { q: 'atbay_ot_usage', in: ['same_network', 'separate_logical', 'separate_physical'] }

const bzl250_aad_privileged_mfa: Question = {
  id: 'bzl250_aad_privileged_mfa', section: 'access', type: 'yesno_na',
  label: 'If you use Microsoft Entra ID (formerly Azure Active Directory), is MFA enforced for its administrator accounts?',
  help: 'Entra ID is Microsoft’s cloud sign-in service. Administrator accounts include the members of its domain controller administrators group. "Not applicable" if you do not use it.',
}
const bzl250_da_dc_only: Question = {
  id: 'bzl250_da_dc_only', section: 'access', type: 'yesno',
  label: 'Can domain administrator accounts sign in only to domain controllers (not used for email or browsing the internet)?',
  help: 'Domain administrators control a whole Windows (Active Directory) network. Domain controllers are the servers that run it.',
}
const bzl250_da_long_passwords: Question = {
  id: 'bzl250_da_long_passwords', section: 'access', type: 'yesno',
  label: 'Does each domain administrator account have its own random password longer than 25 characters?',
}
const bzl250_remote_desktop_exposed: Question = {
  id: 'bzl250_remote_desktop_exposed', section: 'access', type: 'yesno',
  label: 'Can any remote desktop software (for example Microsoft Remote Desktop, TeamViewer, VNC or AnyDesk) be reached directly from the internet?',
  help: '"Directly" means without first connecting through a VPN or another protected gateway.',
}
const bzl250_card_data_stored: Question = {
  id: 'bzl250_card_data_stored', section: 'data', type: 'choice',
  label: 'Are payment card details kept on your own network?',
  help: 'Tokenized means the card number is replaced by a stand-in value that is useless if stolen.',
  showIf: { q: 'collects_card_data', eq: 'yes' },
  choices: [
    { v: 'no', label: 'No' }, { v: 'unencrypted', label: 'Yes, not encrypted' }, { v: 'protected', label: 'Yes, tokenized or encrypted' },
  ],
}
const bzl250_ot_mfa_employees: Question = {
  id: 'bzl250_ot_mfa_employees', section: 'access', type: 'yesno_na', showIf: OT,
  label: 'Is MFA required when employees connect remotely to your operational technology (OT)?',
  help: '"Not applicable" if remote access to OT is not allowed.',
}
const bzl250_ot_mfa_third_party: Question = {
  id: 'bzl250_ot_mfa_third_party', section: 'access', type: 'yesno_na', showIf: OT,
  label: 'Is MFA required when outside companies connect remotely to your operational technology (OT)?',
  help: '"Not applicable" if outside remote access to OT is not allowed.',
}

export const beazley_above250m: FormMap = {
  id: 'beazley_above250m',
  carrier: "Beazley",
  title: "Cyber Insurance Application $250M+ (applicants with revenues greater than $250M)",
  formNumber: "F00657 (printed in footer; likely carried over from the BBR form number)",
  edition: "042023 ed.",
  kind: 'new_business',
  sourceUrl: "https://prod.dxp.beazley.com/globalassets/product-documents/application/beazley_cyber_insurance_application_above_250m.pdf",
  recognize: {
    sha256: ['4a681647b5605ab890d90749db5d1f81e82e76b05597cc32ad430aec49c2bbd6'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: 'The publisher locked this PDF against changes, so we make an answer sheet instead. Use it to type your answers into the PDF in Adobe Acrobat Reader, or hand it to your broker.',
  totalFields: 0,
  coverageNote: 'Answer sheet only. Signature, date and the agent’s section are left for you and your agent.',
  fills: [],
  sheet: [
    s('General', 'applicant_name'),
    s('General', 'address_street', 'headquarters address'), s('General', 'address_city'), s('General', 'address_state'), s('General', 'address_zip'),
    s('General', 'business_description'), s('General', 'naics'),
    s('General', 'website_domains'), s('General', 'website_domains_additional'),
    s('General', 'employee_count'),
    s('1', 'revenue_last_fy', 'most recent fiscal year'), s('1', 'revenue_current_fy', 'current fiscal year, projected'),
    s('2', 'pct_revenue_foreign', 'operations outside your home country'),
    s('3', 'security_contact_name', 'first and last name'), s('3', 'tmhcc_security_contact_title'),
    s('3', 'security_contact_email'), s('3', 'security_contact_phone'),
    s('4', 'bzl659_business_change', 'only changes expected in the next 12 months'),
    s('5', 'restricted_industry_activities', 'one Yes/No for: adult, gambling, cannabis, crypto, payment processing, debt collection, data processing or hosting for others, MSP, data aggregator, managed or accountable care'),
    s('6', 'tmhcc_holds_private_info', 'if no, the counts are 0'),
    s('6a', 'tmhcc_records_card'), s('6b', 'tmhcc_records_phi'), s('6c', 'bzl657_records_biometric'),
    s('6d', 'tmhcc_records_pii', 'other personally identifiable information'),
    s('7', 'mfa_remote_access', '"Not applicable" = remote access not permitted'),
    s('8', 'mfa_email', 'web-based email; "Not applicable" = no web-based email'),
    s('9a', 'bzl250_aad_privileged_mfa', '"Not applicable" = we do not use Azure AD'),
    s('9b', 'bzl250_da_dc_only'), s('9c', 'bzl250_da_long_passwords'),
    s('10', 'bzl863_email_controls'),
    s('11', 'phishing_training_frequency', 'pick the nearest: never/not regularly, annually, twice a year or more'),
    s('12', 'backups_exist'), s('12', 'backup_frequency', 'printed choices: no, at least monthly, at least weekly or daily'),
    s('13', 'axis_backup_locations', 'printed choices: corporate network, cloud service, offline'),
    s('14', 'bzl863_backup_sync', '"Not applicable" = no cloud backups'),
    s('15', 'corvus_dr_test_frequency', 'pick the nearest: never/not regularly, annually, 2-3 times a year, quarterly or more'),
    s('16a', 'bzl863_epp_product'),
    s('16b', 'edr_used'), s('16b', 'edr_vendor'), s('16b', 'edr_other'),
    s('16c', 'bzl863_mdr_provider'),
    s('17', 'tmhcc_soc'), s('17', 'tmhcc_soc_247', 'yes = 24/7, no = working hours only'),
    s('18a', 'eol_software'), sHas('18b', 'atbay_eol_mitigations', 'segmented', 'kept separate from the rest of the network'),
    s('19', 'bzl765_default_deny_inbound'),
    s('20', 'bzl863_hardened_baseline'),
    s('21', 'atbay_workstation_admin', '"every employee has admin rights" = Yes'),
    s('22', 'incident_response_plan', 'for network intrusions and malware'),
    s('23', 'patch_process', 'critical patches on internet-facing systems, by you or a provider'),
    s('24', 'bzl863_m365_defender'),
    s('25', 'bzl863_macros_disabled'),
    s('26', 'bzl250_remote_desktop_exposed'),
    s('27a', 'collects_card_data'), s('27b', 'trv_card_p2pe'), s('27c', 'bzl250_card_data_stored'),
    s('28a', 'media_legal_review'),
    s('28b', 'bzl_media_attorney_review', 'only if 28a is yes'),
    s('29', 'media_takedown_procedure'),
    s('30', 'fundstransfer_training'),
    s('31', 'vendor_bank_change_verify'),
    s('OT', 'atbay_ot_usage', '"No OT" = tick "these questions do not apply"; the section also applies only to some industries'),
    s('32', 'atbay_ot_usage', 'separate network = Yes, same network = No'),
    s('33', 'atbay_ot_remote', 'cannot be reached from the internet = Yes'),
    s('34', 'bzl250_ot_mfa_employees', '"Not applicable" = not permitted'),
    s('35', 'bzl250_ot_mfa_third_party', '"Not applicable" = not permitted'),
    s('36', 'mna_12m'), s('36', 'bzl_mna_planned', 'agreed but not completed'), s('36', 'bzl_mna_detail'),
    s('37', 'known_circumstances'),
    s('38a', 'bzl_claims_5y'), s('38b', 'bzl_gov_action_5y'), s('38c', 'bzl_breach_notified_5y'), s('38d', 'bzl_extortion_5y'),
    s('Additional disclosures', 'bzl_known_circumstances_detail', 'details for 37'),
    s('Additional disclosures', 'bzl_prior_claims_detail', 'details for 38'),
    s('Additional disclosures', 'coverage_notes'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'applicant_name', 'company'),
  ],
  extraQuestions: [
    ...BEAZLEY_SHARED, bzl657_records_biometric,
    bzl250_aad_privileged_mfa, bzl250_da_dc_only, bzl250_da_long_passwords, bzl250_remote_desktop_exposed,
    bzl250_card_data_stored, bzl250_ot_mfa_employees, bzl250_ot_mfa_third_party,
  ],
}
