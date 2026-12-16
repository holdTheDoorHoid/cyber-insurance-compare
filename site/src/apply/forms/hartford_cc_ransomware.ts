// The Hartford - CyberChoice Supplemental Ransomware Application
// Form (not shown), edition unknown. Field listing: research/pdf-fields/hartford-cyberchoice-ransomware-supplemental.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  email_filtering                    choice         Type of email filtering (spam, malicious content, both, none)
//        2  email_malicious_handling           choice         How suspected malicious email is handled (quarantine, sandbox, end-user alert)
//        3  email_authentication_protocols     choice         SPF / DKIM / DMARC
//        4  web_filtering                      choice         Web filtering type (DNS, network, host)
//        5  remote_access_methods              choice         How users access network remotely
//        6  remote_access_control              choice         How remote access controlled
//        7  rdp_protection                     choice         How RDP protected (VPN, NLA, MFA, IP allowlist, exposed)
//        8  o365_security_addons               choice         Office 365 security add-ons / MFA
//        9  phishing_training_frequency        choice         Anti-phishing training frequency
//       10  access_control_model               choice         How access controlled across network (least privilege, segregation)
//       11  privileged_access_control          choice         How privileged access controlled (PAM, MFA)
//       12  edr_product                        choice         EDR solution used (22 vendors / none)
//       13  eol_software                       choice         Extent of unsupported systems/applications
//       14  open_port_hygiene                  choice         Open port hygiene / scans
//       15  msp_access_control                 choice         How MSP access controlled
//       16  patch_management_maturity          choice         Patch management procedure
//       17  logging_monitoring                 choice         Security monitoring and logging extent (SIEM, SOC)
//      R2a  bi_impact_hours                    choice         How quickly operations impacted if core network infected
//      R2b  recoverable_pct_from_backup        choice         % of network recoverable from backup
//      R2c  network_redundancy_pct             choice         Network redundancy %
//      R2d  rto_hours                          choice         Estimated hours to restore operations
//       R3  backup_controls                    choice         Backup procedure (encrypted, immutable, offline, air-gapped, cloud w/ MFA)
//       R4  backup_frequency                   choice         Frequency of critical backups
import type { FormMap } from '../types'

export const hartford_cc_ransomware: FormMap = {
  id: 'hartford_cc_ransomware',
  carrier: "The Hartford",
  title: "CyberChoice Supplemental Ransomware Application",
  formNumber: "(not shown)",
  edition: "unknown",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://hig-res.cloudinary.com/image/upload/ransomware_supplemental_application.pdf",
  recognize: {
    sha256: ['288a9e05a830bc121126cff802f030ba03f8dcc370881a1d2f071fd9c484287e'],
    fieldSignature: ["Combo Box 1", "Combo Box 4", "Combo Box 7", "Combo Box 10", "Combo Box 13", "Combo Box 16", "Combo Box 21", "Combo Box 19"],
  },
  fillable: true,
  totalFields: 31,
  fills: [],
  sheet: [],
}
