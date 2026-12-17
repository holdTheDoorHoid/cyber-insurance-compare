// Chubb (ACE American) - Chubb Digitech Enterprise Risk Management Policy - Technology E&O, Cyber
// and Privacy Insurance Short Form Application
// Form PF-48204, edition 10/16. Field listing: research/pdf-fields/chubb-PF-48204-digitech-erm-short-form.json
//
// NOT FILLABLE: the PDF has no form fields at all (like its sibling PF-48163 it was exported from a
// Word template whose "Click here to enter text" boxes did not survive), so fills 0 of 0 fields and
// only the answer sheet is built.
//
// This is the technology-company version of PF-48163 (chubb_pf48163.ts): sections 1-6 are the same
// questions, 7 (Technology E&O) is new, and the old 7-9 are printed here as 8-10. The sheet reuses the
// PF-48163 questions by id. Only 4 and 7 have printed sub-letters; elsewhere the sheet uses the
// section number plus a short note. Left off the sheet on purpose: the signature and date on page 8,
// the extra state signature blocks on page 9 (their signature and date lines and the Kansas/Alaska
// electronic-delivery choice), and the Florida agent / Iowa broker block.
//
// Notes on matching:
// - Section 2's table of revenue by ~45 technology product types is one free-text answer
//   (chubbdt_revenue_by_product); the visitor copies the percentages into the table.
// - Section 2's activity question lists more activities than PF-48163's and ends by asking whether
//   more than half of revenue comes from NON-technology products and services (its examples name
//   technology products; we follow the printed words and flag it in the note).
// - 3 (first question) covers professional, E&O, technology, media and cyber incidents or claims;
//   the sheet lists our cyber, privacy-claim, media and professional-claim questions under it.
// - 4c is worded the other way round: Yes means NO end-of-life software AND patches applied.
// - 7d and 7f were Word drop-downs whose percentage bands are not in the PDF; the sheet gives the
//   visitor's percentage.
// - 7i1 uses its own percentage of revenue from subcontracted work; 7k only applies when more than
//   half of revenue is from the US federal government.
// - 10: only the policy-level aggregate limit and retention, and the commentary box, are on the
//   sheet; the per-coverage limits, sub-limits, waiting periods and options are for the broker.
import type { FormMap, Question } from '../types'
import { s } from './helpers'

const yn = { type: 'yesno' as const }
const pct = { type: 'percent' as const }
const EO = { q: 'chubbdt_tech_eo_wanted', eq: 'yes' } as const

// ------------------------------------------------------------------ Extra questions
const chubbdt_revenue_by_product: Question = {
  id: 'chubbdt_revenue_by_product', section: 'basics', type: 'textarea',
  label: 'Split your current revenue by type of technology product or service (% of the total for each)',
  help: 'For example: software development 60%, web hosting 25%, technical support 15%. The percentages should add up to 100.',
}
const chubbdt_nontech_revenue_majority: Question = {
  id: 'chubbdt_nontech_revenue_majority', section: 'basics', ...yn,
  label: 'Does more than half of the business’s revenue come from products or services that are NOT technology?',
}
const chubbdt_activities_detail: Question = {
  id: 'chubbdt_activities_detail', section: 'basics', type: 'textarea',
  label: 'If the business does any of the listed activities, or most of its revenue is not from technology: give details',
}
const chubbdt_tech_eo_wanted: Question = {
  id: 'chubbdt_tech_eo_wanted', section: 'coverage', ...yn,
  label: 'Do you want technology errors and omissions (Tech E&O) cover on this Chubb policy?',
  help: 'Tech E&O covers claims that the business’s technology product or service failed or was faulty and caused a customer a loss.',
}
const chubbdt_largest_contract: Question = {
  id: 'chubbdt_largest_contract', section: 'basics', type: 'currency', showIf: EO,
  label: 'Yearly revenue from your largest current customer contract',
}
const chubbdt_avg_contract_value: Question = {
  id: 'chubbdt_avg_contract_value', section: 'basics', type: 'currency', showIf: EO,
  label: 'Average value of a customer contract',
}
const chubbdt_avg_contract_months: Question = {
  id: 'chubbdt_avg_contract_months', section: 'basics', type: 'number', showIf: EO,
  label: 'Average length of a customer contract, in months',
}
const chubbdt_written_contracts_pct: Question = {
  id: 'chubbdt_written_contracts_pct', section: 'vendors', ...pct, showIf: EO,
  label: 'Share of customers you have a written contract, purchase order or user agreement with (%)',
}
const chubbdt_contract_legal_review: Question = {
  id: 'chubbdt_contract_legal_review', section: 'vendors', ...yn, showIf: EO,
  label: 'Does a qualified lawyer review all of the business’s important contracts (key vendor contracts, the standard customer contract, and heavily changed contracts for larger customers)?',
}
const chubbdt_consequential_disclaimer_pct: Question = {
  id: 'chubbdt_consequential_disclaimer_pct', section: 'vendors', ...pct, showIf: EO,
  label: 'Share of your customer contracts that exclude liability for consequential damages (%)',
  help: 'Consequential damages are indirect losses, such as a customer’s lost profits, as opposed to the direct cost of the faulty product or service.',
}
const chubbdt_liability_cap_pct: Question = {
  id: 'chubbdt_liability_cap_pct', section: 'vendors', ...pct, showIf: EO,
  label: 'Share of your customer contracts that limit your liability to the price of the product or service (%)',
}
const chubbdt_warranty_disclaimer_pct: Question = {
  id: 'chubbdt_warranty_disclaimer_pct', section: 'vendors', ...pct, showIf: EO,
  label: 'Share of your customer contracts that include a warranty disclaimer (%)',
  help: 'A warranty disclaimer is a clause saying the business makes no promises about the product beyond what the contract states.',
}
const chubbdt_acceptance_procedures: Question = {
  id: 'chubbdt_acceptance_procedures', section: 'people', ...yn, showIf: EO,
  label: 'Are there formal procedures for customer acceptance, milestone tracking and customer sign-off on projects?',
}
const chubbdt_quality_control: Question = {
  id: 'chubbdt_quality_control', section: 'people', ...yn, showIf: EO,
  label: 'Is there a written, formal quality control program (including software development methods, if you develop software)?',
}
const chubbdt_uses_subcontractors: Question = {
  id: 'chubbdt_uses_subcontractors', section: 'vendors', ...yn, showIf: EO,
  label: 'Does the business use independent contractors or subcontractors?',
}
const chubbdt_subcontracted_revenue_pct: Question = {
  id: 'chubbdt_subcontracted_revenue_pct', section: 'vendors', ...pct,
  label: 'Share of revenue from work passed on to subcontractors (%)', showIf: { q: 'chubbdt_uses_subcontractors', eq: 'yes' },
}
const chubbdt_sub_eo_required: Question = {
  id: 'chubbdt_sub_eo_required', section: 'vendors', ...yn, showIf: { q: 'chubbdt_uses_subcontractors', eq: 'yes' },
  label: 'Must subcontractors carry professional liability or Tech E&O insurance with limits of at least $1,000,000?',
}
const chubbdt_sub_indemnity: Question = {
  id: 'chubbdt_sub_indemnity', section: 'vendors', ...yn, showIf: { q: 'chubbdt_uses_subcontractors', eq: 'yes' },
  label: 'Do subcontractors sign written contracts that make them cover the business’s losses or claims caused by their work?',
  help: 'This kind of clause is called an indemnity or hold-harmless agreement.',
}
const chubbdt_rev_state_local_pct: Question = {
  id: 'chubbdt_rev_state_local_pct', section: 'basics', ...pct, showIf: EO,
  label: 'Share of revenue from work for state or local governments (%)',
}
const chubbdt_rev_federal_pct: Question = {
  id: 'chubbdt_rev_federal_pct', section: 'basics', ...pct, showIf: EO,
  label: 'Share of revenue from work for the US federal government (%)',
}
const FEDERAL: Question['showIf'] = { q: 'chubbdt_rev_federal_pct', range: [50.01, null] }
const chubbdt_federal_role: Question = {
  id: 'chubbdt_federal_role', section: 'basics', type: 'choice', showIf: FEDERAL,
  label: 'On federal work, is the business the prime contractor or a subcontractor to the prime contractor?',
  help: 'The prime contractor holds the contract with the government directly.',
  choices: [{ v: 'prime', label: 'Prime contractor' }, { v: 'sub_to_prime', label: 'Subcontractor to the prime contractor' }],
}
const chubbdt_far_contracts: Question = {
  id: 'chubbdt_far_contracts', section: 'basics', ...yn, showIf: FEDERAL,
  label: 'Does the business mainly use Federal Acquisition Regulation (FAR) contracts, or make sure the required FAR terms are passed down into its own contracts?',
  help: 'The FAR is the set of rules for US federal government purchasing. "Flow-down" terms are clauses a prime contractor must copy into its subcontracts.',
}

export const chubb_digitech_pf48204: FormMap = {
  id: 'chubb_digitech_pf48204',
  carrier: "Chubb (ACE American)",
  title: "Chubb Digitech Enterprise Risk Management Policy - Technology E&O, Cyber and Privacy Insurance Short Form Application",
  formNumber: "PF-48204",
  edition: "10/16 (PDF modified Jun 2021)",
  kind: 'new_business',
  sourceUrl: "https://www.chubb.com/us/asset/smallbusiness/digitech-erm--new-business-application-small-business-pf-48204.pdf",
  recognize: {
    sha256: ['fd8965758a1de16de14289274385f3edd6350c7a831f10b614132f3cc258231d'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: "This PDF has no boxes that can be typed into (it is meant to be printed and filled by hand). Use the answer sheet below.",
  totalFields: 0,
  coverageNote: 'Answer sheet only. Signatures, dates and the agent or broker block are left for you and your agent. The per-coverage limits in section 10 are for you and your broker.',
  fills: [],
  sheet: [
    s('1', 'desired_effective_date'), s('1', 'applicant_name'),
    s('1', 'address_street'), s('1', 'address_city'), s('1', 'address_state'), s('1', 'address_zip'),
    s('1', 'has_subsidiaries'), s('1', 'subsidiaries_list', 'subsidiaries to be covered'),
    s('1', 'entity_type', 'applicant type / ownership structure'), s('1', 'legal_form', 'applicant type / ownership structure'),
    s('1', 'year_established'), s('1', 'website_domains'),
    s('1', 'revenue_last_fy', 'global revenue, prior fiscal year'), s('1', 'revenue_current_fy', 'global revenue, current fiscal year'),
    s('1', 'pct_revenue_foreign', '% domestic revenue = 100 minus this'), s('1', 'pct_revenue_online'),
    s('1', 'employee_count'),
    s('1', 'pii_record_count', 'unique people AND organizations, including employees and data vendors hold for you'),
    s('2', 'industry', 'class of business'), s('2', 'business_description'),
    s('2', 'chubbdt_revenue_by_product', 'copy each percentage into the table'),
    s('2', 'chubb_new_markets', 'new markets or territories'), s('2', 'chubb_new_markets_detail'),
    s('2', 'restricted_industry_activities', 'one Yes/No covering a long list of activities: read the form’s list'),
    s('2', 'chubbdt_nontech_revenue_majority', 'part of the same Yes/No; the form’s examples name technology products, so check the wording with your broker'),
    s('2', 'chubbdt_activities_detail'),
    s('3', 'cyber_incident_3y', 'incidents or claims in 3 years'), s('3', 'claims_3y'), s('3', 'media_complaints_3y'),
    s('3', 'chubb_prof_claims_3y', 'includes technology E&O'),
    s('3', 'known_circumstances'),
    s('3', 'cyber_incident_description', 'comments: date, amount paid or reserved, status'), s('3', 'bzl_known_circumstances_detail'),
    s('4a', 'firewall', 'any third-party security software'), s('4a', 'antivirus'), s('4a', 'encryption_at_rest'),
    s('4b', 'incident_response_plan', 'for data breaches'), s('4b', 'bcp_drp_plan', 'for business interruption'),
    s('4c', 'eol_software', 'worded the other way: Yes = no end-of-life software'), s('4c', 'patch_process', 'and updates installed as the maker advises'),
    s('4d', 'collects_card_data'), s('4d1', 'chubb_emv_chip'), s('4d2', 'pci_compliant', 'self-attested in the past 12 months'),
    s('4e', 'collects_phi'), s('4e1', 'hipaa_compliant', 'HIPAA and the HITECH Act'), s('4e2', 'chubb_california_cmia'),
    s('4f', 'chubb_consumer_products'), s('4f1', 'chubb_fcra'),
    s('5', 'chubb_trademark_screening', 'only if applying for media cover'),
    s('5', 'corvus_media_rights', 'written permission or releases from contributors, including freelancers'),
    s('5', 'media_legal_review', 'a lawyer reviews content before publication'),
    s('5', 'media_takedown_procedure', 'or when deciding whether to remove it after a complaint'),
    s('6', 'backup_tested_annually', 'backup and recovery documented and tested yearly for mission-critical systems'),
    s('6', 'chubb_customer_contingency'),
    s('7', 'chubbdt_tech_eo_wanted', 'section 7 is only for applicants who want Tech E&O'),
    s('7a', 'chubbdt_largest_contract'), s('7b', 'chubbdt_avg_contract_value'), s('7c', 'chubbdt_avg_contract_months'),
    s('7d', 'chubbdt_written_contracts_pct', 'pick the matching band'),
    s('7e', 'chubbdt_contract_legal_review'),
    s('7f1', 'chubbdt_consequential_disclaimer_pct', 'pick the matching band'),
    s('7f2', 'chubbdt_liability_cap_pct', 'pick the matching band'),
    s('7f3', 'chubbdt_warranty_disclaimer_pct', 'pick the matching band'),
    s('7g', 'chubbdt_acceptance_procedures'), s('7h', 'chubbdt_quality_control'),
    s('7i', 'chubbdt_uses_subcontractors'), s('7i1', 'chubbdt_subcontracted_revenue_pct'),
    s('7i2', 'chubbdt_sub_eo_required'), s('7i3', 'chubbdt_sub_indemnity'),
    s('7j1', 'chubbdt_rev_state_local_pct'), s('7j2', 'chubbdt_rev_federal_pct'),
    s('7k1', 'chubbdt_federal_role', 'only if over half of revenue is federal'),
    s('7k2', 'chubbdt_far_contracts', 'only if over half of revenue is federal'),
    s('8', 'chubb_remote_funds_instructions', 'only if applying for cyber crime cover'),
    s('8', 'fundstransfer_oob_verify', 'call-back to a number on file, or a customer identity code'),
    s('8', 'dual_approval_wire'),
    s('8', 'chubb_vendor_bank_call'),
    s('9a', 'chubb_eo_current'), s('9a', 'chubb_eo_retro'),
    s('9b', 'cyber_current_coverage'), s('9b', 'cyber_first_purchased', 'retro date'),
    s('9c', 'chubb_media_current'), s('9c', 'chubb_media_retro'),
    s('10', 'limit_requested', 'policy-level aggregate limit'), s('10', 'retention_requested'),
    s('10', 'coverage_notes', 'further commentary about desired coverages'),
    s('Signature', 'signer_title'),
    s('State signature blocks', 'signer_name', 'print name and title'), s('State signature blocks', 'contact_email'),
    s('State signature blocks', 'contact_phone'),
  ],
  extraQuestions: [
    chubbdt_revenue_by_product, chubbdt_nontech_revenue_majority, chubbdt_activities_detail, chubbdt_tech_eo_wanted,
    chubbdt_largest_contract, chubbdt_avg_contract_value, chubbdt_avg_contract_months, chubbdt_written_contracts_pct,
    chubbdt_contract_legal_review, chubbdt_consequential_disclaimer_pct, chubbdt_liability_cap_pct,
    chubbdt_warranty_disclaimer_pct, chubbdt_acceptance_procedures, chubbdt_quality_control, chubbdt_uses_subcontractors,
    chubbdt_subcontracted_revenue_pct, chubbdt_sub_eo_required, chubbdt_sub_indemnity, chubbdt_rev_state_local_pct,
    chubbdt_rev_federal_pct, chubbdt_federal_role, chubbdt_far_contracts,
  ],
}
