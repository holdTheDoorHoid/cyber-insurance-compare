// Travelers - CyberRisk Short Form Renewal Application
// Form CYB-14203, edition Rev. 03-19. Field listing: research/pdf-fields/travelers-CYB-14203-short-form-renewal.json
//
// Fills 42 of 48 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the three producer (agent) signature/licence/date fields.
//
// Each question is one checkbox field whose widgets carry the on-states "Yes", "No" (and "N/A"
// where printed), so yes/no questions use `yn` / `ynna`, as on CYB-14103.
//
// Mapping notes:
// - Q1 (any change wanted to the expiring limits or retentions) is an extra question. The requested
//   aggregate limit and retention are only written when the answer is yes, because the form asks
//   for them only in that case.
// - Q2 asks about known circumstances "solely with respect to increased limits". The underlying
//   question is the same as known_circumstances, so it is mapped as is.
// - Q3i, Q4, Q5 and Q6 are worded as on CYB-14103 and use the same master questions.
import type { FormMap, Question } from '../types'
import { check, s, select, text, yn, ynna } from './helpers'

const extras: Question[] = [
  { id: 'trv_renewal_change_terms', section: 'coverage', type: 'yesno',
    label: 'At renewal, do you want to change the limit or retention on your current policy?',
    help: 'The limit is the most the policy pays; the retention is what the business pays itself first. If yes, the limit and retention you entered under "Coverage wanted" are written as the requested new terms.' },
]

export const travelers_14203: FormMap = {
  id: 'travelers_14203',
  carrier: "Travelers",
  title: "CyberRisk Short Form Renewal Application",
  formNumber: "CYB-14203",
  edition: "Rev. 03-19",
  kind: 'renewal',
  sourceUrl: "https://asset.trvstatic.com/download/assets/cyb-14203.pdf/ae74d9ea63c911eea2fad22664723407",
  recognize: {
    sha256: ['12de3c442d04c17754f21f325774351cf1f988e10e11fb5b38d19643c5134599'],
    fieldSignature: ["InsuredName", "ExpiringPolicyNumber", "EntityTypeNonProfit", "LimitRequested", "Producer-Signature", "AdditionalInfo", "5CB-HIPAA", "3eCB-NetworkIntrusion"],
  },
  fillable: true,
  totalFields: 48,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    text('InsuredName', 'applicant_name'),
    text('InsuredAddress', 'address_street'),
    text('InsuredCity', 'address_city'),
    select('InsuredState', 'address_state'),
    text('InsuredZipCode', 'address_zip'),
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
    yn('CBExpiringLimitsRetentions', 'trv_renewal_change_terms'),
    { kind: 'text', f: 'LimitRequested', q: 'limit_requested', fmt: 'currency', when: { q: 'trv_renewal_change_terms', eq: 'yes' } },
    { kind: 'text', f: 'RetentionRequested', q: 'retention_requested', fmt: 'currency', when: { q: 'trv_renewal_change_terms', eq: 'yes' } },
    yn('2CB-IncreasedLimits', 'known_circumstances'),
    yn('3aCB-ActiveFirewall', 'firewall'),
    yn('3bCB-ActiveFirewall', 'antivirus'), // field name is a typo on the PDF; it is the anti-virus line (3b)
    yn('3cCB-InstallPatches', 'patch_process'),
    yn('3dCB-Backup', 'backups_exist'),
    yn('3eCB-NetworkIntrusion', 'incident_response_plan'),
    yn('3fCB-RecoveryPlan', 'bcp_drp_plan'),
    yn('3gCB-Lawful', 'media_content_controls'),
    yn('3hCB-Procedures', 'vendor_security_requirements'),
    ynna('3iCB-Multi-factor', 'mfa_email_and_sensitive_remote'),
    ynna('4CBCompliant', 'pci_compliant'),
    ynna('5CB-HIPAA', 'hipaa_compliant'),
    ynna('6aCBRest', 'encryption_at_rest'),
    ynna('6bCBTransit', 'encryption_in_transit'),
    ynna('6cCB-Mobile', 'encryption_mobile'),
    ynna('6dCB-EmployeeOwned', 'encryption_employee_devices'),
    ynna('6eCB-ThirdParty', 'encryption_third_party'),
    { kind: 'join', f: 'AuthorizedRep-NameTitle', parts: ['signer_name', 'signer_title'], sep: ', ' },
    text('AgencyName', 'broker_agency'),
    { kind: 'join', f: 'AgencyContact', parts: ['broker_contact', 'broker_email'], sep: ', ' },
    text('AgencyPhoneNum', 'broker_phone'),
    text('AdditionalInfo', 'coverage_notes'),
  ],
  sheet: [
    s('General information', 'applicant_name'), s('General information', 'address_street'), s('General information', 'address_city'),
    s('General information', 'address_state'), s('General information', 'address_zip'), s('General information', 'website_domains'),
    s('General information', 'expiring_policy_number'), s('General information', 'year_established'), s('General information', 'naics'),
    s('General information', 'total_assets'), s('General information', 'revenue_last_fy'), s('General information', 'entity_type'),
    s('1', 'trv_renewal_change_terms'), s('1', 'limit_requested', 'only if changing'), s('1', 'retention_requested', 'only if changing'),
    s('2', 'known_circumstances', 'asked when increasing limits'),
    s('3a', 'firewall'), s('3b', 'antivirus'), s('3c', 'patch_process'), s('3d', 'backups_exist'), s('3e', 'incident_response_plan'),
    s('3f', 'bcp_drp_plan'), s('3g', 'media_content_controls'), s('3h', 'vendor_security_requirements'), s('3i', 'mfa_email_and_sensitive_remote'),
    s('4', 'pci_compliant'), s('5', 'hipaa_compliant'),
    s('6a', 'encryption_at_rest'), s('6b', 'encryption_in_transit'), s('6c', 'encryption_mobile'), s('6d', 'encryption_employee_devices'),
    s('6e', 'encryption_third_party'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
