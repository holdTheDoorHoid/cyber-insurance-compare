// Travelers - CyberRisk Community Association Coverage Renewal Application
// Form CYB-14204, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14204-community-association-renewal.json
//
// Fills 39 of 45 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields).
//
// The renewal twin of CYB-14104 (see travelers_14104.ts for the shared judgement calls on Q6-Q10).
// Each Yes/No question is one checkbox field with "Yes" and "No" widgets; the Q6 information types
// are single "Yes" checkboxes.
//
// Renewal-specific judgement calls:
// - 3 (any change to the expiring limit?) <- trv_renewal_change_terms (the CYB-14203 extra). The
//   expiring limit (A) <- current_limit and the requested limit (B) <- limit_requested are written
//   only when the answer is yes, because the form asks for the table only then.
// - 4 (known circumstances, only for new or higher limits) <- known_circumstances, as on CYB-14203.
//   The form says to skip it unless (B) is more than (A); we write it whenever it is answered and
//   the answer sheet notes the condition.
// - The mailing address uses the same questions as CYB-14104 (trv_mailing_*).
import type { FormMap } from '../types'
import { s, select, text, yn } from './helpers'
import {
  caTypeFill, header, signoff, trvQ, trv_ca_holds_third_party_info, trv_ca_info_other, trv_ca_info_types_more,
  trv_ca_password_procedure, trv_ca_pm_additional_insured, trv_ca_property_manager, trv_ca_property_manager_name,
  trv_ca_units, trv_mailing_city, trv_mailing_state, trv_mailing_street, trv_mailing_zip,
} from './travelers_shared'

const GI = 'General information'
const changing = { q: 'trv_renewal_change_terms', eq: 'yes' } as const

export const travelers_14204: FormMap = {
  id: 'travelers_14204',
  carrier: 'Travelers',
  title: 'CyberRisk Community Association Coverage Renewal Application',
  formNumber: 'CYB-14204',
  edition: 'Ed. 01-19',
  kind: 'renewal',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14204.pdf/afc8bfd263c911ee99b9b26fa5d7ee20',
  recognize: {
    sha256: ['bc394fd2f55ddb87f2c0da552a9c6e2ffa50f20dede28cdaf19c197d7a5220d4'],
    fieldSignature: ['ApplicantPhoneNum', 'InsuredAddressDifferent', 'NumberofUnits', '3CBChangestoLimit', 'ExpiringLimitB',
      '4CBHigherLimits', '6CBYesProperty', '10CB-AdditionalInsured'],
  },
  fillable: true,
  totalFields: 45,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    text('ApplicantPhoneNum', 'phone'),
    text('InsuredAddressDifferent', 'trv_mailing_street'),
    text('InsuredCityDifferent', 'trv_mailing_city'),
    select('InsuredStateDifferent', 'trv_mailing_state'),
    text('InsuredZipCodeDifferent', 'trv_mailing_zip'),
    text('ApplicantWebsite', 'website_domains'),
    text('AnnualRevenue', 'revenue_last_fy', 'currency'),
    text('NumberofUnits', 'trv_ca_units', 'number'),
    yn('3CBChangestoLimit', 'trv_renewal_change_terms'),
    { kind: 'text', f: 'ExpiringLimitA', q: 'current_limit', fmt: 'currency', when: changing },
    { kind: 'text', f: 'ExpiringLimitB', q: 'limit_requested', fmt: 'currency', when: changing },
    yn('4CBHigherLimits', 'known_circumstances'),
    yn('5CBPasswords', 'trv_ca_password_procedure'),
    yn('6CBApplicantCollect', 'trv_ca_holds_third_party_info'),
    caTypeFill('6CBYesCreditCard', 'collects_card_data'),
    caTypeFill('6CBYesMedical', 'collects_phi'),
    caTypeFill('6CBYesBank', 'trv_ca_info_types_more', 'bank'),
    caTypeFill('6CBYesSSNumber', 'collects_ssn'),
    caTypeFill('6CBYesEmployee', 'trv_collects_hr_data'),
    caTypeFill('6CBYesCustomer', 'trv_ca_info_types_more', 'customer'),
    caTypeFill('6CBYesProperty', 'trv_ca_info_types_more', 'ip'),
    caTypeFill('6CBYesOther', 'trv_ca_info_types_more', 'other'),
    { kind: 'text', f: '6CBYesOtherDetails', q: 'trv_ca_info_other', when: { q: 'trv_ca_info_types_more', has: 'other' } },
    yn('7CB-FirewallTechnology', 'firewall'),
    yn('8CB-AntiVirus', 'antivirus'),
    yn('9CB-Upgrade', 'patch_process'),
    yn('10CBPropertyManager', 'trv_ca_property_manager'),
    { kind: 'text', f: 'PropertyManager', q: 'trv_ca_property_manager_name', when: { q: 'trv_ca_property_manager', eq: 'yes' } },
    yn('10CB-AdditionalInsured', 'trv_ca_pm_additional_insured'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s(GI, 'phone', 'for billing questions'),
    s(GI, 'trv_mailing_street'), s(GI, 'trv_mailing_city'), s(GI, 'trv_mailing_state'), s(GI, 'trv_mailing_zip'),
    s(GI, 'website_domains'),
    s('1', 'revenue_last_fy'), s('2', 'trv_ca_units'),
    s('3', 'trv_renewal_change_terms'), s('3 (A)', 'current_limit', 'expiring limit, only if changing'),
    s('3 (B)', 'limit_requested', 'requested limit, only if changing'),
    s('4', 'known_circumstances', 'only asked when the requested limit is higher'),
    s('5', 'trv_ca_password_procedure'), s('6', 'trv_ca_holds_third_party_info'),
    s('6', 'collects_card_data', 'type: card data'), s('6', 'collects_phi', 'type: medical'), s('6', 'collects_ssn', 'type: Social Security numbers'),
    s('6', 'trv_collects_hr_data', 'type: employee/HR'), s('6', 'trv_ca_info_types_more'), s('6', 'trv_ca_info_other'),
    s('7', 'firewall'), s('8', 'antivirus'), s('9', 'patch_process', 'security software kept up to date'),
    s('10', 'trv_ca_property_manager'), s('10', 'trv_ca_property_manager_name'), s('10', 'trv_ca_pm_additional_insured'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: [
    trv_mailing_street, trv_mailing_city, trv_mailing_state, trv_mailing_zip, trv_ca_units, trvQ('trv_renewal_change_terms'),
    trv_ca_password_procedure, trv_ca_holds_third_party_info, trv_ca_info_types_more, trv_ca_info_other,
    trvQ('trv_collects_hr_data'), trv_ca_property_manager, trv_ca_property_manager_name, trv_ca_pm_additional_insured,
  ],
}
