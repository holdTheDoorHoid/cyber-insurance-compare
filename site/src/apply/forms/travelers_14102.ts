// Travelers - CyberRisk Application (long form)
// Form CYB-14102, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14102-cyberrisk-application.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Name
//      hdr  applicant_address                  text           Street/city/state/zip
//      hdr  website_domains                    text           Website
//      hdr  year_established                   number         Year established
//      hdr  naics                              text           NAICS code
//      hdr  total_assets                       currency       Total assets most recent FYE
//      hdr  revenue_last_fy                    currency       Annual revenues most recent FYE
//      hdr  entity_type                        multi_choice   Entity type (private, nonprofit, FI, public, franchise, HOA)
//       1a  collects_card_data                 yes_no         Collects/processes credit/debit card data?
//     1a-i  pci_compliant                      yes_no         Currently PCI-DSS compliant?
//    1a-ii  card_txn_volume                    number         Card transactions per year
//   1a-iii  pci_level                          choice         PCI reporting level
//    1a-iv  pci_assessment_12m                 yes_no         Last PCI assessment within 12 months?
//       1b  collects_phi                       yes_no         Medical information (non-employee)?
//       1c  collects_ssn                       yes_no         Non-employee SSNs?
//       1d  collects_hr_data                   yes_no         Employee/HR information?
//        2  pii_record_count                   choice         Approx unique individuals whose personal info is held
//       3a  encryption_at_rest                 yes_no_na      Encrypted at rest
//       3b  encryption_in_transit              yes_no_na      Encrypted in transit
//       3c  encryption_mobile                  yes_no_na      Encrypted on mobile devices
//       3d  encryption_employee_devices        yes_no_na      Encrypted on employee-owned devices
//       3e  encryption_third_party             yes_no_na      Encrypted with third-party providers
//        4  hipaa_covered_entity               yes_no         Healthcare provider/BA/covered entity under HIPAA?
//        4  hipaa_compliant                    yes_no         If so, HIPAA compliant?
//        5  gdpr_subject                       yes_no         Subject to GDPR?
//        5  gdpr_compliant                     yes_no         If so, compliant?
//       6a  privacy_officer                    yes_no         Chief Privacy Officer / responsible individual
//       6b  privacy_policy_attorney_reviewed   yes_no         Public privacy policy reviewed by attorney
//       6c  data_classification                yes_no         Data classification and inventory
//       6d  data_retention_destruction         yes_no         Data retention/destruction procedures
//       6e  security_training_annual           yes_no         Annual privacy and security training
//       6f  least_privilege                    yes_no         Access restricted by job function
//       7a  ciso_or_security_owner             yes_no         CISO / individual responsible for security
//       7b  firewall                           yes_no         Active firewall
//       7c  antivirus                          yes_no         Active AV on all computers/networks/mobile
//       7d  patch_process                      yes_no         Regular patch process
//       7d  patch_automated                    yes_no         Patching automated?
//       7d  patch_critical_30d                 yes_no         Critical patches within 30 days?
//       7e  ids                                yes_no         IDS
//       7f  ips                                yes_no         IPS
//       7g  dlp                                yes_no         DLP
//       7h  mfa_privileged                     yes_no_na      MFA admin/privileged
//       7i  mfa_remote_access                  yes_no_na      MFA remote access to network/sensitive systems
//       7j  mfa_email                          yes_no_na      MFA remote access to email
//       7k  remote_access_vpn_only             yes_no_na      Remote access limited to VPN
//       7l  backups_exist                      yes_no         Backup and recovery for important data
//       7l  backup_automated                   yes_no         Automated?
//       7l  backup_tested_annually             yes_no         Tested annually?
//       7m  pen_test_annual                    yes_no         Annual penetration testing
//       7m  pen_test_third_party               yes_no         By third party?
//       7n  network_assessment_annual          yes_no         Annual network security assessments
//       7n  network_assessment_third_party     yes_no         By third party?
//       7o  logging_monitoring                 yes_no         Systematic storage/monitoring of logs
//       7p  password_complexity                yes_no         Enforced password complexity
//       7q  offboarding_access_termination     yes_no         Terminate access on exit
//       8a  card_p2pe                          yes_no         Cards processed with end-to-end/point-to-point encryption
//       8b  card_tokenized                     yes_no         Encrypts/tokenizes stored card data
//       8c  card_emv_chip                      yes_no_na      EMV-capable devices for card-present
//        9  media_ip_program                   yes_no         Written IP-rights management program
//      10a  media_ip_infringement_policy       yes_no         Policy avoiding infringing content
//      10b  media_takedown_procedure           yes_no         Policy for editing/removing offensive/infringing content
//      10c  media_allegation_response          yes_no         Policy for responding to libel/privacy allegations
//      11a  bcp_drp_plan                       yes_no         DR/BC plan
//      11b  incident_response_plan             yes_no         IR plan for network intrusion
//       12  plans_tested                       yes_no_na      Plans tested regularly with deficiencies remediated
//       13  rto_hours                          choice         Time to restore critical operations
//      14a  vendor_security_policies           yes_no         Written vendor security policies
//      14b  vendor_access_review               yes_no         Periodic review of vendor access
//      14c  vendor_access_revocation           yes_no         Prompt revocation of vendor access
//      14d  vendor_access_logging              yes_no         Logging/monitoring of vendor access
//      14e  vendor_insurance_required          yes_no         Vendors must carry E&O/cyber insurance
//      14f  vendor_indemnity                   yes_no         Hold harmless/indemnity in vendor contracts
//       15  outsourced_services                multi_choice   Outsourced: backup, payment processing, data center hosting, physical security, 
import type { FormMap } from '../types'

export const travelers_14102: FormMap = {
  id: 'travelers_14102',
  carrier: "Travelers",
  title: "CyberRisk Application (long form)",
  formNumber: "CYB-14102",
  edition: "01-19",
  kind: 'new_business',
  sourceUrl: "https://asset.trvstatic.com/download/assets/cyb-14102.pdf/be54e56263c911ee9821de2badfa5774",
  recognize: {
    sha256: ['7bc9a50b37fe96a7ecf3153748e507da3031efaae5489cbe8846c7264bd7e506'],
    fieldSignature: ["InsuredName", "RegulatoryProceedingsRetention", "TelecomLimit", "ITInfrastructure-Provider", "EntityTypeNonProfit", "4CB-HealthcareProvider", "7iCB-BulkSensativeData", "10cCB-Responding"],
  },
  fillable: true,
  totalFields: 157,
  fills: [],
  sheet: [],
}
