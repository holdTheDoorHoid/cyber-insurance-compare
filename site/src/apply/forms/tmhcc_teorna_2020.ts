// Tokio Marine HCC - TechGuard Cyber Liability Insurance Renewal Application
// Form TEO-RNA, edition 5.2020. Field listing: research/pdf-fields/tmhcc-TEO-RNA-052020-techguard-renewal.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Name
//        1  applicant_address                  text           Address
//        1  website_domains                    text           Website
//        1  entity_type                        choice         Corporation/partnership/individual/other
//       2a  name_or_merger_change_12m          yes_no         Name change or merger past 12 months
//       2b  security_controls_changed_12m      yes_no         Material changes in security controls
//       2c  subsidiaries_acquired_12m          yes_no         Acquired subsidiaries in 12 months
//       2d  services_changed_12m               yes_no         Changed nature of professional services
//        3  revenue_last_fy                    currency       Total gross revenues current/last FY
//       4a  pii_record_count                   number         Holds private/sensitive info; paper and electronic record counts
//       4b  biometric_data                     yes_no         Collects biometric data
//       4b  biometric_legal_review             yes_no         Reviewed biometric policies with attorney
//       5a  antivirus_firewall                 yes_no         Anti-virus and firewall
//       5b  cloud_provider                     text           Cloud provider for data (name)
//       5c  encryption_at_rest                 yes_no         Encrypt all sensitive info on systems
//       5c  compensating_controls              yes_no         If no: server segregation / role-based access
//       6a  mfa_remote_access                  yes_no         2FA remote access
//       6b  mfa_email                          yes_no         2FA remote email
//       6c  edr_deployed                       yes_no         EDR or NGAV on all endpoints (+provider)
//       6d  email_filtering_advanced           yes_no         Email filtering beyond provider (+vendor)
//       6e  backups_exist                      yes_no         Backup solution for critical data
//      6e1  backup_frequency                   choice         Frequency
//      6e2  backup_media_type                  multi_choice   Backup type
//      6e3  backup_vendor                      text           Provider
//      6e4  backup_segmented                   yes_no         Backup segregated/disconnected from network
//       7a  fundstransfer_training             yes_no         Finance staff social-engineering training (+phishing simulation)
//       7b  wire_transfer_controls             yes_no         Wire transfers; request form, written authorization, separation of authority, ca
import type { FormMap } from '../types'

export const tmhcc_teorna_2020: FormMap = {
  id: 'tmhcc_teorna_2020',
  carrier: "Tokio Marine HCC",
  title: "TechGuard Cyber Liability Insurance Renewal Application",
  formNumber: "TEO-RNA",
  edition: "5.2020",
  kind: 'renewal',
  sourceUrl: "https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/TechGuard_Renewal-Application_712020.pdf",
  recognize: {
    sha256: ['7b9682ede2844a1c38aa5c14e47d45dc113afb83062bd01561953ba8ecd1897a'],
    fieldSignature: ["TechGuard Cyber Liability Insurance Renewal Application", "website", "revenues_last_fiscal_year", "changed_nature_of_preofessional", "role_based_assignments", "how_frequently", "documentation_form", "extortion_demand"],
  },
  fillable: true,
  totalFields: 71,
  fills: [],
  sheet: [],
}
