// Beazley - Beazley Breach Response Short Form Application
// Form F00659, edition 11/2017. Field listing: research/pdf-fields/beazley-F00659-112017-bbr-short-form.json
//
// STUB: mapping not written yet. Research transcription (forms.json, our abbreviated wording):
//      hdr  applicant_name                     text           Full name
//      hdr  applicant_address                  text           Mailing address
//      hdr  state_of_incorporation             text           State of incorporation
//      hdr  employee_count                     number         Employees
//      hdr  year_established                   date           Date established
//      hdr  website_domains                    text           Websites
//      hdr  security_contact                   text           Authorized officer; breach response contact
//      hdr  business_description               text           Business description
//      hdr  biz_data_hosting_third_parties     yes_no         Provides data processing/storage/hosting to third parties
//      rev  revenue_last_fy                    currency       Revenue most recent 12 months / previous / next year; US and non-US
//      rev  pct_revenue_b2b                    percent        % B2B
//      rev  pct_revenue_b2c                    percent        % direct to consumer
//        a  business_change_12m                yes_no         Significant changes in nature/size of business
//        b  mna_12m                            yes_no         Merger/acquisition within 12 months or contemplated
//        c  written_security_policies          yes_no         Written computer/info systems policies employees must follow
//        d  firewall                           yes_no         Commercial firewall
//        d  antivirus                          yes_no         Commercial AV
//        e  offboarding_access_termination     yes_no         Terminate access on exit
//        f  collects_card_data                 yes_no         Accepts credit cards
//        f  pct_revenue_card                   percent        % revenue from cards
//        f  pci_compliant                      yes_no         Compliant with applicable data security standards (PCI)
//        g  encryption_policy                  yes_no         Policies on encryption of internal and external communication
//        g  encryption_laptops                 yes_no         Encrypts data on laptops/portable media
//        h  backup_media_type                  choice         Backup format: tape/online/other
//        h  backup_encrypted                   yes_no         Backup media encrypted
//        h  backup_offsite_secured             yes_no         Backup media offsite with secure transport/storage
//        m  media_activities                   multi_choice   Media activities (TV, radio, print, website, social etc.)
//        m  media_legal_review                 yes_no         Formal review of published material
import type { FormMap } from '../types'

export const beazley_f00659: FormMap = {
  id: 'beazley_f00659',
  carrier: "Beazley",
  title: "Beazley Breach Response Short Form Application",
  formNumber: "F00659",
  edition: "11/2017",
  kind: 'new_business',
  sourceUrl: "https://prod.dxp.beazley.com/globalassets/product-documents/application/beazley-bbr-shortform-application.pdf",
  recognize: {
    sha256: ['f068502870ba42f4fddc082b8d59feaa02735ce0cf8bec71ba825280e4cd656e'],
    fieldSignature: ["RadioButton", "RadioButton1", "RadioButton4", "RadioButton6", "Applicants Websites", "Other please describe", "Received any claims or complaints with respect to", "Date"],
  },
  fillable: true,
  totalFields: 76,
  fills: [],
  sheet: [],
}
