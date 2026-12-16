// Markel - Markel Cyber 360 Insurance Application
// Form MACY 5001 03 20, edition 03/20 (footer "MACY 5001 03 20"; copy on a third-party broker site).
// Field listing: research/pdf-fields/markel-cyber-360-application.json
//
// NOT FILLABLE: the PDF has no form fields (it is meant to be printed and filled by hand), so fills
// 0 of 0 fields and only the answer sheet is built.
//
// Answer sheet: keyed to the printed header and questions 1, 2a-2d and 3a-3f (pages 1-2). Pages 3-9
// of the only copy we have were re-saved with broken fonts: the text there does not extract and does
// not render legibly, so those pages' questions could NOT be read or matched and are not on the
// sheet. The coverage note tells the visitor to answer them from the printed form. If a clean copy
// turns up, add those sections here.
//
// Left off the sheet on purpose: the fax number (we do not ask for one) and, in 2a/2b, the "projection
// for current year" counts and the per-type numbers of records transmitted / received / stored.
//
// Notes on matching:
// - "Full name of applicant" and "Title" at the top are a person's name, so they use signer_name /
//   signer_title; "Business name" is applicant_name.
// - The entity boxes (Individual, Partnership, Corporation, For profit, Not for profit, Other) are
//   covered by legal_form and entity_type together.
// - 2a "Revenue from e-commerce" asks for dollars; we ask for the share (atbay_pct_ecommerce).
// - 2a "Number of private data records" and 2c "largest number of records held at one time" both
//   use pii_record_count (people whose personal data you hold).
// - 2b "Financial or banking information" uses atbay_sensitive_info_types 'financial_accounts'.
// - 3a "internal staff manage IT" uses atbay_it_managed_by 'internal_it'.
// - 3b "dedicated internal senior manager for information security and privacy" uses markel_ciso
//   (shared with the supplemental, which asks about a CISO).
// - 3c IT budget uses axis_it_budget.
// - 3f is answered by written_security_policies plus arch_policy_annual_review (reviewed yearly).
import type { FormMap, Question } from '../types'
import { s, sHas } from './helpers'
import { MARKEL_SHARED } from './markel_shared'

const yn = { type: 'yesno' as const }
const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))

const markel_server_count: Question = {
  id: 'markel_server_count', section: 'basics', type: 'number', label: 'Number of servers',
  help: 'Servers are computers that run shared services, such as file storage, email or business software, for other users. Count cloud servers you run as well as ones in the office.',
}
const markel_workstation_count: Question = {
  id: 'markel_workstation_count', section: 'basics', type: 'number', label: 'Number of desktop computers or workstations',
}
const markel_portable_device_count: Question = {
  id: 'markel_portable_device_count', section: 'basics', type: 'number', label: 'Number of portable devices (laptops, tablets, company phones)',
}
const markel_office_locations: Question = {
  id: 'markel_office_locations', section: 'basics', type: 'number', label: 'Number of office locations (including the main office)',
}
const markel_data_retention_period: Question = {
  id: 'markel_data_retention_period', section: 'data', type: 'text',
  label: 'How long does the business keep private information about people?', placeholder: 'e.g. 7 years after the customer leaves',
}
const markel_data_disposal_method: Question = {
  id: 'markel_data_disposal_method', section: 'data', type: 'textarea',
  label: 'How is private information disposed of once it is no longer kept?',
}
const markel_encrypt_private_data: Question = {
  id: 'markel_encrypt_private_data', section: 'data', type: 'choice',
  label: 'Does the business encrypt private information about people?',
  help: 'Encryption scrambles data so it is unreadable without a key.',
  choices: c([['always', 'Yes, at all times'], ['partly', 'Partly'], ['no', 'No']]),
}
const markel_encryption_method: Question = {
  id: 'markel_encryption_method', section: 'data', type: 'textarea',
  label: 'Describe how it is encrypted (and, if only partly, what is not)',
  showIf: { q: 'markel_encrypt_private_data', in: ['always', 'partly'] },
}
const markel_it_infrastructure: Question = {
  id: 'markel_it_infrastructure', section: 'devices', type: 'textarea',
  label: 'Describe the business’s IT set-up (main systems, network and services)',
}
const markel_it_budget_change: Question = {
  id: 'markel_it_budget_change', section: 'devices', ...yn,
  label: 'Do you expect the IT budget to go up or down in the next 12 months?',
}
const markel_it_upkeep: Question = {
  id: 'markel_it_upkeep', section: 'devices', type: 'textarea',
  label: 'What does the business do to keep its IT systems up to date?',
}
const markel_major_it_changes: Question = {
  id: 'markel_major_it_changes', section: 'devices', ...yn,
  label: 'Are any major IT upgrades, overhauls or system changes planned for the next 12 months?',
}
const markel_major_it_changes_desc: Question = {
  id: 'markel_major_it_changes_desc', section: 'devices', type: 'textarea',
  label: 'Describe the planned changes', showIf: { q: 'markel_major_it_changes', eq: 'yes' },
}
const markel_rollback_plan: Question = {
  id: 'markel_rollback_plan', section: 'devices', ...yn,
  label: 'Is there a plan to go back to the old system if the move to the new one cannot be finished?',
  help: 'This is often called a roll-back plan.',
  showIf: { q: 'markel_major_it_changes', eq: 'yes' },
}
const markel_prelaunch_testing: Question = {
  id: 'markel_prelaunch_testing', section: 'devices', ...yn,
  label: 'Will the new system be tested thoroughly before it goes live?', showIf: { q: 'markel_major_it_changes', eq: 'yes' },
}
const markel_software_inventory: Question = {
  id: 'markel_software_inventory', section: 'devices', type: 'textarea',
  label: 'What kinds of software does the business use day to day, and what is each for?',
}

export const markel_cyber360: FormMap = {
  id: 'markel_cyber360',
  carrier: 'Markel',
  title: 'Markel Cyber 360 Insurance Application',
  formNumber: 'MACY 5001 03 20',
  edition: '03/20 (footer "MACY 5001 03 20"); copy on a third-party broker site, publication date not shown',
  kind: 'new_business',
  sourceUrl: 'https://medjames.com/assets/insurance-application/cyber-protection-package-general-and-professional-liability',
  recognize: {
    sha256: ['a89d70ebe611e9f28237a83e274652d0e7a9b4bfadf2f69a9201f48e81f33745'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: 'This PDF has no boxes that can be typed into (it is meant to be printed and filled by hand). Use the answer sheet below.',
  totalFields: 0,
  coverageNote: 'Answer sheet only, and only for the header and questions 1 to 3 (the first two pages). We could not read the later pages of the copy we have, so answer those from the printed form. Signatures, dates and any agent or broker section are left for you and your agent.',
  fills: [],
  sheet: [
    s('Header', 'signer_name', 'full name of the applicant (a person)'), s('Header', 'signer_title'),
    s('Header', 'applicant_name', 'business name'), s('Header', 'phone'), s('Header', 'contact_email'),
    s('Header', 'trv_mailing_street', 'mailing address, if different'), s('Header', 'trv_mailing_city'),
    s('Header', 'trv_mailing_state'), s('Header', 'trv_mailing_zip'),
    s('Header', 'address_street', 'primary business address'), s('Header', 'address_city'), s('Header', 'address_state'), s('Header', 'address_zip'),
    s('Header', 'website_domains'), s('Header', 'contact_name', 'contact person'), s('Header', 'contact_phone'),
    s('Header', 'year_established'), s('Header', 'naics'),
    s('Header', 'legal_form', 'individual / partnership / corporation / other'), sHas('Header', 'entity_type', 'nonprofit', 'for profit or not for profit'),
    s('1', 'business_description'),
    s('2a', 'employee_count'), s('2a', 'revenue_last_fy', 'most recent fiscal year'), s('2a', 'revenue_current_fy', 'projection for current year'),
    s('2a', 'atbay_pct_ecommerce', 'form asks for e-commerce revenue in dollars: total revenue times this share'),
    s('2a', 'card_txn_volume'), s('2a', 'pii_record_count', 'number of private data records'),
    s('2a', 'markel_server_count'), s('2a', 'markel_workstation_count'), s('2a', 'markel_portable_device_count'),
    s('2a', 'markel_office_locations'),
    s('2b', 'collects_card_data'), sHas('2b', 'atbay_sensitive_info_types', 'financial_accounts', 'financial or banking information'),
    s('2b', 'collects_phi'), s('2b', 'biometric_data'), s('2b', 'markel_geolocation_data'),
    s('2b', 'collects_ssn', 'also national ID numbers'), s('2b', 'markel_other_private_data'), s('2b', 'markel_other_private_data_desc'),
    s('2c', 'markel_data_retention_period'), s('2c', 'pii_record_count', 'largest number of records held at one time'),
    s('2c', 'markel_data_disposal_method'), s('2c', 'markel_data_law_compliance'), s('2c', 'markel_data_law_compliance_detail', 'if no'),
    s('2d', 'markel_encrypt_private_data'), s('2d', 'markel_encryption_method'),
    sHas('3a', 'atbay_it_managed_by', 'internal_it', 'internal staff manage IT systems'),
    s('3b', 'markel_ciso', 'dedicated internal senior manager for information security and privacy'),
    s('3c', 'markel_it_infrastructure'), s('3c', 'axis_it_budget', 'amount invested in IT'), s('3c', 'markel_it_budget_change'),
    s('3c', 'markel_it_upkeep'),
    s('3d', 'markel_major_it_changes'), s('3d', 'markel_major_it_changes_desc'), s('3d', 'markel_rollback_plan'), s('3d', 'markel_prelaunch_testing'),
    s('3e', 'markel_software_inventory'),
    s('3f', 'written_security_policies'), s('3f', 'arch_policy_annual_review', 'reviewed every year'),
  ],
  extraQuestions: [
    ...MARKEL_SHARED,
    markel_server_count, markel_workstation_count, markel_portable_device_count, markel_office_locations,
    markel_data_retention_period, markel_data_disposal_method, markel_encrypt_private_data, markel_encryption_method,
    markel_it_infrastructure, markel_it_budget_change, markel_it_upkeep, markel_major_it_changes, markel_major_it_changes_desc,
    markel_rollback_plan, markel_prelaunch_testing, markel_software_inventory,
  ],
}
