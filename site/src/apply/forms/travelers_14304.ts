// Travelers - CyberRisk Payment Card Supplement
// Form CYB-14304, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14304-payment-card-supplement.json
//
// Fills 49 of 58 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields); and the second (continuation) lines of the Q11, Q13 and Q14 descriptions
// ("11-ChipPINSignText2", "13CB-endtoendyesText2", "14CB-token2") - each answer is written whole to
// its first line.
//
// Each Yes/No question is one checkbox field whose widgets carry "Yes", "No" (and "N/A" where
// printed).
//
// Judgement calls (reused questions):
// - 1a (PCI level) <- pci_level, written as "Level 1".."Level 4"; "don't know" leaves it blank.
// - 1c <- card_txn_volume; 1d <- pci_compliant (our "not applicable" leaves the Yes/No box clear).
// - 5 (critical patches in the card environment within 30 days) <- patch_critical_timeframe, as on
//   CYB-14102 7d: automatic / within a week / within a month -> Yes; longer -> No; "don't know" clear.
// - 11 (POS devices take chip/PIN or chip/signature) <- trv_card_emv (in-person payments on chip
//   readers), the CYB-14102 extra.
// - 13 (end-to-end encryption in the POS system) <- trv_card_p2pe (all card payments processed with
//   end-to-end or point-to-point encryption), the CYB-14102 extra.
// - 16a (vendors with remote access must show adequate security) <- vendor_security_requirements.
// - 16c (two-factor for remote access) <- mfa_remote_access; "not applicable" leaves it clear.
// - 8 (unsupported operating systems) is NOT mapped to eol_software: ours also covers other software
//   and hardware, so a yes there would not mean yes here. It has its own question.
import type { FormMap, Question } from '../types'
import { s, state, text, yn, ynna } from './helpers'
import { header, signoff, trvQ } from './travelers_shared'

const pci = { q: 'trv_pc_pci_subject', eq: 'yes' } as const
const ecom = { q: 'trv_pc_ecommerce', eq: 'yes' } as const
const remote = { q: 'trv_pc_pos_remote', eq: 'yes' } as const
const notCompliant = { q: 'pci_compliant', eq: 'no' } as const

const extras: Question[] = [
  { id: 'trv_pc_pci_subject', section: 'data', type: 'yesno',
    label: 'Is the business subject to the Payment Card Industry Data Security Standard (PCI DSS)?',
    help: 'PCI DSS is the card networks’ security standard. It generally applies to any business that accepts, processes, stores or sends card data.' },
  { id: 'trv_pc_pci_version', section: 'data', type: 'text', showIf: pci,
    label: 'Which version of PCI DSS are you assessed against?', placeholder: 'e.g. 4.0.1' },
  { id: 'trv_pc_pci_pct', section: 'data', type: 'percent', showIf: notCompliant,
    label: 'About what share of PCI DSS requirements are met so far (%)?' },
  { id: 'trv_pc_pci_full_date', section: 'data', type: 'date', showIf: notCompliant,
    label: 'When do you expect to be fully PCI compliant?' },
  { id: 'trv_pc_pci_last_audit', section: 'data', type: 'date', showIf: notCompliant,
    label: 'When was the last PCI audit or assessment?' },
  { id: 'trv_pc_retail_isac', section: 'people', type: 'yesno',
    label: 'Is the business a member of the Retail & Hospitality ISAC?',
    help: 'An ISAC (Information Sharing and Analysis Center) is an industry group where members share news of threats and attacks.' },
  { id: 'trv_pc_terminal_tamper_training', section: 'people', type: 'yesno_na',
    label: 'Are employees trained to spot signs that a card terminal has been tampered with?',
    help: 'For example a skimmer fitted over the card slot. "Not applicable" if you have no card terminals.' },
  { id: 'trv_pc_pos_allowlisting', section: 'devices', type: 'yesno',
    label: 'Does the point-of-sale (POS) system only allow approved programs to run (application allow-listing)?',
    help: 'Allow-listing, also called white listing, blocks every program that is not on an approved list.' },
  { id: 'trv_pc_pos_segmented', section: 'devices', type: 'yesno',
    label: 'Is the point-of-sale network kept separate (segmented) from the business’s other networks?' },
  { id: 'trv_pc_pos_segmentation_tested', section: 'devices', type: 'yesno', showIf: { q: 'trv_pc_pos_segmented', eq: 'yes' },
    label: 'Is that separation tested regularly?' },
  { id: 'trv_pc_pos_email_web', section: 'devices', type: 'yesno',
    label: 'Can email or web browsing be used on the point-of-sale network?' },
  { id: 'trv_pc_unsupported_os', section: 'devices', type: 'yesno',
    label: 'Does the business use any operating system that no longer gets security updates or support from its maker?',
    help: 'For example Windows 7 or Windows XP, including on point-of-sale terminals.' },
  { id: 'trv_pc_unsupported_os_plan', section: 'devices', type: 'textarea', showIf: { q: 'trv_pc_unsupported_os', eq: 'yes' },
    label: 'What extra protections are in place for those systems, and what are the plans to update them?' },
  { id: 'trv_pc_shared_credentials', section: 'access', type: 'yesno',
    label: 'Do several people share the same login to point-of-sale or other systems?' },
  { id: 'trv_pc_default_creds_changed', section: 'access', type: 'yesno',
    label: 'Have all default (factory-set) usernames and passwords on your systems been changed?' },
  { id: 'trv_pc_chip_plan', section: 'data', type: 'textarea', showIf: { q: 'trv_card_emv', eq: 'no' },
    label: 'Is there a plan to accept chip cards, and when will it be in place?' },
  { id: 'trv_pc_stores_card_data', section: 'data', type: 'yesno',
    label: 'Does the business keep customers’ card details in its own systems for future purchases?' },
  { id: 'trv_pc_stored_card_encrypted', section: 'data', type: 'yesno', showIf: { q: 'trv_pc_stores_card_data', eq: 'yes' },
    label: 'Are those stored card details encrypted?' },
  { id: 'trv_pc_e2e_details', section: 'data', type: 'textarea', showIf: { q: 'trv_card_p2pe', eq: 'yes' },
    label: 'Describe how that encryption is set up in your point-of-sale system' },
  { id: 'trv_pc_pos_tokenization', section: 'data', type: 'yesno',
    label: 'Does the point-of-sale system use tokenization?',
    help: 'Tokenization replaces the card number with a stand-in value that is useless if stolen.' },
  { id: 'trv_pc_tokenization_details', section: 'data', type: 'textarea', showIf: { q: 'trv_pc_pos_tokenization', eq: 'yes' },
    label: 'Describe how tokenization is set up' },
  { id: 'trv_pc_ecommerce', section: 'data', type: 'yesno',
    label: 'Does the business have an online store or a mobile app that takes payments?' },
  { id: 'trv_pc_ecom_stores_data', section: 'data', type: 'yesno', showIf: ecom,
    label: 'Is card data or other identity information from online sales stored in your own systems?' },
  { id: 'trv_pc_ecom_encrypted', section: 'data', type: 'yesno', showIf: ecom,
    label: 'Is online payment information always encrypted or tokenized?' },
  { id: 'trv_pc_hosted_payment_page', section: 'data', type: 'yesno', showIf: ecom,
    label: 'Do online payments go through a hosted payment page?',
    help: 'A hosted payment page is run by the payment provider, so card details are typed into their site rather than yours.' },
  { id: 'trv_pc_pos_remote', section: 'access', type: 'yesno',
    label: 'Can anyone reach the point-of-sale network remotely?' },
  { id: 'trv_pc_vendor_unique_pw', section: 'access', type: 'yesno', showIf: remote,
    label: 'Must vendors with remote access use passwords that they do not use at any other customer?' },
  { id: 'trv_pc_remote_need_only', section: 'access', type: 'yesno', showIf: remote,
    label: 'Is remote access limited to the systems and programs each person needs for their work?' },
  { id: 'trv_pc_remote_logged', section: 'access', type: 'yesno', showIf: remote,
    label: 'Is remote access logged and watched for unusual activity?' },
  { id: 'trv_pc_extra_remote_controls', section: 'access', type: 'textarea',
    label: 'Any other controls on remote access (for example only allowing known IP addresses, or limiting the places or times people can sign in)?' },
  { id: 'trv_pc_certifications', section: 'data', type: 'text',
    label: 'Which information security certifications or reports does the business hold?',
    placeholder: 'e.g. PCI DSS, ISO 27001, SOC 2', help: 'Leave blank if none.' },
]

const GI = 'General information'

export const travelers_14304: FormMap = {
  id: 'travelers_14304',
  carrier: 'Travelers',
  title: 'CyberRisk Payment Card Supplement',
  formNumber: 'CYB-14304',
  edition: 'Ed. 01-19',
  kind: 'supplemental_other',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14304.pdf/b3ee449263c911eeb61bc28f151b2ac2',
  recognize: {
    sha256: ['f0bcf698faed878a1dd426fe09be85b884ad4dc2ee74a89f3f93e879199727af'],
    fieldSignature: ['1CB-PCI-DSS', '1b-version', '2CB-ISAC', '4CB-WhiteListing', '11CB-ChipPINSign',
      '15cCB-paymentpage', '16bCB-vendorspasswords', '18-InformationSecurity'],
  },
  fillable: true,
  totalFields: 58,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    yn('1CB-PCI-DSS', 'trv_pc_pci_subject'),
    { kind: 'compute', f: '1a-levelrequirement', qs: ['pci_level'], out: 'text', fn: get => {
      const v = get('pci_level')
      return typeof v === 'string' && ['1', '2', '3', '4'].includes(v) ? `Level ${v}` : null
    } },
    text('1b-version', 'trv_pc_pci_version'),
    text('1c-howmanycreditcardtransactions', 'card_txn_volume', 'number'),
    yn('1dCB-PCI', 'pci_compliant'),
    { kind: 'text', f: '1di-percentagecompliance', q: 'trv_pc_pci_pct', fmt: 'percent%', when: notCompliant },
    { kind: 'text', f: '1dii-fullcompliance', q: 'trv_pc_pci_full_date', fmt: 'date', when: notCompliant },
    { kind: 'text', f: '1diii-PCIaudit', q: 'trv_pc_pci_last_audit', fmt: 'date', when: notCompliant },
    yn('2CB-ISAC', 'trv_pc_retail_isac'),
    ynna('3CB-Trained', 'trv_pc_terminal_tamper_training'),
    yn('4CB-WhiteListing', 'trv_pc_pos_allowlisting'),
    state('5CBPatches', 'patch_critical_timeframe', [[{ in: ['automatic', 'week', 'month'] }, 'Yes'], [{ eq: 'longer' }, 'No']]),
    yn('6CBPointofSale', 'trv_pc_pos_segmented'),
    yn('6CBPointofSaleYes', 'trv_pc_pos_segmentation_tested'),
    yn('7CB-AllowEmail', 'trv_pc_pos_email_web'),
    yn('8CB-Softwarepatches', 'trv_pc_unsupported_os'),
    { kind: 'text', f: '8-SoftwarepatchesText', q: 'trv_pc_unsupported_os_plan', when: { q: 'trv_pc_unsupported_os', eq: 'yes' } },
    yn('9CB-PointofSale', 'trv_pc_shared_credentials'),
    yn('10CB-Credentials', 'trv_pc_default_creds_changed'),
    ynna('11CB-ChipPINSign', 'trv_card_emv'),
    { kind: 'text', f: '11-ChipPINSignText1', q: 'trv_pc_chip_plan', when: { q: 'trv_card_emv', eq: 'no' } },
    yn('12CB-StoreData', 'trv_pc_stores_card_data'),
    yn('12CB-StoreDataYes', 'trv_pc_stored_card_encrypted'),
    yn('13CB-endtoend', 'trv_card_p2pe'),
    { kind: 'text', f: '13CB-endtoendyesText1', q: 'trv_pc_e2e_details', when: { q: 'trv_card_p2pe', eq: 'yes' } },
    yn('14CB-token', 'trv_pc_pos_tokenization'),
    { kind: 'text', f: '14-tokentext1', q: 'trv_pc_tokenization_details', when: { q: 'trv_pc_pos_tokenization', eq: 'yes' } },
    yn('15CB-mobileapp', 'trv_pc_ecommerce'),
    yn('15aCB-creditcarddata', 'trv_pc_ecom_stores_data'),
    yn('15bCB-ecommerce', 'trv_pc_ecom_encrypted'),
    yn('15cCB-paymentpage', 'trv_pc_hosted_payment_page'),
    yn('16CB-POSnetwork', 'trv_pc_pos_remote'),
    yn('16aCB-vendorsremote', 'vendor_security_requirements'),
    yn('16bCB-vendorspasswords', 'trv_pc_vendor_unique_pw'),
    yn('16cCB-romoteaccess', 'mfa_remote_access'),
    yn('16dCB-accessrestricted', 'trv_pc_remote_need_only'),
    yn('16eCB-accesslogged', 'trv_pc_remote_logged'),
    text('17-AdditionalControls', 'trv_pc_extra_remote_controls'),
    text('18-InformationSecurity', 'trv_pc_certifications'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s('1', 'trv_pc_pci_subject'), s('1a', 'pci_level'), s('1b', 'trv_pc_pci_version'), s('1c', 'card_txn_volume'),
    s('1d', 'pci_compliant'), s('1d(i)', 'trv_pc_pci_pct', 'if not compliant'), s('1d(ii)', 'trv_pc_pci_full_date', 'if not compliant'),
    s('1d(iii)', 'trv_pc_pci_last_audit', 'if not compliant'),
    s('2', 'trv_pc_retail_isac'), s('3', 'trv_pc_terminal_tamper_training'), s('4', 'trv_pc_pos_allowlisting'),
    s('5', 'patch_critical_timeframe', 'card systems: within 30 days?'),
    s('6', 'trv_pc_pos_segmented'), s('6', 'trv_pc_pos_segmentation_tested', 'if yes'), s('7', 'trv_pc_pos_email_web'),
    s('8', 'trv_pc_unsupported_os'), s('8', 'trv_pc_unsupported_os_plan', 'if yes'),
    s('9', 'trv_pc_shared_credentials'), s('10', 'trv_pc_default_creds_changed'),
    s('11', 'trv_card_emv'), s('11', 'trv_pc_chip_plan', 'if no'),
    s('12', 'trv_pc_stores_card_data'), s('12', 'trv_pc_stored_card_encrypted', 'if yes'),
    s('13', 'trv_card_p2pe', 'end-to-end encryption in the POS system'), s('13', 'trv_pc_e2e_details', 'if yes'),
    s('14', 'trv_pc_pos_tokenization'), s('14', 'trv_pc_tokenization_details', 'if yes'),
    s('15', 'trv_pc_ecommerce'), s('15a', 'trv_pc_ecom_stores_data'), s('15b', 'trv_pc_ecom_encrypted'), s('15c', 'trv_pc_hosted_payment_page'),
    s('16', 'trv_pc_pos_remote'), s('16a', 'vendor_security_requirements'), s('16b', 'trv_pc_vendor_unique_pw'),
    s('16c', 'mfa_remote_access'), s('16d', 'trv_pc_remote_need_only'), s('16e', 'trv_pc_remote_logged'),
    s('17', 'trv_pc_extra_remote_controls'), s('18', 'trv_pc_certifications'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: [...extras, trvQ('trv_card_emv'), trvQ('trv_card_p2pe')],
}
