// Travelers - CyberRisk Short Form Renewal Application
// Form CYB-14203, edition Rev. 03-19. Field listing: research/pdf-fields/travelers-CYB-14203-short-form-renewal.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Name
//      hdr  applicant_address                  text           Address
//      hdr  website_domains                    text           Website
//      hdr  expiring_policy_number             text           Expiring policy number
//      hdr  year_established                   number         Year established
//      hdr  naics                              text           NAICS
//      hdr  total_assets                       currency       Total assets
//      hdr  revenue_last_fy                    currency       Annual revenue
//      hdr  entity_type                        multi_choice   Entity type
//        1  coverage_limits_requested          yes_no         Desired changes to expiring limits/retentions
//        2  known_circumstances                yes_no         (Increased limits only) aware of circumstances that could give rise to claim
//       3a  firewall                           yes_no         Firewall
//       3b  antivirus                          yes_no         AV
//       3c  patch_process                      yes_no         Patch process
//       3d  backups_exist                      yes_no         Backup/recovery
//       3e  incident_response_plan             yes_no         IR plan
//       3f  bcp_drp_plan                       yes_no         DR/BC plan
//       3g  media_content_controls             yes_no         Media content controls
//       3h  vendor_security_requirements       yes_no         Vendor security requirements
//       3i  mfa_email_and_sensitive_remote     yes_no_na      MFA remote email/sensitive systems
//        4  pci_compliant                      yes_no_na      PCI-DSS compliant
//        5  hipaa_compliant                    yes_no_na      HIPAA compliant
//       6a  encryption_at_rest                 yes_no_na      Encrypt at rest
//       6b  encryption_in_transit              yes_no_na      Encrypt in transit
//       6c  encryption_mobile                  yes_no_na      Encrypt mobile
//       6d  encryption_employee_devices        yes_no_na      Encrypt employee devices
//       6e  encryption_third_party             yes_no_na      Encrypt at third party
import type { FormMap } from '../types'

export const travelers_14203: FormMap = {
  id: 'travelers_14203',
  carrier: "Travelers",
  title: "CyberRisk Short Form Renewal Application",
  formNumber: "CYB-14203",
  edition: "Rev. 03-19",
  kind: 'renewal',
  sourceUrl: "https://asset.trvstatic.com/download/assets/cyb-14203.pdf/ae74d9ea63c911eea2fad22664723407",
  recognize: {
    sha256: ['12de3c442d04c17754f21f325774351cf1f988e10e11fb5b38d19643c5134599'],
    fieldSignature: ["InsuredName", "ExpiringPolicyNumber", "EntityTypeNonProfit", "LimitRequested", "Producer-Signature", "AdditionalInfo", "5CB-HIPAA", "3eCB-NetworkIntrusion"],
  },
  fillable: true,
  totalFields: 48,
  fills: [],
  sheet: [],
}
