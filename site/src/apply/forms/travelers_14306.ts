// Travelers - Multi-Factor Authentication Supplement
// Form CYB-14306, edition Rev. 03-23. Field listing: research/pdf-fields/travelers-CYB-14306-mfa-supplement.json
//
// Fills 19 of 26 fields. Left blank on purpose: the electronic-signature checkbox, the executive
// officer's signature and date, the three producer fields (producer name/signature, licence number,
// date), and "Disclosure" (a blank line under the printed producer-compensation web address; it is
// not a question).
//
// Each Yes/No question is one checkbox field whose two widgets carry the on-states "Yes" and "No".
//
// Mapping notes:
// - Q1 (MFA for all employees using email through a website or cloud service) <- mfa_email. Our
//   question covers every email sign-in, which includes web/cloud sign-ins, so a yes maps to Yes.
//   A no maps to No (the rare case of MFA on web access only, but not on other sign-ins, would make
//   that No too strict; the visitor can correct it). Our "not applicable" has no box here and leaves
//   Q1 clear; the separate "Email is not web based" box comes from trv_email_web_based = no.
// - Q2 <- mfa_remote_access (same scope: employees, contractors and third parties). "Not applicable"
//   has no box and leaves Q2 clear.
// - Q3a-d ask about internal AND remote admin access to four specific kinds of system. Our
//   mfa_privileged is a single broader question that does not say "internal", so each part is its
//   own extra question.
import type { FormMap, Question } from '../types'
import { MFA_HELP } from '../questions'
import { check, s, select, text, yn } from './helpers'

const ADMIN_HELP =
  MFA_HELP + ' "Administrator access" means accounts that can change settings or manage other users. ' +
  'This asks about both sign-ins from inside the office network and from outside it, including access given to outside IT providers.'

const extras: Question[] = [
  { id: 'trv_email_web_based', section: 'access', type: 'yesno',
    label: 'Is company email reached through a website or cloud service (for example Microsoft 365, Google Workspace or webmail)?',
    help: 'Email that runs only on a server the business hosts itself, and cannot be opened in a web browser or through a cloud service, is not web based.' },
  { id: 'trv_mfa_admin_directory', section: 'access', type: 'yesno',
    label: 'Is MFA required for all administrator access to your user directory (such as Active Directory or LDAP), from inside and outside the office?',
    help: ADMIN_HELP + ' A user directory is the system that holds everyone’s logins and permissions.' },
  { id: 'trv_mfa_admin_backup', section: 'access', type: 'yesno',
    label: 'Is MFA required for all administrator access to your backup systems, from inside and outside the office?',
    help: ADMIN_HELP },
  { id: 'trv_mfa_admin_network', section: 'access', type: 'yesno',
    label: 'Is MFA required for all administrator access to network equipment (firewalls, routers, switches), from inside and outside the office?',
    help: ADMIN_HELP },
  { id: 'trv_mfa_admin_endpoints', section: 'access', type: 'yesno',
    label: 'Is MFA required for all administrator access to your computers and servers, from inside and outside the office?',
    help: ADMIN_HELP },
  { id: 'trv_signer_with_it_security', section: 'basics', type: 'yesno',
    label: 'Will the person signing fill in the MFA questions together with whoever is in charge of IT security?',
    help: 'The person in charge of IT security can be an employee or an outside IT provider.' },
]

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
  coverageNote: 'Signature, signature date and the agent’s signature and licence lines are left blank for you and your agent.',
  fills: [
    text('InsuredName', 'applicant_name'),
    text('InsuredAddress', 'address_street'),
    text('InsuredCity', 'address_city'),
    select('InsuredState', 'address_state'),
    text('InsuredZipCode', 'address_zip'),
    text('ApplicationWebsite', 'website_domains'),
    yn('AuthenticationEmployeesCB', 'mfa_email'),
    check('EmailNotWebBased', 'trv_email_web_based', 'no'),
    yn('AuthenticationRemoteAccessCB', 'mfa_remote_access'),
    yn('DirectoryServicesCB', 'trv_mfa_admin_directory'),
    yn('NetworkBackUpCB', 'trv_mfa_admin_backup'),
    yn('NetworkInfrastructureCB', 'trv_mfa_admin_network'),
    yn('OrganizationEndPointsCB', 'trv_mfa_admin_endpoints'),
    yn('SignerCB', 'trv_signer_with_it_security'),
    { kind: 'join', f: 'AuthorizedRep-NameTitle', parts: ['signer_name', 'signer_title'], sep: ', ' },
    text('AgencyName', 'broker_agency'),
    { kind: 'join', f: 'AgencyContact', parts: ['broker_contact', 'broker_email'], sep: ', ' },
    text('AgencyPhoneNum', 'broker_phone'),
    text('AdditionalInformation', 'coverage_notes'),
  ],
  sheet: [
    s('General information', 'applicant_name'), s('General information', 'address_street'), s('General information', 'address_city'),
    s('General information', 'address_state'), s('General information', 'address_zip'), s('General information', 'website_domains'),
    s('1', 'mfa_email'), s('1', 'trv_email_web_based', '"Email is not web based" box'),
    s('2', 'mfa_remote_access'),
    s('3a', 'trv_mfa_admin_directory'), s('3b', 'trv_mfa_admin_backup'), s('3c', 'trv_mfa_admin_network'), s('3d', 'trv_mfa_admin_endpoints'),
    s('4', 'trv_signer_with_it_security'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
