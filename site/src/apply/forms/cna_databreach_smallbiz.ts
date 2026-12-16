// CNA - Confidential Application for CNA Data Breach and Privacy Event Expense Insurance
// Form (not shown), edition unknown (legacy). Field listing: research/pdf-fields/cna-SmallBizAppDataBreach.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Company, address, website, contact, agency
//        1  years_in_business                  number         Number of years in business
//        1  state_of_operation                 text           State located
//        1  revenue_last_fy                    currency       Annual gross revenue current/next year
//        1  industry                           text           Industry
//        1  desired_effective_date             date           Desired effective date
//        1  cyber_current_coverage             date           Inception of first cyber policy; desired retro date
//        2  coverage_limits_requested          text           Limit/retention selection
//        3  payment_platform_vendor            text           Platform / outsourced services vendor (First Data, PayPal, other)
//        4  claims_5y                          yes_no         Complaints/claims/litigation (privacy, identity theft, DoS etc.); how many in 5 
//        5  known_circumstances                yes_no         Aware of prior incident/circumstance that could give rise to claim
import type { FormMap } from '../types'

export const cna_databreach_smallbiz: FormMap = {
  id: 'cna_databreach_smallbiz',
  carrier: "CNA",
  title: "Confidential Application for CNA Data Breach and Privacy Event Expense Insurance",
  formNumber: "(not shown)",
  edition: "unknown (legacy)",
  kind: 'new_business',
  sourceUrl: "https://www.cna.com/web/wcm/connect/46a07069-7aee-4721-a8bf-ebf3759e89ac/SmallBizAppDataBreach_CNA.pdf?fid",
  recognize: {
    sha256: ['73e0414504901328b8dd9283a10d21d69ae732ac47777664c23ad91628ce36ad'],
    fieldSignature: ["Radio Button 26", "Text Field 188", "Text Field 184", "Text Field 198", "Radio Button 3", "Text Field 208", "Radio Button 16", "Radio Button 22"],
  },
  fillable: true,
  totalFields: 52,
  fills: [],
  sheet: [],
}
