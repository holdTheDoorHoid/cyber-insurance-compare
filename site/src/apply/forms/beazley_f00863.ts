// Beazley - Cyber Insurance Application (revenue below $250M)
// Form F00863, edition 04/2023. Field listing: research/pdf-fields/beazley-F00863-0423-cyber-application-below-250m.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Full name
//      hdr  applicant_address                  text           HQ address
//      hdr  business_description               text           Business description
//      hdr  naics                              text           NAICS
//      hdr  website_domains                    text           Website URLs
//      hdr  employee_count                     number         Employees
//        1  revenue_last_fy                    currency       Total revenue most recent FY
//        1  revenue_current_fy                 currency       Total revenue current FY (projected)
//        2  revenue_outside_us                 percent        Revenue-generating operations outside domiciled country (percentage)
//        3  security_contact                   text           Cybersecurity point of contact name/title/email/phone
//        4  restricted_industry_activities     yes_no_na      Adult/gambling/cannabis; crypto/payment processing/debt collection; data hosting
//        5  mfa_remote_access                  yes_no_na      MFA for remote access (cloud and on-prem, incl VPN)
//        6  mfa_email                          yes_no_na      MFA for web-based email
//        7  email_security_controls            multi_choice   Incoming email controls: malicious attachments / malicious links / tag external
//        8  phishing_training_frequency        choice         Interactive phishing training frequency
//        9  antivirus                          yes_no         All devices protected by AV/anti-malware/endpoint software
//       10  backup_frequency                   choice         Regularly back up critical data
//       11  patch_internet_facing              yes_no         Critical patches on internet-facing systems (you or outsourced)
//       12  m365_defender_equiv                yes_no         Microsoft 365 Defender add-on or equivalent with threat hunting (rev >$35M)
//       13  macros_disabled                    yes_no         Disable macros by default (rev >$35M)
//       14  edr_product                        text           EPP / EDR / MDR solutions and vendors
//       15  hardened_baseline                  yes_no         Hardened baseline config on substantially all devices
//       16  backup_cloud_sync                  yes_no_na      If cloud backup, is it a syncing service (Dropbox/OneDrive etc.)
//       17  incident_response_plan             yes_no         IR plan for intrusions/malware
//      18a  media_legal_review                 yes_no         Formal screening of published material for IP/privacy
//      18b  media_attorney_review              yes_no         Reviews supervised by attorney
//       19  media_takedown_procedure           yes_no         Notice and take-down procedures
//       20  fundstransfer_training             yes_no         Staff who disburse funds get anti-fraud/social-engineering training annually
//       21  vendor_bank_change_verify          yes_no         Out-of-band confirmation of vendor bank detail changes
//       22  mna_12m                            yes_no         Merger/acquisition/consolidation in past 12 months
//     p4-5  cyber_incident_3y                  yes_no         Prior claims & circumstances (Beazley pages 4-5, wording not captured in full)
import type { FormMap } from '../types'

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
  notFillableReason: "This PDF is locked by its publisher against changes, so we cannot fill it in your browser. Use the answer sheet below to type your answers into it in Adobe Acrobat Reader, or hand the sheet to your broker.",
  totalFields: 0,
  fills: [],
  sheet: [],
}
