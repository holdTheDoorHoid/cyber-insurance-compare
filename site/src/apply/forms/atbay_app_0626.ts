// At-Bay - Cyber Insurance Application
// Form AB-CYB-APP, edition 06/2026. Field listing: research/pdf-fields/at-bay-AB-CYB-APP-0626-cyber-application.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//       01  applicant_name                     text           Name
//       01  applicant_address                  text           Address
//       01  industry                           text           Primary industry
//       01  website_domains                    text           Website/domains incl email domains
//       01  revenue_last_fy                    currency       Prior FY gross revenue
//       01  employee_count                     number         Employees
//       02  pct_revenue_online                 percent        % revenue ecommerce / online advertising
//       03  pii_record_count                   number         Number of individuals whose sensitive info is stored/processed
//       04  pii_record_types                   multi_choice   Types: financial account, payment card, PHI, credentials
//       05  encryption_at_rest                 yes_no         Encrypt data on databases/servers
//       06  written_data_policies              yes_no         Written policies/frameworks for storing/securing/transferring sensitive info
//       07  hipaa_compliant                    yes_no_na      Confirmed HIPAA compliance
//       08  pci_compliant                      yes_no_na      Confirmed PCI-DSS compliance
//       09  pci_level                          choice         PCI level
//       10  outsource_payment_processing       yes_no_na      Fully outsource card processing
//       11  dual_approval_wire                 yes_no         Wires > $25,000 authorized by 2+ employees
//       12  security_training_annual           yes_no         Network security training for all employees (phishing)
//       13  backups_exist                      yes_no         Procedures/tools to back up and restore
//       14  backup_offline                     yes_no         Offline backups or cloud provider backups
//       15  backup_storage_method              multi_choice   How backups stored (air-gapped, no separation, cloud sync, dedicated cloud) + ve
//       16  backup_immutable                   yes_no_unknown Critical backups immutable
//       17  bcp_drp_tested                     yes_no         BC/DR plan tested in last year
//       18  security_controls_list             multi_choice   Controls used: AV, DLP, IDS/IPS, MFA, pen tests
//       19  mfa_email                          yes_no         MFA on all email access
//       20  mfa_remote_access                  yes_no         MFA on all remote access incl VPN
//       21  vpn_used                           yes_no_unknown Uses VPN
//       22  vpn_hosting                        choice         VPN hosting cloud/on-prem/hybrid
//       23  vpn_vendor                         multi_choice   VPN products used (list of ~18 vendors)
//       24  msp_used                           yes_no_unknown Uses MSP (+names)
//       25  email_security_gateway             multi_choice   Inbound email security product (SEG vendor list)
//       26  edr_product                        multi_choice   EDR product (vendor list)
//       27  edr_monitoring                     choice         How EDR managed (3rd party 24/7, in-house 24/7, in-house business hours, not mon
//       28  media_licensed_content             yes_no_na      Posts content under third-party license
//       29  media_legal_review                 yes_no_na      Legal review of content before publishing
//       30  cyber_incident_3y                  yes_no         Cyber event/loss/claim > $10,000 in last 3 years
//       31  known_circumstances                yes_no         Aware of circumstances that could give rise to claim
//      sig  security_contact                   text           Security contact(s) name/email/phone (required: 1)
import type { FormMap } from '../types'

export const atbay_app_0626: FormMap = {
  id: 'atbay_app_0626',
  carrier: "At-Bay",
  title: "Cyber Insurance Application",
  formNumber: "AB-CYB-APP",
  edition: "06/2026",
  kind: 'new_business',
  sourceUrl: "https://www.at-bay.com/wp-content/uploads/2023/09/AB-CYB-APP-_-Cyber-Insurance-Application-_-Ed.06.2026-.pdf",
  recognize: {
    sha256: ['34230ff8e88315c979c5619d7b74f55467c1f3fc828f2d2d198c86ab57d98916'],
    fieldSignature: ["Name of Applicant", "Applicants number of employees", "Optional Provide any clarifying information on the Applicants compliance with HIPAA or PCIDSS", "Optional Provide any additional details on the steps the Applicant takes to protect its networks", "If other or unknown please provide details", "If yes please provide details", "Email", "Phone Number_2"],
  },
  fillable: true,
  totalFields: 149,
  fills: [],
  sheet: [],
}
