// Travelers - CyberRisk Community Association Coverage Application
// Form CYB-14104, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14104-community-association.json
//
// Fills 44 of 50 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields). Detail lines (Q6 "other", property manager's name, Q12 and Q13 details) are written only
// when the question they belong to is answered yes.
//
// Each Yes/No question is one checkbox field with "Yes" and "No" widgets. The Q6 information types
// are separate single checkboxes (on-state "Yes").
//
// Judgement calls:
// - 3 (CyberRisk limit: $50,000 / $100,000 / $250,000 / $500,000 boxes) <- limit_requested. The box
//   is ticked only when the requested limit is exactly one of the four printed amounts; any other
//   amount leaves all four clear for the visitor and their agent.
// - 6 types: card, medical, Social Security and HR data come from the questions that already ask
//   about them (collects_card_data, collects_phi, collects_ssn, trv_collects_hr_data). Bank records,
//   customer information, others' intellectual property and "other" come from trv_ca_info_types_more.
//   Each type box is written only when Q6 itself is yes.
// - 7 "uses firewall technology" <- firewall; 8 "uses anti-virus software" <- antivirus. Ours ask
//   for up-to-date, active protection, so a yes there is a yes here.
// - 9 (policy to install new releases of security software when they come out) <- patch_process
//   (a regular process for installing software updates).
// - 11 (claims, complaints or government action over unauthorized access, failure to notify, or
//   denial of access, past 3 years) <- claims_3y.
// - 12 (known intrusions or denial-of-service attacks that impaired systems, past 3 years) has its
//   own question: our cyber_incident_3y also counts system failures, so a yes there would not mean
//   yes here.
// - 13 <- known_circumstances, details <- bzl_known_circumstances_detail (shared with Beazley).
import type { FormMap, Question } from '../types'
import { s, select, text, yn } from './helpers'
import { bzl_known_circumstances_detail } from './beazley_shared'
import {
  caLimitFill, caTypeFill, header, signoff, trvQ, trv_ca_holds_third_party_info, trv_ca_info_other, trv_ca_info_types_more,
  trv_ca_password_procedure, trv_ca_pm_additional_insured, trv_ca_property_manager, trv_ca_property_manager_name,
  trv_ca_units, trv_mailing_city, trv_mailing_state, trv_mailing_street, trv_mailing_zip,
} from './travelers_shared'

const extras: Question[] = [
  { id: 'trv_ca_intrusion_3y', section: 'history', type: 'yesno',
    label: 'In the past 3 years, has anyone broken into the association’s computer systems, or has a denial-of-service attack stopped them working properly?',
    help: 'A denial-of-service attack floods a system with traffic so that it slows down or stops.' },
  { id: 'trv_ca_intrusion_details', section: 'history', type: 'textarea', showIf: { q: 'trv_ca_intrusion_3y', eq: 'yes' },
    label: 'Describe what happened' },
]

const GI = 'General information'

export const travelers_14104: FormMap = {
  id: 'travelers_14104',
  carrier: 'Travelers',
  title: 'CyberRisk Community Association Coverage Application',
  formNumber: 'CYB-14104',
  edition: 'Ed. 01-19',
  kind: 'new_business',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14104.pdf/bfa68ff663c911eeb7b206b700163137',
  recognize: {
    sha256: ['a1b59679284f45c9fb0edf6e16148e051b056dab65b9e41119399a4668084845'],
    fieldSignature: ['BillingPhoneNumber', 'MailingInsured', 'NumberofUnits', 'CyberRiskLimit', '5CBFormalDocs',
      '9CBSecuritysoftware', '10CBPropertyManagerCyberCov', '12CBRisetoClaim'],
  },
  fillable: true,
  totalFields: 50,
  coverageNote: 'Signature, signature date and the agent’s section are left blank. The limit box is ticked only when your requested limit is one of the four amounts printed on the form.',
  fills: [
    ...header(),
    text('BillingPhoneNumber', 'phone'),
    text('ProposedEffectiveDate', 'desired_effective_date', 'date'),
    text('MailingInsured', 'trv_mailing_street'),
    text('MailingInsuredCity', 'trv_mailing_city'),
    select('MailingInsuredState', 'trv_mailing_state'),
    text('MailingInsuredZipCode', 'trv_mailing_zip'),
    text('ApplicantWebsite', 'website_domains'),
    text('TotalAnnualRevenue', 'revenue_last_fy', 'currency'),
    text('NumberofUnits', 'trv_ca_units', 'number'),
    caLimitFill('CyberRiskLimit', 'limit_requested'),
    text('ExpiringInsuranceCarrier', 'current_carrier'),
    text('ExpiringLimit', 'current_limit', 'currency'),
    yn('5CBFormalDocs', 'trv_ca_password_procedure'),
    yn('6CBPersonalInfo', 'trv_ca_holds_third_party_info'),
    caTypeFill('CreditCard', 'collects_card_data'),
    caTypeFill('Medical', 'collects_phi'),
    caTypeFill('BankAccounts', 'trv_ca_info_types_more', 'bank'),
    caTypeFill('SSNum', 'collects_ssn'),
    caTypeFill('HR', 'trv_collects_hr_data'),
    caTypeFill('CustomerInfo', 'trv_ca_info_types_more', 'customer'),
    caTypeFill('Intellectual', 'trv_ca_info_types_more', 'ip'),
    caTypeFill('Other', 'trv_ca_info_types_more', 'other'),
    { kind: 'text', f: 'OtherText', q: 'trv_ca_info_other', when: { q: 'trv_ca_info_types_more', has: 'other' } },
    yn('7CBFirewall', 'firewall'),
    yn('8CBAntiVirus', 'antivirus'),
    yn('9CBSecuritysoftware', 'patch_process'),
    yn('10CBPropertyManager', 'trv_ca_property_manager'),
    { kind: 'text', f: 'PropertyManagerName', q: 'trv_ca_property_manager_name', when: { q: 'trv_ca_property_manager', eq: 'yes' } },
    yn('10CBPropertyManagerCyberCov', 'trv_ca_pm_additional_insured'),
    yn('11CBComplaints', 'claims_3y'),
    yn('12CBIntrustions', 'trv_ca_intrusion_3y'),
    { kind: 'text', f: '12YesDetails', q: 'trv_ca_intrusion_details', when: { q: 'trv_ca_intrusion_3y', eq: 'yes' } },
    yn('12CBRisetoClaim', 'known_circumstances'), // printed as 13
    { kind: 'text', f: '13YesDetails', q: 'bzl_known_circumstances_detail', when: { q: 'known_circumstances', eq: 'yes' } },
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s(GI, 'phone', 'for billing questions'), s(GI, 'desired_effective_date'),
    s(GI, 'trv_mailing_street'), s(GI, 'trv_mailing_city'), s(GI, 'trv_mailing_state'), s(GI, 'trv_mailing_zip'),
    s(GI, 'website_domains'),
    s('1', 'revenue_last_fy'), s('2', 'trv_ca_units'),
    s('3', 'limit_requested', 'the form offers $50,000, $100,000, $250,000 or $500,000'),
    s('4', 'current_carrier'), s('4', 'current_limit'),
    s('5', 'trv_ca_password_procedure'), s('6', 'trv_ca_holds_third_party_info'),
    s('6', 'collects_card_data', 'type: card data'), s('6', 'collects_phi', 'type: medical'), s('6', 'collects_ssn', 'type: Social Security numbers'),
    s('6', 'trv_collects_hr_data', 'type: employee/HR'), s('6', 'trv_ca_info_types_more'), s('6', 'trv_ca_info_other'),
    s('7', 'firewall'), s('8', 'antivirus'), s('9', 'patch_process', 'security software kept up to date'),
    s('10', 'trv_ca_property_manager'), s('10', 'trv_ca_property_manager_name'), s('10', 'trv_ca_pm_additional_insured'),
    s('11', 'claims_3y'), s('12', 'trv_ca_intrusion_3y'), s('12', 'trv_ca_intrusion_details', 'if yes'),
    s('13', 'known_circumstances'), s('13', 'bzl_known_circumstances_detail', 'if yes'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes', 'the form asks for details of any Q11 claims here'),
  ],
  extraQuestions: [
    trv_mailing_street, trv_mailing_city, trv_mailing_state, trv_mailing_zip, trv_ca_units, trv_ca_password_procedure,
    trv_ca_holds_third_party_info, trv_ca_info_types_more, trv_ca_info_other, trvQ('trv_collects_hr_data'),
    trv_ca_property_manager, trv_ca_property_manager_name, trv_ca_pm_additional_insured, ...extras, bzl_known_circumstances_detail,
  ],
}
