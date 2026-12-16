// Travelers - CyberRisk Healthcare & Managed Care Supplement
// Form CYB-14303, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14303-healthcare-supplement.json
//
// Fills 35 of 42 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields); and "AuditDetails-2", the continuation line of the Q4 details (written whole to line 1).
//
// Each Yes/No question is one checkbox field whose widgets carry "Yes", "No" (and "N/A" where
// printed). Q1 is printed "Full / Partial" but its widgets are named "Yes" (Full, left) and "No"
// (Partial, right); Q5a's widgets are "Internally" / "Externally". The Q3c-e boxes are named
// "6cCB-...", "6dCB-...", "6eCB-..." in the PDF (copied from another form); they sit under 3.
//
// Judgement calls (reused master questions):
// - 3a-e ask whether protected health information (PHI) is encrypted; mapped to our
//   encryption_at_rest / _in_transit / _mobile / _employee_devices / _third_party, which ask the
//   same about all sensitive data (PHI included), as CYB-14102 and CYB-14103 do.
// - 7b (check that third parties have adequate privacy and security controls) <-
//   vendor_security_requirements.
import type { FormMap, Question } from '../types'
import { s, yn, ynna } from './helpers'
import { header, signoff } from './travelers_shared'

const ehr = { q: 'trv_hc_ehr', eq: 'yes' } as const
const audits = { q: 'trv_hc_annual_audit', eq: 'yes' } as const

const extras: Question[] = [
  { id: 'trv_hc_hipaa_level', section: 'data', type: 'choice',
    label: 'Is the business fully or only partly compliant with HIPAA and the HITECH Act?',
    help: 'HIPAA is the US health privacy law; the HITECH Act added rules on electronic health records and breach notification.',
    choices: [{ v: 'full', label: 'Fully compliant' }, { v: 'partial', label: 'Partly compliant' }] },
  { id: 'trv_hc_full_compliance_date', section: 'data', type: 'date', showIf: { q: 'trv_hc_hipaa_level', eq: 'partial' },
    label: 'When do you expect to be fully compliant?' },
  { id: 'trv_hc_hipaa_training', section: 'people', type: 'yesno',
    label: 'Are employees trained specifically on HIPAA and HITECH privacy rules?' },
  { id: 'trv_hc_regulator_audit', section: 'history', type: 'yesno',
    label: 'Has the US Department of Health & Human Services (HHS) or another regulator audited the business’s HIPAA compliance?' },
  { id: 'trv_hc_regulator_audit_details', section: 'history', type: 'textarea', showIf: { q: 'trv_hc_regulator_audit', eq: 'yes' },
    label: 'Describe the audit and what was done in response' },
  { id: 'trv_hc_annual_audit', section: 'data', type: 'yesno',
    label: 'Are your HIPAA/HITECH policies and controls audited or assessed at least once a year?' },
  { id: 'trv_hc_audit_by', section: 'data', type: 'choice', showIf: audits,
    label: 'Who does those audits or assessments?',
    choices: [{ v: 'internal', label: 'Our own staff' }, { v: 'external', label: 'An outside company' }] },
  { id: 'trv_hc_audit_recs_done', section: 'data', type: 'yesno', showIf: audits,
    label: 'Have recommendations from past audits or assessments been carried out?' },
  { id: 'trv_hc_ehr', section: 'data', type: 'yesno',
    label: 'Does the business use an electronic health record (EHR) system?' },
  { id: 'trv_hc_ehr_hitech', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Does the EHR system meet HITECH requirements?' },
  { id: 'trv_hc_ehr_updated', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Is the EHR system updated when updates are released?' },
  { id: 'trv_hc_ehr_least_access', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Does each user get only the EHR access their job needs?' },
  { id: 'trv_hc_ehr_vpn', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Is network access to the EHR protected by a VPN or something equivalent?',
    help: 'A VPN (virtual private network) makes an encrypted connection into your network over the internet.' },
  { id: 'trv_hc_ehr_audit_trail', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Are all EHR transmissions logged in an audit trail?' },
  { id: 'trv_hc_ehr_mobile', section: 'data', type: 'yesno', showIf: ehr,
    label: 'Can the EHR system be reached remotely from mobile devices?' },
  { id: 'trv_hc_ehr_mobile_protected', section: 'data', type: 'yesno_na', showIf: ehr,
    label: 'Are the mobile devices that can reach it tracked and protected (passwords, automatic lock, remote disable and so on)?',
    help: '"Not applicable" if no mobile devices can reach the EHR.' },
  { id: 'trv_hc_shares_phi', section: 'vendors', type: 'yesno',
    label: 'Does the business share protected health information (PHI) with business associates or other outside parties?',
    help: 'A business associate is a company that handles health information on your behalf, such as a billing service.' },
  { id: 'trv_hc_baa', section: 'vendors', type: 'yesno', showIf: { q: 'trv_hc_shares_phi', eq: 'yes' },
    label: 'Is there a HIPAA-compliant business associate agreement (BAA) or contract with them that includes indemnity terms?',
    help: 'Indemnity terms say who pays if the other side causes a loss.' },
  { id: 'trv_hc_ba_cyber_insurance', section: 'vendors', type: 'yesno', showIf: { q: 'trv_hc_shares_phi', eq: 'yes' },
    label: 'Must those vendors and business associates carry cyber insurance?' },
]

const GI = 'General information'

export const travelers_14303: FormMap = {
  id: 'travelers_14303',
  carrier: 'Travelers',
  title: 'CyberRisk Healthcare & Managed Care Supplement',
  formNumber: 'CYB-14303',
  edition: 'Ed. 01-19',
  kind: 'supplemental_other',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14303.pdf/b19ef48463c911eebd670eda10c0a4d0',
  recognize: {
    sha256: ['ec28236891785033c7a430fc8f7b272ad6b10e904801c56035c93044728e3321'],
    fieldSignature: ['1CB-ApplicantHIPAA', 'FullyCompliant', '2CB-EmployeesTrained', '3aCB-ApplicantsDatabase',
      '5aCB-AssessmentsDone', '6aCB-EHRCompliant', '6gCB-Passwords', '7aCB-BAA'],
  },
  fillable: true,
  totalFields: 42,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    { kind: 'state', f: '1CB-ApplicantHIPAA', q: 'trv_hc_hipaa_level', map: { full: 'Yes', partial: 'No' } }, // Yes = Full, No = Partial
    { kind: 'text', f: 'FullyCompliant', q: 'trv_hc_full_compliance_date', fmt: 'date', when: { q: 'trv_hc_hipaa_level', eq: 'partial' } },
    yn('2CB-EmployeesTrained', 'trv_hc_hipaa_training'),
    ynna('3aCB-ApplicantsDatabase', 'encryption_at_rest'),
    ynna('3bCB-ElectronicForm', 'encryption_in_transit'),
    ynna('6cCB-MobileDevices', 'encryption_mobile'),
    ynna('6dCB-EmployeeOwned', 'encryption_employee_devices'),
    ynna('6eCB-ThirdParty', 'encryption_third_party'),
    yn('4CB-ApplicantAudited', 'trv_hc_regulator_audit'),
    { kind: 'text', f: 'AuditDetails-1', q: 'trv_hc_regulator_audit_details', when: { q: 'trv_hc_regulator_audit', eq: 'yes' } },
    yn('5CB-ApplicantConductAudits', 'trv_hc_annual_audit'),
    { kind: 'state', f: '5aCB-AssessmentsDone', q: 'trv_hc_audit_by', map: { internal: 'Internally', external: 'Externally' } },
    yn('5bCB-Recommendations', 'trv_hc_audit_recs_done'),
    yn('6CB-EHR', 'trv_hc_ehr'),
    yn('6aCB-EHRCompliant', 'trv_hc_ehr_hitech'),
    yn('6bCB-EHRUpdates', 'trv_hc_ehr_updated'),
    yn('6cCB-EHRRestricted', 'trv_hc_ehr_least_access'),
    yn('6dCB-VPN', 'trv_hc_ehr_vpn'),
    yn('6eCB-EHRTransmissions', 'trv_hc_ehr_audit_trail'),
    yn('6fCB-Remotely', 'trv_hc_ehr_mobile'),
    ynna('6gCB-Passwords', 'trv_hc_ehr_mobile_protected'),
    yn('7CB-PHI', 'trv_hc_shares_phi'),
    yn('7aCB-BAA', 'trv_hc_baa'),
    yn('7bCB-thirdparty', 'vendor_security_requirements'),
    yn('7cCB-thirdpartyvendors', 'trv_hc_ba_cyber_insurance'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s('1', 'trv_hc_hipaa_level'), s('1', 'trv_hc_full_compliance_date', 'if partly compliant'), s('2', 'trv_hc_hipaa_training'),
    s('3a', 'encryption_at_rest', 'health information'), s('3b', 'encryption_in_transit', 'health information'),
    s('3c', 'encryption_mobile', 'health information'), s('3d', 'encryption_employee_devices', 'health information'),
    s('3e', 'encryption_third_party', 'health information'),
    s('4', 'trv_hc_regulator_audit'), s('4', 'trv_hc_regulator_audit_details', 'if yes'),
    s('5', 'trv_hc_annual_audit'), s('5a', 'trv_hc_audit_by'), s('5b', 'trv_hc_audit_recs_done'),
    s('6', 'trv_hc_ehr'), s('6a', 'trv_hc_ehr_hitech'), s('6b', 'trv_hc_ehr_updated'), s('6c', 'trv_hc_ehr_least_access'),
    s('6d', 'trv_hc_ehr_vpn'), s('6e', 'trv_hc_ehr_audit_trail'), s('6f', 'trv_hc_ehr_mobile'), s('6g', 'trv_hc_ehr_mobile_protected'),
    s('7', 'trv_hc_shares_phi'), s('7a', 'trv_hc_baa'), s('7b', 'vendor_security_requirements'), s('7c', 'trv_hc_ba_cyber_insurance'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
