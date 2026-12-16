// The Hartford - CyberChoice Premier Application (Lower Revenue)
// Form CB 00 H027 01 0618, edition 06/2018. Field listing: research/pdf-fields/hartford-CB-00-H027-01-0618-cyberchoice-premier-lower-revenue.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Applicant company
//        1  applicant_address                  text           Address
//        1  industry                           text           Nature of business and SIC/NAICS
//        1  website_domains                    text           Website
//        2  cyber_current_coverage             yes_no         Cyber currently purchased? date first purchased, limits, retention, carrier, pre
//       3a  subsidiaries_list                  text           Subsidiaries (name, nature, date, ownership %)
//       3b  total_assets                       currency       Total assets (last two FYs)
//       3b  revenue_last_fy                    currency       US and foreign revenues (last two FYs)
//       3c  employee_count                     number         Current employees
//       3d  mna_12m                            yes_no         Merger/acquisition/asset sale past 24 months or next 12
//       4a  known_circumstances                yes_no         Knowledge of any matter that may give rise to cyber claim
//       4b  prior_incidents_reportable         yes_no         If currently insured, facts/claims that could have been reported
//       4c  cyber_incident_3y                  yes_no         If not insured, facts/claims that would have been reportable
//       4d  biz_crypto                         yes_no         Crypto offerings/mining/trading/exchange/storage
//       4e  pii_record_count                   choice         People whose NPI is handled
//       4f  backups_offline_isolated           yes_no         Regular backups of critical data, recent backups offline and isolated
//       4g  patch_frequency                    choice         Frequency of security patches
//       4h  security_tools_basic               yes_no         Firewalls, AV, passwords/authentication
//       4i  encryption_portable                yes_no         Encrypts all info leaving physical control (strong encryption)
//       4j  media_editorial_policy             yes_no         Written editorial policies & IP review (media only)
//       4k  media_trademark_screening          yes_no         Trademarks acquired in 3 years; screened
//       4l  media_allegation_response          yes_no         Formal policy for allegations of libel/infringement
import type { FormMap } from '../types'

export const hartford_cc_premier_ll: FormMap = {
  id: 'hartford_cc_premier_ll',
  carrier: "The Hartford",
  title: "CyberChoice Premier Application (Lower Revenue)",
  formNumber: "CB 00 H027 01 0618",
  edition: "06/2018",
  kind: 'new_business',
  sourceUrl: "https://hig-res.cloudinary.com/image/upload/cyber_choice_application_short.pdf",
  recognize: {
    sha256: ['20198ac252b915adab0d69592a1e41bc13e91df886ba812ca1805401f7e2f493'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: "This PDF has no fillable fields (it is meant to be printed and filled by hand). Use the answer sheet below.",
  totalFields: 0,
  fills: [],
  sheet: [],
}
