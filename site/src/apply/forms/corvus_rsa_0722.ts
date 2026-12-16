// Corvus (Travelers) - Ransomware Supplemental Application
// Form (none shown), edition 07/31/22 per filename (PDF copy via Alliant). Field listing: research/pdf-fields/corvus-ransomware-supplemental-073122.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//       1a  applicant_name                     text           Company name
//       1b  employee_count                     number         Employees
//       1c  cloud_infra_platforms              multi_choice   Cloud platforms: Azure/AWS/GCP/none/other
//       1d  it_management                      multi_choice   IT/security managed by internal / MSP / MSSP / MDR / none
//       2a  mfa_email                          yes_no         MFA for email all employees
//       2b  email_security_vendor              text           Email security solution
//       2c  email_security_features            multi_choice   Spam/phishing, impersonation, attachment sandbox, URL sandbox, block executables
//       2d  phishing_training_frequency        choice         Phishing training frequency
//       3a  backup_scope                       multi_choice   Systems in backup strategy
//       3b  backup_frequency                   choice         Backup frequency
//       3c  backup_solution_types              multi_choice   Onsite software, offsite, BaaS, none
//       3d  backup_controls                    multi_choice   MFA to backup console/files, not domain joined, unique creds, segmented, immutab
//       3e  bcp_drp_plan                       yes_no         BCP/DRP
//       3f  backup_test_frequency              choice         How often backups/DR tested
//       4a  privileged_account_controls        multi_choice   Privileged account controls incl MFA internal
//       5a  remote_access_methods              multi_choice   RDP, Citrix, VPN, remote software, none
//       5b  mfa_remote_access                  yes_no         MFA all remote access
//       5c  endpoint_security_types            multi_choice   Standard AV / NGAV / EDR products
import type { FormMap } from '../types'

export const corvus_rsa_0722: FormMap = {
  id: 'corvus_rsa_0722',
  carrier: "Corvus (Travelers)",
  title: "Ransomware Supplemental Application",
  formNumber: "(none shown)",
  edition: "07/31/22 per filename (PDF copy via Alliant)",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://alliant.com/media/3anac2cr/corvus-ransomware-supplemental-application_-073122.pdf",
  recognize: {
    sha256: ['c91b85e346c7111951d11a92dff86dfeb3c7b6cd4d4713604e78c190f9568035'],
    fieldSignature: ["1a", "1d8", "3b", "3d10", "5a5", "5c011", "5d 4", "6a6"],
  },
  fillable: true,
  totalFields: 147,
  fills: [],
  sheet: [],
}
