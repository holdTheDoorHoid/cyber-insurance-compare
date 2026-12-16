// Chubb (ACE American) - Chubb Cyber Enterprise Risk Management Policy - Cyber and Privacy Insurance Short Form Application
// Form PF-48163, edition 10/16. Field listing: research/pdf-fields/chubb-PF-48163-1016-cyber-erm-short-form.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Applicant name
//        1  applicant_address                  text           Address
//        1  subsidiaries_list                  text           Subsidiaries for which coverage desired
//        1  entity_type                        choice         Applicant type / ownership structure
//        1  year_established                   number         Year established
//        1  website_domains                    text           Website
//        1  revenue_last_fy                    currency       Global revenue prior fiscal year
//        1  revenue_current_fy                 currency       Global revenue current fiscal year
//        1  pct_revenue_domestic               percent        % domestic revenue
//        1  pct_revenue_online                 percent        % online revenue
//        1  employee_count                     number         Total employees
//        1  pii_record_count                   number         Max unique persons/orgs whose Protected Information could be compromised
//        1  desired_effective_date             date           Desired effective date
//        2  business_description               text           Class of business / description of operations
//        2  new_markets_next_year              yes_no         New markets/products substantially different within a year (incl. M&A)?
//        2  restricted_industry_activities     yes_no         Financial institution, crypto exchange, TPA, payment processor, data broker, soc
//        3  cyber_incident_3y                  yes_no         Any professional/E&O/tech/media/cyber incidents or claims in 3 years?
//        3  known_circumstances                yes_no         Aware of circumstances that could give rise to a claim?
//        3  cyber_incident_description         text           Details
//       4a  third_party_security_software      yes_no         Third-party software protecting network (AV, encryption, firewalls)?
//       4b  incident_response_plan             yes_no_unknown IR plans for breaches and BI established?
//       4c  eol_software_none_and_patched      yes_no_unknown No end-of-life software/hardware and patches applied per manufacturer?
//       4d  collects_card_data                 yes_no         Website/system/phone captures payment card info?
//      4d1  card_emv_chip                      yes_no_unknown All POS terminals chip-enabled?
//      4d2  pci_compliant                      yes_no_unknown Self-attested PCI compliant in past 12 months?
//       4e  collects_phi                       yes_no         Captures medical records/PHI?
//      4e1  hipaa_compliant                    yes_no_unknown Compliant with HIPAA/HITECH?
//      4e2  california_cmia                    yes_no_unknown Operations/customers in California or CMIA responsibilities?
//       4f  consumer_products                  yes_no         Provides consumer products/services?
//      4f1  fcra_compliant                     yes_no_unknown Compliant with Fair Credit Reporting Act?
//       5a  media_trademark_legal_screening    yes_no         Legal counsel screened trademarks/domain/metatags?
//       5b  media_written_permissions          yes_no         Written permission from third-party content providers?
//       5c  media_legal_review                 yes_no         Legal counsel reviews content / takedown?
//       6a  backup_tested_annually             yes_no         Backup/recovery implemented, documented, tested at least annually?
//       6b  bi_contingency_plan                yes_no         Contingency plan if customer dependent on product/service?
//       7a  accepts_funds_instructions_remote  yes_no         Accepts funds transfer info via phone/email/text?
//       7b  fundstransfer_callback_verify      yes_no         Authenticates instructions by call-back/ID code?
//       7c  dual_approval_wire                 yes_no         Approval by >1 person for wires?
//       7d  vendor_bank_verify                 yes_no         Verifies vendor bank accounts by call to bank before setup?
//       8a  tech_eo_current                    yes_no         Currently buys E&O? retro date
//       8b  cyber_current_coverage             yes_no         Currently buys cyber/privacy? retro date
//       8c  media_current_coverage             yes_no         Currently buys media liability?
//        9  coverage_limits_requested          text           Desired limits/retentions/waiting periods per coverage
import type { FormMap } from '../types'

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
  notFillableReason: "This PDF has no fillable fields (it is meant to be printed and filled by hand). Use the answer sheet below.",
  totalFields: 0,
  fills: [],
  sheet: [],
}
