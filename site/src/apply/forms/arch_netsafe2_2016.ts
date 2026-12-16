// Arch - Application for Arch NetSafe 2.0 (Network Security & Privacy, Tech E&O, Media)
// Form 00 NPL0151 00 07 16, edition 07/16. Field listing: research/pdf-fields/arch-00NPL0151000716-netsafe-2.0-application.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Name
//        1  applicant_address                  text           Address
//        1  year_established                   date           Date of formation
//        1  website_domains                    text           Website
//        1  business_description               text           Description of operations
//        1  subsidiaries_list                  text           Subsidiaries/affiliates
//        1  employee_count                     number         Employees
//        1  location_count                     number         Branch offices and server locations
//      fin  revenue_last_fy                    currency       Gross revenue past 12 months
//      fin  revenue_next_12m                   currency       Projected revenue
//      fin  pct_revenue_foreign                percent        % outside US
//      fin  mna_12m                            yes_no         Merger/acquisition/change of control
//       c1  pii_record_types                   multi_choice   Private info types stored/processed with record counts: SSN, state ID, medical, 
//       c1  pii_record_count                   number         Records processed per year / stored at once
//       c2  data_deletion_process              yes_no         Process for deleting private info when not needed
//      c3a  hipaa_compliant                    yes_no_na      HIPAA compliant
//      c3b  glba_compliant                     yes_no_na      GLBA compliant
//       c4  compliance_audit_owner             text           Who is responsible and what auditing for compliance
//       c5  collects_card_data                 yes_no         Accept/store/process cards next 12 months
//      c5a  pci_level                          choice         PCI level
//      c5b  pci_assessment_12m                 yes_no         QSA audit in last 12 months
//       c6  card_txn_volume                    number         Expected card transactions
//       c7  card_numbers_stored                number         Card account numbers stored
//       n1  outsourced_services                multi_choice   Providers: hosting, colo, MSSP, ASP, data storage, payroll, benefits, HR
//       n2  data_sharing_agreements            yes_no         Data sharing agreements with third parties
//      n2a  vendor_security_requirements       yes_no         Contracts require vendor controls as protective as yours
//      n2b  vendor_indemnity                   yes_no         Vendors must defend/indemnify
import type { FormMap } from '../types'

export const arch_netsafe2_2016: FormMap = {
  id: 'arch_netsafe2_2016',
  carrier: "Arch",
  title: "Application for Arch NetSafe 2.0 (Network Security & Privacy, Tech E&O, Media)",
  formNumber: "00 NPL0151 00 07 16",
  edition: "07/16",
  kind: 'new_business',
  sourceUrl: "https://insurance.archgroup.com/wp-content/uploads/sites/2/00NPL0151000716_Branded-CN-002.pdf",
  recognize: {
    sha256: ['d0423fdaf7d6db8a680e6913f0016d6d2f321711ce3b6f0df0d79c752a6155d8'],
    fieldSignature: ["Are you presently involved in or considering any merger acquisition or change in control Yes", "installed Yes", "Do you have legal review of your content performed by staff or outside attorney Yes", "being applied for Yes", "Gross Revenue Past 12 Months", "Supe", "13EXP2", "CLIENTRow2"],
  },
  fillable: true,
  totalFields: 231,
  fills: [],
  sheet: [],
}
