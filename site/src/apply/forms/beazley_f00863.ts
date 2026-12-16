// Beazley - Cyber Insurance Application (revenue below $250M)
// Form F00863, edition 04/2023. Field listing: research/pdf-fields/beazley-F00863-0423-cyber-application-below-250m.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (fills 0 of 0 readable fields) and only the answer sheet is built. We do not
// try to remove the encryption.
//
// Answer sheet: printed question numbers 1-24 (pages 1-4), plus the header block, "Additional
// Disclosures & Clarifications" and the page-7 signature block. Left off the sheet on purpose: the
// signature and its date, and the agent's printed name, signature and Florida licence number.
//
// Notes on matching our questions to the printed ones:
// - 3 asks for the security contact's job title too; we do not ask for it.
// - 4 is ONE yes/no covering several activities; the sheet shows our activity list with a note.
// - 8 has three printed choices (never or not regularly / annually / twice a year or more); our
//   answer has more steps and the visitor picks the nearest.
// - 10 printed choices are no / at least monthly / at least weekly or daily.
// - 11 is about internet-facing systems; our patch question is general.
// - 14 asks for product AND vendor for EPP, EDR and MDR.
// - 22 asks about mergers completed OR agreed in the past 12 months (mna_12m + bzl_mna_planned).
// - 24e asks whether, if any of 24a-d is yes, there were three or more events, a loss over
//   $25,000, or an open insurance claim.
import type { FormMap, Question } from '../types'
import { s } from './helpers'
import { BEAZLEY_SHARED } from './beazley_shared'

const bzl863_email_controls: Question = {
  id: 'bzl863_email_controls', section: 'devices', type: 'multi',
  label: 'Which of these checks are applied to incoming email?',
  help: 'Pick every one that applies. "Tagging external emails" means a banner or label on messages that come from outside the business.',
  choices: [
    { v: 'attachments', label: 'Screening attachments for malware' },
    { v: 'links', label: 'Screening links for malicious sites' },
    { v: 'tag_external', label: 'Tagging emails from outside the business' },
    { v: 'none', label: 'None of these' },
  ],
}

const bzl863_m365_defender: Question = {
  id: 'bzl863_m365_defender', section: 'devices', type: 'yesno',
  label: 'Do you use Microsoft 365 Defender, or a similar email security product with advanced threat hunting?',
  help: 'Threat hunting means actively searching for signs of attackers that automatic filters missed. These products target phishing and business email compromise (a criminal posing as a colleague or supplier by email).',
}

const bzl863_macros_disabled: Question = {
  id: 'bzl863_macros_disabled', section: 'devices', type: 'yesno',
  label: 'Are macros turned off by default in your office software (for example Microsoft Office or Google Workspace)?',
  help: 'Macros are small programs inside documents and spreadsheets. Attackers often hide malware in them.',
}

const bzl863_epp_product: Question = {
  id: 'bzl863_epp_product', section: 'devices', type: 'text',
  label: 'Endpoint protection platform (EPP) product and vendor, if any',
  help: 'An endpoint protection platform is antivirus / anti-malware software managed centrally across all company computers.',
}

const bzl863_mdr_provider: Question = {
  id: 'bzl863_mdr_provider', section: 'devices', type: 'text',
  label: 'Managed detection and response (MDR) service and provider, if any',
  help: 'MDR is a service where an outside team watches your computers around the clock and responds to threats.',
}

const bzl863_hardened_baseline: Question = {
  id: 'bzl863_hardened_baseline', section: 'devices', type: 'yesno',
  label: 'Are all (or nearly all) company devices set up from a hardened standard configuration?',
  help: 'A hardened configuration is a locked-down standard setup, for example with unneeded services and accounts removed and secure settings applied, often based on a published benchmark such as CIS.',
}

const bzl863_backup_sync: Question = {
  id: 'bzl863_backup_sync', section: 'backups', type: 'yesno_na',
  label: 'If you back up to the cloud, is that service a file-syncing service such as Dropbox, OneDrive, SharePoint or Google Drive?',
  help: 'A syncing service keeps the same files on several devices and copies changes, including deletions, everywhere. "Not applicable" if you have no cloud backups.',
}

const bzl863_claims_threshold: Question = {
  id: 'bzl863_claims_threshold', section: 'history', type: 'yesno',
  label: 'If any of the 5-year events happened: were there three or more of them, did one (or all together) cost more than $25,000, or is an insurance claim about any of them still open?',
  help: 'This follows on from the 5-year questions about claims, investigations, breach notices and extortion demands.',
}

export const beazley_f00863: FormMap = {
  id: 'beazley_f00863',
  carrier: "Beazley",
  title: "Cyber Insurance Application (revenue below $250M)",
  formNumber: "F00863",
  edition: "04/2023",
  kind: 'new_business',
  sourceUrl: "https://www.beazley.com/globalassets/product-documents/application/beazley_cyber_insurance_application_below_250m.pdf",
  recognize: {
    sha256: ['cadc2ce1043a93b9ab56e2ac0c6e5f06bc00eab72a422e7a90f5e7922071d87c'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: 'The publisher locked this PDF against changes, so we cannot fill it in your browser. Use the answer sheet below to type your answers into it in Adobe Acrobat Reader, or hand the sheet to your broker.',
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
    s('3', 'security_contact_name', 'first and last name; the form also asks for the job title'),
    s('3', 'security_contact_email'), s('3', 'security_contact_phone'),
    s('4', 'restricted_industry_activities', 'one Yes/No for: adult, gambling, cannabis, crypto, payment processing, debt collection, data processing or hosting for others, MSP, data aggregator, managed care'),
    s('5', 'mfa_remote_access', '"Not applicable" = remote access not permitted'),
    s('6', 'mfa_email', 'web-based email; "Not applicable" = no web-based email'),
    s('7', 'bzl863_email_controls'),
    s('8', 'phishing_training_frequency', 'pick the nearest: never/not regularly, annually, twice a year or more'),
    s('9', 'antivirus', 'anti-virus, anti-malware or endpoint protection on all company devices'),
    s('10', 'backups_exist'), s('10', 'backup_frequency', 'printed choices: no, at least monthly, at least weekly or daily'),
    s('11', 'patch_process', 'critical patches on internet-facing systems, by you or a provider'),
    s('12', 'bzl863_m365_defender', 'only if revenue is over $35M'),
    s('13', 'bzl863_macros_disabled', 'only if revenue is over $35M'),
    s('14a', 'bzl863_epp_product'),
    s('14b', 'edr_used'), s('14b', 'edr_vendor'), s('14b', 'edr_other'),
    s('14c', 'bzl863_mdr_provider'),
    s('15', 'bzl863_hardened_baseline'),
    s('16', 'bzl863_backup_sync', '"Not applicable" = no cloud backups'),
    s('17', 'incident_response_plan'),
    s('18a', 'media_legal_review'),
    s('18b', 'bzl_media_attorney_review', 'only if 18a is yes'),
    s('19', 'media_takedown_procedure'),
    s('20', 'fundstransfer_training'),
    s('21', 'vendor_bank_change_verify'),
    s('22', 'mna_12m'), s('22', 'bzl_mna_planned', 'agreed but not completed'), s('22', 'bzl_mna_detail'),
    s('23', 'known_circumstances'), s('23', 'bzl_known_circumstances_detail'),
    s('24a', 'bzl_claims_5y'), s('24b', 'bzl_gov_action_5y'), s('24c', 'bzl_breach_notified_5y'), s('24d', 'bzl_extortion_5y'),
    s('24e', 'bzl863_claims_threshold', 'leave blank if 24a-d are all no'),
    s('23-24 details', 'bzl_prior_claims_detail'),
    s('Additional disclosures', 'coverage_notes'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'applicant_name', 'company'),
  ],
  extraQuestions: [
    ...BEAZLEY_SHARED,
    bzl863_email_controls, bzl863_m365_defender, bzl863_macros_disabled, bzl863_epp_product, bzl863_mdr_provider,
    bzl863_hardened_baseline, bzl863_backup_sync, bzl863_claims_threshold,
  ],
}
