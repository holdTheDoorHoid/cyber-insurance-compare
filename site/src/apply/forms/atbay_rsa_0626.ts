// At-Bay - Cyber Ransomware Supplemental Application (for >$100M revenue accounts)
// Form AB-CYB-RSA, edition 06/2026. Field listing: research/pdf-fields/at-bay-AB-CYB-RSA-0626-ransomware-supplemental.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//       01  applicant_name                     text           Name
//       01  website_domains                    text           Websites/domains
//       01  revenue_last_fy                    currency       Prior FY revenue
//       02  it_management                      multi_choice   Who manages IT (internal, MSP/MSSP, none, other)
//       03  security_management                multi_choice   Who manages IT security; 24/7 monitoring; MDR vendor
//       04  outsourced_security_functions      multi_choice   Functions outsourced: endpoint, monitoring, IR, vuln mgmt, IAM, email security
//       05  it_architecture                    choice         IT architecture on-prem / hybrid / cloud native
//       06  patch_management_maturity          choice         Patch management: none / ad hoc / manual scheduled / automated
//       07  patch_critical_timeframe           choice         Time to install critical/high patches
//       08  siem                               choice         SIEM and % of critical assets ingested
//       09  sso_idp                            choice         Identity provider/SSO
//       10  mfa_scope                          multi_choice   Where MFA deployed: remote, email, critical assets, privileged, contractors, sen
//       11  workstation_admin_rights           choice         Control of local admin on workstations
//       12  pam                                choice         Privileged Access Management usage
//       13  network_security_tech              multi_choice   Firewall, IDS/IPS, web gateway, other + vendors
//       14  endpoint_vendor                    multi_choice   Endpoint security products (~20 vendors)
//       15  edr_coverage                       choice         Deployment extent of endpoint security
//       16  eol_software                       multi_choice   End-of-life hardware/software status
//       17  remote_access_methods              multi_choice   Remote access: RDP, VPN (+hosting), RMM, SASE/ZTNA, other
//       18  ot_usage                           choice         Operational technology usage / segmentation
//       19  ot_remote_access                   choice         Internet remote access to OT and MFA
//      sig  security_contact                   text           Security contact
import type { FormMap } from '../types'

export const atbay_rsa_0626: FormMap = {
  id: 'atbay_rsa_0626',
  carrier: "At-Bay",
  title: "Cyber Ransomware Supplemental Application (for >$100M revenue accounts)",
  formNumber: "AB-CYB-RSA",
  edition: "06/2026",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://www.at-bay.com/applications/cyber-ransomware-supplemental-for-100m-revenue-accounts/ab-cyb-rws-_-ransomware-supplemental-application/",
  recognize: {
    sha256: ['704f1b04a9b8f5f1ee77e6c3b77c21e4ca6b76b2446ac0f0e33ca25b57962404'],
    fieldSignature: ["Name of Applicant", "If Other please provide details", "Please provide additional details_2", "Traditional  NextGen Firewall", "Other network security", "Please provide details", "Please provide details_4", "Authorized Representative Name"],
  },
  fillable: true,
  totalFields: 129,
  fills: [],
  sheet: [],
}
