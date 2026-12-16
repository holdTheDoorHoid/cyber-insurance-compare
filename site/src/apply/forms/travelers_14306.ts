// Travelers - Multi-Factor Authentication Supplement
// Form CYB-14306, edition Rev. 03-23. Field listing: research/pdf-fields/travelers-CYB-14306-mfa-supplement.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Name
//      hdr  applicant_address                  text           Address
//      hdr  website_domains                    text           Websites
//        1  mfa_email                          yes_no_na      MFA for all employees accessing email via web/cloud
//        2  mfa_remote_access                  yes_no         MFA for all remote network access (employees, contractors, 3rd parties)
//       3a  mfa_directory_admin                yes_no         MFA internal+remote admin to directory services
//       3b  mfa_backup_admin                   yes_no         MFA admin access to backup environments
//       3c  mfa_network_infra_admin            yes_no         MFA admin access to firewalls/routers/switches
//       3d  mfa_endpoint_admin                 yes_no         MFA admin access to endpoints/servers
//        4  form_signed_with_it_security       yes_no         Signer completed with assistance of person in charge of IT security
import type { FormMap } from '../types'

export const travelers_14306: FormMap = {
  id: 'travelers_14306',
  carrier: "Travelers",
  title: "Multi-Factor Authentication Supplement",
  formNumber: "CYB-14306",
  edition: "Rev. 03-23",
  kind: 'supplemental_mfa',
  sourceUrl: "https://asset.trvstatic.com/download/assets/cyb-14306.pdf/b75b6ef263c911eebdf746949fd95a9b",
  recognize: {
    sha256: ['b09586e4d248e938c9f5445e1c2509e4265731bca4cbe051fc43964cad921ce2'],
    fieldSignature: ["InsuredName", "InsuredState", "AuthenticationEmployeesCB", "DirectoryServicesCB", "OrganizationEndPointsCB", "AuthorizedRep-Signature", "Producer-Signature", "AgencyContact"],
  },
  fillable: true,
  totalFields: 26,
  fills: [],
  sheet: [],
}
