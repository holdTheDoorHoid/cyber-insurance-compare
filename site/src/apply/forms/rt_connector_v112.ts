// RT Specialty (multi-carrier Connector portal) - Connector Cyber Liability Application (small business up to $100M revenue)
// Form Version 1.12, edition 08/2025. Field listing: research/pdf-fields/rt-specialty-connector-cyber-application-v1.12.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//        1  applicant_name                     text           Named insured / DBA
//        1  website_domains                    text           Primary website, email domain, additional sites
//        1  applicant_address                  text           Street, city, state, zip, phone
//        1  cyber_current_coverage             yes_no         Existing coverage: carrier, dates, limit, premium
//        2  industry                           text           Industry
//        2  revenue_current_fy                 currency       Current FY projected revenue
//        2  pii_record_count                   number         Estimated unique PII/PHI/card records
//        2  restricted_industry_activities     multi_choice   Adult, cannabis, crypto, debt collection, gambling, MSP, remote network admin, p
//        3  backups_offline_weekly             yes_no         Backups of critical data at least weekly, protected/separate from production
//        3  mfa_email                          yes_no_na      MFA email
//        3  mfa_remote_access                  yes_no_na      MFA remote access employees and third parties
//        3  mfa_privileged                     yes_no_na      MFA internal privileged accounts
//        4  cyber_incident_3y                  yes_no         Cyber event/loss/claim in past 3 years (amount, details)
//        5  known_circumstances                yes_no         Aware of circumstances that could give rise to claim
//       6a  revenue_last_fy                    currency       (>= $50M) Most recent FY revenue
//       6b  employee_count                     number         (>= $50M) Employee count
//       6c  msp_used                           yes_no         (>= $50M) Uses MSP
//       7a  fundstransfer_policies             yes_no         (>= $50M) Formal secure fund-transfer policies, senior approval, verbal confirma
//       7b  fundstransfer_oob_verify           yes_no         (>= $50M) Verify payment change requests via separate channel
//        8  encryption_scope                   multi_choice   (>= $50M) Encrypts devices/data/emails
//       9a  media_rights_obtained              yes_no         (>= $50M) Obtains rights for multimedia
//       9b  media_complaints_3y                yes_no         Complaints about content in 3 years
//       9c  media_takedown_procedure           yes_no         Procedures to remove infringing content
//       10  pci_compliant                      yes_no_na      Accepts cards: PCI compliant or outsourced
//       11  biometric_data                     yes_no         Collects biometric data
//       11  biometric_legal_review             yes_no         Reviewed laws with attorney
//       12  email_malware_scanning             yes_no         Scans email for malicious attachments/links
//       13  network_outage_6h                  yes_no         Unscheduled outage > 6 hours in 3 years
//      sig  security_contact                   text           IT security contact name/email/phone
import type { FormMap } from '../types'

export const rt_connector_v112: FormMap = {
  id: 'rt_connector_v112',
  carrier: "RT Specialty",
  title: "Connector Cyber Liability Application (small business up to $100M revenue)",
  formNumber: "Version 1.12",
  edition: "08/2025",
  kind: 'new_business',
  sourceUrl: "https://rtspecialty.com/wp-content/uploads/2025/09/RT-Connector-Cyber-Application-v1.12.pdf",
  recognize: {
    sha256: ['37863c7492769dab9c41ed2bddcaab9572873c9bdc24d7ec943ee07ca4c8d53c'],
    fieldSignature: ["Applicant's Primary Website address", "Does the applicant have existing coverage?", "NAICS Code", "Remote Network Administration Services Provider", "Employee count", "Within the last 3 years has the applicant been subject to any complaints concerning the content ofits website, advertising materials, social media, or other publications?", "Name30_es_:signer:fullname", "Date33_es_:signer"],
  },
  fillable: true,
  totalFields: 64,
  fills: [],
  sheet: [],
}
