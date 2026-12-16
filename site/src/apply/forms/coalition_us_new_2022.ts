// Coalition - Coalition Cyber Policy Application (US)
// Form CYUSP-00NA-1022-01, edition 10/22 (file label 202302). Field listing: research/pdf-fields/coalition-CYUSP-00NA-1022-01-cyber-application.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Named Insured
//      hdr  applicant_address                  text           Address/city/state/zip
//      hdr  website_domains                    text           Website and email domain(s)
//      hdr  industry                           text           Industry
//      hdr  employee_count                     choice         No. of employees
//      hdr  revenue_next_12m                   currency       Revenue (expected next 12 months)
//      hdr  gross_profit_or_net_revenue        currency       Gross profit / net revenue
//      hdr  biz_adult_content                  yes_no         Engaged in adult content?
//      hdr  biz_crypto                         yes_no         Cryptocurrency or blockchain?
//      hdr  biz_gambling                       yes_no         Gambling?
//      hdr  biz_payment_processor              yes_no         Payment processing?
//      hdr  biz_msp                            yes_no         MSP/MSSP/remote network administration provider?
//        1  cyber_incident_3y                  yes_no         Cyber incident, claim or loss in past 3 years (insured or not)?
//       1a  cyber_incident_count_3y            number         Number of claims/incidents
//       1b  cyber_incident_total_loss          currency       Total claims/loss amount
//       1c  cyber_incident_over_25k            yes_no         Any single claim/loss > $25,000?
//       1d  cyber_incident_description         text           Description and remediation
//        2  known_circumstances                yes_no         Knowledge of any fact/circumstance that could give rise to a claim?
//        3  encryption_endpoints               yes_no         Encryption on laptops, desktops, portable media?
//        4  collects_pci_pii_phi               yes_no         Collects/stores/has access to PCI, PII or PHI (non-employee)?
//       4a  card_txn_volume                    number         Estimated annual payment card transaction volume
//       4b  pii_record_count                   number         Number of PII/PHI records
//        5  backups_offline_weekly             yes_no_na      At least weekly backups of critical data/systems offline or on separate network?
//       6a  mfa_email                          yes_no_na      MFA enforced for email
//       6b  mfa_vpn                            yes_no_na      MFA enforced for VPN
//       6c  mfa_remote_access                  yes_no_na      MFA enforced for RDP/RDWeb/other remote access
//       6d  mfa_privileged                     yes_no_na      MFA on network/cloud admin or privileged accounts
//       7a  fundstransfer_secondary_verify_5k  yes_no_na      Secondary communication to validate funds transfer requests > $5,000
//       7b  fundstransfer_secondary_verify_25k yes_no_na      Same for > $25,000
//       7c  bank_detail_change_verify          yes_no_na      Validate any request to change banking details
//        8  tech_eo_concurrent                 yes_no_na      Active tech E&O policy concurrent?
//        9  prof_eo_concurrent                 yes_no_na      Active E&O/professional indemnity policy concurrent?
//       10  media_complaints_3y                yes_no_na      Complaints about website/advertising/social content in last 3 years?
//      10a  media_complaints_detail            text           Explain
//       11  media_takedown_procedure           yes_no_na      Procedures to remove infringing/privacy-violating content?
//      sig  security_contact                   text           Security contact email/phone; policyholder email
import type { FormMap } from '../types'

export const coalition_us_new_2022: FormMap = {
  id: 'coalition_us_new_2022',
  carrier: "Coalition",
  title: "Coalition Cyber Policy Application (US)",
  formNumber: "CYUSP-00NA-1022-01",
  edition: "10/22 (file label 202302)",
  kind: 'new_business',
  sourceUrl: "https://cdn.intelligencebank.com/us/share/NMXD/DX90l/Xo8rX/original/Coalition-Cyber-USA-NEWAPP-COMBINED-202302",
  recognize: {
    sha256: ['7ea59214eec314ae38ebeec3b2d709431f1aa23016b7787a78cf348569770c6e'],
    fieldSignature: ["1 Name Insured 2", "12 Gross Profit 2", "msp1", "Question 2b", "Question 5b", "Question 6c2", "Question 7b2", "Question 9a2"],
  },
  fillable: true,
  totalFields: 79,
  fills: [],
  sheet: [],
}
