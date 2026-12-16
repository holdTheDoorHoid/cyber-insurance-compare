// Chubb (ACE American) - Chubb Cyber Enterprise Risk Management Policy - Cyber and Privacy Insurance Short Form Application
// Form PF-48163, edition 10/16. Field listing: research/pdf-fields/chubb-PF-48163-1016-cyber-erm-short-form.json
//
// NOT FILLABLE: the PDF has no form fields at all (it was exported from a Word template whose
// "Click here to enter text" boxes did not survive), so fills 0 of 0 fields and only the answer
// sheet is built.
//
// Answer sheet: sections 1-9 as printed. Only section 4 has printed sub-letters (4a-4f, with
// 4d1/4d2, 4e1/4e2, 4f1); in the other sections the sheet uses the section number plus a short
// note naming the question. Left off the sheet on purpose: the signature and date on page 6, the
// extra state signature blocks on page 7 (their signature and date lines, and the Kansas/Alaska
// electronic-delivery choice), and the Florida agent / Iowa broker block.
//
// Notes on matching:
// - "Applicant Type" and "Ownership Structure" were Word drop-downs whose options are not in the
//   PDF; the sheet points at entity_type and legal_form.
// - "% Domestic Revenue" is 100 minus our share of revenue from outside the US.
// - Section 2's activity question also asks whether over half of revenue comes from technology
//   products and services; that part is an extra question.
// - 3 (first question) also covers professional / E&O claims; that part is an extra question.
// - 4c is worded the other way round: Yes means NO end-of-life software AND patches applied.
// - 5 (second question) reuses corvus_media_rights; Chubb asks for WRITTEN permission or releases.
// - 7 (last question) is about checking a new vendor's bank account with the bank before setting it
//   up, which differs from our bank-detail-change question, so it is an extra.
// - 8b retro date uses cyber_first_purchased.
import type { FormMap, Question } from '../types'
import { s } from './helpers'
import { bzl_known_circumstances_detail } from './beazley_shared'
import { corvus_media_rights } from './corvus_shared'

const yn = { type: 'yesno' as const }
const ynu = { type: 'yesno_unknown' as const }

const chubb_new_markets: Question = {
  id: 'chubb_new_markets', section: 'basics', ...yn,
  label: 'In the next year, will the business take any product or service into a new market or territory where it is substantially different in scope or use from what it does now (including because of a merger or acquisition)?',
}
const chubb_new_markets_detail: Question = {
  id: 'chubb_new_markets_detail', section: 'basics', type: 'textarea',
  label: 'Describe the new market, territory or product', showIf: { q: 'chubb_new_markets', eq: 'yes' },
}
const chubb_tech_revenue_majority: Question = {
  id: 'chubb_tech_revenue_majority', section: 'basics', ...yn,
  label: 'Does more than half of the business’s revenue come from technology products or services (for example software, electronics or telecoms)?',
}
const chubb_prof_claims_3y: Question = {
  id: 'chubb_prof_claims_3y', section: 'history', ...yn,
  label: 'In the past 3 years, has the business had any actual or possible professional liability or errors and omissions (E&O) claims or incidents?',
  help: 'Professional liability or E&O claims say that the business’s advice, work or product was faulty and caused someone a loss.',
}
const chubb_emv_chip: Question = {
  id: 'chubb_emv_chip', section: 'data', ...ynu,
  label: 'Do all of the business’s card terminals (point-of-sale) accept chip cards?',
  showIf: { q: 'collects_card_data', eq: 'yes' },
}
const chubb_california_cmia: Question = {
  id: 'chubb_california_cmia', section: 'data', ...ynu,
  label: 'Does the business have operations or customers in California, or any duties under California’s Confidentiality of Medical Information Act (CMIA)?',
  help: 'The CMIA is a California law on keeping medical information private. It can apply to businesses outside healthcare that handle medical information.',
  showIf: { q: 'collects_phi', eq: 'yes' },
}
const chubb_consumer_products: Question = {
  id: 'chubb_consumer_products', section: 'basics', ...yn,
  label: 'Does the business sell products or services to consumers (individual people rather than businesses)?',
}
const chubb_fcra: Question = {
  id: 'chubb_fcra', section: 'data', ...ynu,
  label: 'Does the business comply with the Fair Credit Reporting Act (FCRA)?',
  help: 'The FCRA is a US law on collecting and using consumer credit reports and background checks, for example when checking a customer’s credit or screening job applicants.',
  showIf: { q: 'chubb_consumer_products', eq: 'yes' },
}
const chubb_trademark_screening: Question = {
  id: 'chubb_trademark_screening', section: 'people', ...yn,
  label: 'Has a lawyer checked the business’s trademarks, service marks, domain names and metatags to make sure they do not infringe anyone else’s rights?',
  help: 'Metatags are hidden words in a web page that tell search engines what the page is about.',
}
const chubb_customer_contingency: Question = {
  id: 'chubb_customer_contingency', section: 'backups', ...yn,
  label: 'If customers rely mainly on your product or service, is there a plan for how they would be supported if you could not provide it?',
}
const chubb_remote_funds_instructions: Question = {
  id: 'chubb_remote_funds_instructions', section: 'vendors', ...yn,
  label: 'Does the business accept instructions from clients to send or transfer money by phone, email, text message or similar?',
}
const chubb_vendor_bank_call: Question = {
  id: 'chubb_vendor_bank_call', section: 'vendors', ...yn,
  label: 'Before a new vendor or supplier is set up for payment, is their bank account checked by calling their bank directly?',
}
const chubb_eo_current: Question = {
  id: 'chubb_eo_current', section: 'history', ...yn,
  label: 'Does the business currently have errors and omissions (E&O) insurance for failures of its product or service?',
}
const chubb_eo_retro: Question = {
  id: 'chubb_eo_retro', section: 'history', type: 'date',
  label: 'Retroactive date on that E&O policy',
  help: 'The retroactive ("retro") date is printed on the policy. Claims about work done before it are not covered.',
  showIf: { q: 'chubb_eo_current', eq: 'yes' },
}
const chubb_media_current: Question = {
  id: 'chubb_media_current', section: 'history', ...yn,
  label: 'Does the business currently have media liability insurance?',
  help: 'Media liability insurance covers claims about published content, such as defamation or copyright infringement.',
}
const chubb_media_retro: Question = {
  id: 'chubb_media_retro', section: 'history', type: 'date',
  label: 'Retroactive date on that media liability policy',
  help: 'The retroactive ("retro") date is printed on the policy.',
  showIf: { q: 'chubb_media_current', eq: 'yes' },
}

export const chubb_pf48163: FormMap = {
  id: 'chubb_pf48163',
  carrier: "Chubb",
  title: "Chubb Cyber Enterprise Risk Management Policy - Cyber and Privacy Insurance Short Form Application",
  formNumber: "PF-48163",
  edition: "10/16",
  kind: 'new_business',
  sourceUrl: "https://chubb.com/us/asset/smallbusiness/cyber-erm--new-business-application-small-business-pf-48163.pdf",
  recognize: {
    sha256: ['78ae20772d63f7903ef0fc8f231dc4a72e39cdedca0985caa1bdf89527cacbb8'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: "This PDF has no boxes that can be typed into (it is meant to be printed and filled by hand). Use the answer sheet below.",
  totalFields: 0,
  coverageNote: 'Answer sheet only. Signatures, dates and the agent or broker block are left for you and your agent.',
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
    s('2', 'chubb_new_markets', 'new markets or territories'), s('2', 'chubb_new_markets_detail'),
    s('2', 'restricted_industry_activities', 'one Yes/No covering a long list of activities: read the form’s list'),
    s('2', 'chubb_tech_revenue_majority', 'part of the same Yes/No'),
    s('3', 'cyber_incident_3y', 'incidents or claims in 3 years'), s('3', 'claims_3y'), s('3', 'media_complaints_3y'),
    s('3', 'chubb_prof_claims_3y'),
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
    s('7', 'chubb_remote_funds_instructions', 'only if applying for cyber crime cover'),
    s('7', 'fundstransfer_oob_verify', 'call-back to a number on file, or a customer identity code'),
    s('7', 'dual_approval_wire'),
    s('7', 'chubb_vendor_bank_call'),
    s('8a', 'chubb_eo_current'), s('8a', 'chubb_eo_retro'),
    s('8b', 'cyber_current_coverage'), s('8b', 'cyber_first_purchased', 'retro date'),
    s('8c', 'chubb_media_current'), s('8c', 'chubb_media_retro'),
    s('9', 'limit_requested', 'policy-level aggregate limit'), s('9', 'retention_requested'),
    s('9', 'coverage_notes', 'further commentary about desired coverages'),
    s('Signature', 'signer_title'),
    s('State signature blocks', 'signer_name', 'print name and title'), s('State signature blocks', 'contact_email'),
    s('State signature blocks', 'contact_phone'),
  ],
  extraQuestions: [
    chubb_new_markets, chubb_new_markets_detail, chubb_tech_revenue_majority, chubb_prof_claims_3y, bzl_known_circumstances_detail,
    chubb_emv_chip, chubb_california_cmia, chubb_consumer_products, chubb_fcra, chubb_trademark_screening, corvus_media_rights,
    chubb_customer_contingency, chubb_remote_funds_instructions, chubb_vendor_bank_call, chubb_eo_current, chubb_eo_retro,
    chubb_media_current, chubb_media_retro,
  ],
}
