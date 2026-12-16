// Corvus (Travelers) - Smart Cyber Insurance Application
// Form Version 3.2, edition 09/2024. Field listing: research/pdf-fields/corvus-smart-cyber-application-v3.2-0924.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Company name
//        2  applicant_address                  text           Address
//       3a  website_domains                    text           Primary website
//       3b  website_domains_additional         text           Additional websites
//        4  industry                           text           Nature of business
//       5a  revenue_last_fy                    currency       Current gross annual revenue (previous 12 months)
//       5b  revenue_next_12m                   currency       Projected revenue next 12 months
//        6  subsidiaries_list                  yes_no         Subsidiaries to cover (+org chart)
//        7  pii_record_count                   choice         Estimated unique PII records incl third-party stored
//        8  biometric_data                     yes_no         Collects biometric data
//        9  email_filtering                    yes_no         Email filtering
//       9b  email_security_gateway             yes_no         Advanced email security with URL/attachment sandboxing
//       10  backups_exist                      yes_no         Backup solution
//       10  backup_frequency                   choice         Frequency
//      10b  backup_controls                    multi_choice   Segmented, offline/air-gapped, cloud, not domain-joined, immutable, unique crede
//      11a  mfa_remote_access                  yes_no_na      MFA all remote access
//      11b  mfa_privileged                     yes_no         MFA privileged accounts
//      11c  mfa_email                          yes_no         MFA email (webmail, apps, non-corp devices)
//      11d  mfa_critical_apps                  yes_no         MFA all critical applications
//       12  privileged_account_controls        multi_choice   Separate admin accounts, password vault, no local admin rights, unique local adm
//       13  endpoint_security_types            multi_choice   NGAV / EDR / MDR / XDR + product
//       14  data_access_controls               multi_choice   Least privilege, segmentation, logging, MFA to sensitive data, encryption at res
//       15  bcp_drp_plan                       yes_no         BCP/DRP in place
//       15  bcp_drp_tested                     yes_no         Tested last 12 months
//       16  ids_ips                            yes_no         IDS/IPS
//       17  pen_test_annual                    yes_no         Annual penetration test
//       18  security_training_annual           yes_no         Annual security/phishing training for all
//       19  fundstransfer_oob_verify           yes_no         Verify funds-transfer/payment change requests via separate channel
//       20  media_rights_obtained              yes_no_na      Obtains rights/licenses for third-party multimedia
//       21  pci_compliant                      yes_no_na      PCI compliant (or outsourced processor)
//       22  cyber_incident_3y                  yes_no         Cyber/privacy incident or multimedia claim in 3 years
//       23  known_circumstances                yes_no         Knowledge of breach/incident that may give rise to claim
//       24  network_outage_6h                  yes_no         Unscheduled network outage > 6 hours in 3 years
import type { FormMap } from '../types'

export const corvus_smart_v32: FormMap = {
  id: 'corvus_smart_v32',
  carrier: "Corvus (Travelers)",
  title: "Smart Cyber Insurance Application",
  formNumber: "Version 3.2",
  edition: "09/2024",
  kind: 'new_business',
  sourceUrl: "https://help.corvusinsurance.com/hubfs/Corvus%20Smart%20Cyber%20Application.pdf",
  recognize: {
    sha256: ['fb587041084d9cb5aa9d5d13ad40c9eb8275395f48ccb7d3d7bbf231283f8982'],
    fieldSignature: ["5b", "3a", "6", "9", "10c", "12e", "16", "19"],
  },
  fillable: true,
  totalFields: 62,
  fills: [],
  sheet: [],
}
