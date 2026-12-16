// Travelers - CyberRisk Employed Lawyers Supplement
// Form CYB-14305, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14305-employed-lawyers-supplement.json
//
// Fills 76 of 93 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields); and 11 continuation lines of multi-line answers (3, 6, 7, 8, 11, 14, 15, 16, 17 second
// lines and 18 second and third lines): each answer is written whole to its first line.
//
// Every question on this form is specific to employed-lawyers cover, so all are new extras
// (trv_el_*). Each Yes/No question is one checkbox field with "Yes" and "No" widgets; the Q20 limit
// options are separate single checkboxes.
//
// PDF field names do not follow the printed numbers after Q9: the Q10 box is
// "10CB-Registrationstatements", Q11a-d are "10aCB-..10dCB-..", the Q11 description is "11-Text1",
// the Q17 description is "12-EmployedlawyerText1", the Q21 box is "1CB-ApplicantPayments" and the
// Q22 expiring carrier is "1-PaymentsMade". Mapped by position on the page.
//
// Judgement calls:
// - 4, 11 and 12 are multi-select questions whose choices are the printed items plus "none of
//   these": each box is Yes when picked and No otherwise. The Q11 description is written when any
//   opinion type is picked.
// - 20 is one choice of the five printed limits or "other" (amount typed separately).
import type { Fill, FormMap, Question } from '../types'
import { check, s, sHas, state, text, yn } from './helpers'
import { header, signoff } from './travelers_shared'

const yes = (q: string) => ({ q, eq: 'yes' }) as const
const yq = (id: string, label: string, help?: string): Question => ({ id, section: 'coverage', type: 'yesno', label, ...(help ? { help } : {}) })
const dq = (id: string, parent: string, label: string): Question => ({ id, section: 'coverage', type: 'textarea', showIf: yes(parent), label })

// [our value, label, box]
const AREAS: Array<[string, string, string]> = [
  ['contracts', 'Drafting, reviewing or approving contracts', '4aCB-Contract'],
  ['ip', 'Copyright, patent, trademark or other intellectual property work', '4bCB-Copyright'],
  ['collections', 'Debt collection or repossession', '4cCB-Collection'],
  ['corporate', 'Corporate transactions (mergers and acquisitions)', '4dCB-Transaction'],
  ['environmental', 'Environmental law or compliance', '4eCB-Enviroment'],
  ['erisa', 'Employee benefits (ERISA) or labour relations', '4fCB-ERISA'],
  ['privacy', 'Information security or privacy', '4gCB-Information'],
  ['international', 'International law', '4hCB-Law'],
  ['litigation', 'Litigation', '4iCB-Litigation'],
  ['securities', 'Securities', '4jCB-Securities'],
]
const OPINIONS: Array<[string, string, string]> = [
  ['board', 'To the board of directors', '10aCB-BoardofDirectors'],
  ['outside', 'To companies or people outside the business', '10bCB-OutsideCorp'],
  ['tax_securities', 'On the tax treatment of the company’s securities, or on registration statements filed with a securities regulator', '10cCB-Tax'],
  ['other', 'To anyone else', '10dCB-Entity'],
]
const POLICIES: Array<[string, string, string]> = [
  ['new_hire_training', 'Training newly hired lawyers', '12aCB-Newhires'],
  ['cle', 'Continuing legal education for the lawyers', '12bCB-Legaleducation'],
  ['form_documents', 'Sharing and updating the standard documents the department uses', '12cCB-Documents'],
  ['hr_discrimination', 'Hiring, firing and promotion, and investigating and reporting discrimination complaints', '12dCB-Documents'],
]
const LIMITS: Array<[string, string, string]> = [
  ['1m', '$1,000,000 per claim / $1,000,000 total', '20CB-1000000Limit'],
  ['2m', '$2,000,000 per claim / $2,000,000 total', '20CB-2000000Limit'],
  ['3m', '$3,000,000 per claim / $3,000,000 total', '20CB-3000000Limit'],
  ['4m', '$4,000,000 per claim / $4,000,000 total', '20CB-4000000Limit'],
  ['5m', '$5,000,000 per claim / $5,000,000 total', '20CB-5000000Limit'],
  ['other', 'Another amount', '20CB-OtherLimit'],
]
const none = { v: 'none', label: 'None of these' }
const PICK = 'Pick every one that applies, or "None of these".'

const extras: Question[] = [
  { id: 'trv_el_lawyers', section: 'coverage', type: 'number', label: 'How many employees are licensed to practise law (employed lawyers)?',
    help: 'Employed (in-house) lawyers are lawyers on the business’s own payroll who give it legal advice.' },
  { id: 'trv_el_legal_assistants', section: 'coverage', type: 'number', label: 'How many legal assistants (employees who help the employed lawyers)?' },
  { id: 'trv_el_contract_attorneys', section: 'coverage', type: 'number', label: 'How many temporary or independent contractor attorneys does the business use?' },
  yq('trv_el_foreign', 'Do any employed lawyers live or practise law outside the United States?'),
  dq('trv_el_foreign_details', 'trv_el_foreign', 'How many, and where?'),
  { id: 'trv_el_practice_areas', section: 'coverage', type: 'multi', choices: [...AREAS.map(([v, label]) => ({ v, label })), none],
    label: 'In which of these areas do the employed lawyers or legal staff provide legal services?', help: PICK },
  yq('trv_el_pro_bono', 'Do the employed lawyers do pro bono (free) legal work with the business’s consent?'),
  { id: 'trv_el_pro_bono_details', section: 'coverage', type: 'text', showIf: yes('trv_el_pro_bono'),
    label: 'What kind of pro bono work, and about how many hours a year?' },
  yq('trv_el_moonlighting', 'Do you want the cover to extend to employed lawyers’ "moonlighting" (representing clients outside their job with the business)?'),
  dq('trv_el_moonlighting_details', 'trv_el_moonlighting', 'What kind of outside work do they do?'),
  yq('trv_el_attorney_of_record', 'Do the employed lawyers act as attorney of record for the business or others in court, administrative or other proceedings?',
    'The attorney of record is the lawyer formally named as representing a party in a case.'),
  dq('trv_el_attorney_of_record_details', 'trv_el_attorney_of_record', 'When exactly does that happen?'),
  yq('trv_el_represent_insiders', 'Do the employed lawyers act as attorney of record for individual employees, directors or officers of the business?'),
  dq('trv_el_represent_insiders_details', 'trv_el_represent_insiders', 'When exactly does that happen?'),
  yq('trv_el_personal_services', 'Do the employed lawyers give personal legal help to partners, directors, officers or employees in their private capacity?'),
  dq('trv_el_personal_services_details', 'trv_el_personal_services', 'What kind of personal legal help, and what share of their time does it take?'),
  yq('trv_el_sign_registration', 'Do the employed lawyers ever sign securities registration statements?',
    'A registration statement is the filing a company makes with a securities regulator (such as the SEC) before offering shares or bonds.'),
  { id: 'trv_el_opinions', section: 'coverage', type: 'multi', choices: [...OPINIONS.map(([v, label]) => ({ v, label })), none],
    label: 'Do the employed lawyers give written legal opinions in any of these cases?', help: PICK },
  { id: 'trv_el_opinions_details', section: 'coverage', type: 'textarea', showIf: { q: 'trv_el_opinions', in: OPINIONS.map(([v]) => v) },
    label: 'What kinds of opinions, and who receives them?' },
  { id: 'trv_el_policies', section: 'coverage', type: 'multi', choices: [...POLICIES.map(([v, label]) => ({ v, label })), none],
    label: 'On which of these does the legal department have written policies or procedures?', help: PICK },
  yq('trv_el_registration_opinions', 'Do the employed lawyers give legal opinions on registration statements filed with a securities regulator?',
    'Usually only relevant to publicly traded companies.'),
  { id: 'trv_el_outside_counsel_approves', section: 'coverage', type: 'yesno', showIf: yes('trv_el_registration_opinions'),
    label: 'Are those normally approved by outside lawyers?' },
  yq('trv_el_sec_practice', 'Has any employed lawyer or legal staff member ever practised before the US Securities and Exchange Commission (SEC)?'),
  dq('trv_el_sec_practice_details', 'trv_el_sec_practice', 'Who, and what was the practice?'),
  yq('trv_el_known_circumstances', 'Is any employed lawyer or legal staff member aware of a situation, mistake or omission that could lead to a claim against them?'),
  dq('trv_el_known_circumstances_details', 'trv_el_known_circumstances', 'Describe it'),
  yq('trv_el_claims_5y', 'In the past 5 years, has anyone complained, claimed or sued against an employed lawyer or legal staff member over legal work they did or failed to do?'),
  dq('trv_el_claims_5y_details', 'trv_el_claims_5y', 'For each: date, what happened, amount of loss, and whether it is open or closed'),
  yq('trv_el_discipline', 'Has any employed lawyer or legal staff member ever been reprimanded or disciplined by, or refused admission to, a bar, court or agency?'),
  dq('trv_el_discipline_details', 'trv_el_discipline', 'Name of the lawyer and a short explanation'),
  yq('trv_el_securities_charge', 'Has any employed lawyer or legal staff member ever been charged with breaking a securities law or rule (US or foreign)?'),
  dq('trv_el_securities_charge_details', 'trv_el_securities_charge', 'Name of the lawyer and a short explanation'),
  yq('trv_el_indemnification', 'Does the business have a policy or practice of indemnifying its employed lawyers?',
    'Indemnifying means the business pays the lawyer’s legal costs or losses if they are sued over their work.'),
  { id: 'trv_el_indemnification_all', section: 'coverage', type: 'yesno', showIf: yes('trv_el_indemnification'),
    label: 'Does that apply whether or not the lawyer is also a director or officer of the business?' },
  { id: 'trv_el_limit', section: 'coverage', type: 'choice', choices: LIMITS.map(([v, label]) => ({ v, label })),
    label: 'Employed lawyers limit you want to ask for (per claim / total)' },
  { id: 'trv_el_limit_other', section: 'coverage', type: 'text', showIf: { q: 'trv_el_limit', eq: 'other' },
    label: 'Which limit?', placeholder: 'e.g. $500,000 / $500,000' },
  yq('trv_el_current', 'Does the business buy employed lawyers insurance now?'),
  { id: 'trv_el_current_carrier', section: 'coverage', type: 'text', showIf: yes('trv_el_current'), label: 'Current employed lawyers insurer' },
  { id: 'trv_el_current_limit', section: 'coverage', type: 'currency', showIf: yes('trv_el_current'), label: 'Its current limit' },
  { id: 'trv_el_current_expiration', section: 'coverage', type: 'date', showIf: yes('trv_el_current'), label: 'Its expiration date' },
  { id: 'trv_el_current_deductible', section: 'coverage', type: 'currency', showIf: yes('trv_el_current'), label: 'Its deductible' },
  { id: 'trv_el_current_retro', section: 'coverage', type: 'date', showIf: yes('trv_el_current'), label: 'Its retroactive date',
    help: 'The retroactive date is the earliest date of work the policy covers; it is printed on the current policy.' },
  yq('trv_el_do_current', 'Does the business buy directors and officers (D&O) liability insurance now?',
    'D&O insurance covers claims against the company’s leaders over their management decisions.'),
  { id: 'trv_el_do_carrier', section: 'coverage', type: 'text', showIf: yes('trv_el_do_current'), label: 'Current D&O insurer' },
  { id: 'trv_el_do_limit', section: 'coverage', type: 'currency', showIf: yes('trv_el_do_current'), label: 'Current D&O limit' },
  { id: 'trv_el_do_expiration', section: 'coverage', type: 'date', showIf: yes('trv_el_do_current'), label: 'D&O policy expiration date' },
]

const multiYn = (f: string, q: string, v: string): Fill => state(f, q, [[{ has: v }, 'Yes'], [{ answered: true }, 'No']])
const ifYes = (f: string, q: string, parent: string, fmt?: 'currency' | 'date'): Fill =>
  ({ kind: 'text', f, q, ...(fmt ? { fmt } : {}), when: yes(parent) })
const GI = 'General information'

export const travelers_14305: FormMap = {
  id: 'travelers_14305',
  carrier: 'Travelers',
  title: 'CyberRisk Employed Lawyers Supplement',
  formNumber: 'CYB-14305',
  edition: 'Ed. 01-19',
  kind: 'supplemental_other',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14305.pdf/b6228ec663c911ee8c434641efede6a9',
  recognize: {
    sha256: ['15077d2665c5911af8c0088e6fe26a6abd27737b59bc1b0ce3a447c16b769c6f'],
    fieldSignature: ['1a-Employeeslicensed', '4fCB-ERISA', '6CB-Moonlighting', '10cCB-Tax', '14CBSEC',
      '19CB-IndemnificationYes', '20CB-OtherLimit', '22CB-DOCoverage'],
  },
  fillable: true,
  totalFields: 93,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    // Legal department information
    text('1a-Employeeslicensed', 'trv_el_lawyers', 'number'),
    text('1b-LegalAssistants', 'trv_el_legal_assistants', 'number'),
    text('2-TotalNumber', 'trv_el_contract_attorneys', 'number'),
    yn('3CB-ForeignCountries', 'trv_el_foreign'),
    ifYes('3-ForeignCountriesYesText1', 'trv_el_foreign_details', 'trv_el_foreign'),
    ...AREAS.map(([v, , box]) => multiYn(box, 'trv_el_practice_areas', v)),
    yn('5CB-Probono', 'trv_el_pro_bono'),
    ifYes('5-Typeandhours', 'trv_el_pro_bono_details', 'trv_el_pro_bono'),
    yn('6CB-Moonlighting', 'trv_el_moonlighting'),
    ifYes('6-MoonlightingText1', 'trv_el_moonlighting_details', 'trv_el_moonlighting'),
    yn('7CB-Legal', 'trv_el_attorney_of_record'),
    ifYes('7-LegalText1', 'trv_el_attorney_of_record_details', 'trv_el_attorney_of_record'),
    yn('8CB-Legalprofessionals', 'trv_el_represent_insiders'),
    ifYes('8-LegalprofessionalsText1', 'trv_el_represent_insiders_details', 'trv_el_represent_insiders'),
    yn('9CB-Providelegal', 'trv_el_personal_services'),
    ifYes('9-ProvidelegalText1', 'trv_el_personal_services_details', 'trv_el_personal_services'),
    yn('10CB-Registrationstatements', 'trv_el_sign_registration'),
    ...OPINIONS.map(([v, , box]) => multiYn(box, 'trv_el_opinions', v)),
    { kind: 'text', f: '11-Text1', q: 'trv_el_opinions_details', when: { q: 'trv_el_opinions', in: OPINIONS.map(([v]) => v) } },
    // Policies and procedures
    ...POLICIES.map(([v, , box]) => multiYn(box, 'trv_el_policies', v)),
    // Securities information
    yn('13CB-Legalopinions', 'trv_el_registration_opinions'),
    yn('13CB-Commission', 'trv_el_outside_counsel_approves'),
    yn('14CBSEC', 'trv_el_sec_practice'),
    ifYes('14SEC-Text1', 'trv_el_sec_practice_details', 'trv_el_sec_practice'),
    // Loss information
    yn('15CB-LegalProfessional', 'trv_el_known_circumstances'),
    ifYes('15-CircumstanceText1', 'trv_el_known_circumstances_details', 'trv_el_known_circumstances'),
    yn('16CB-Complaint', 'trv_el_claims_5y'),
    ifYes('16-ComplaintText1', 'trv_el_claims_5y_details', 'trv_el_claims_5y'),
    yn('17CB-Employedlegal', 'trv_el_discipline'),
    ifYes('12-EmployedlawyerText1', 'trv_el_discipline_details', 'trv_el_discipline'),
    yn('18CB-Lawyerviolation', 'trv_el_securities_charge'),
    ifYes('18-LawyerviolationText1', 'trv_el_securities_charge_details', 'trv_el_securities_charge'),
    // Requested insurance terms
    yn('19CB-Indemnification', 'trv_el_indemnification'),
    yn('19CB-IndemnificationYes', 'trv_el_indemnification_all'),
    ...LIMITS.map(([v, , box]) => check(box, 'trv_el_limit', v)),
    { kind: 'text', f: '20-OtherText', q: 'trv_el_limit_other', when: { q: 'trv_el_limit', eq: 'other' } },
    yn('1CB-ApplicantPayments', 'trv_el_current'), // printed as 21
    ifYes('21-Expiringcarrier', 'trv_el_current_carrier', 'trv_el_current'),
    ifYes('21-Expiringlimit', 'trv_el_current_limit', 'trv_el_current', 'currency'),
    ifYes('21-Expirationdate', 'trv_el_current_expiration', 'trv_el_current', 'date'),
    ifYes('21-Deductible', 'trv_el_current_deductible', 'trv_el_current', 'currency'),
    ifYes('21-Retroactivedate', 'trv_el_current_retro', 'trv_el_current', 'date'),
    yn('22CB-DOCoverage', 'trv_el_do_current'),
    ifYes('1-PaymentsMade', 'trv_el_do_carrier', 'trv_el_do_current'), // printed as 22, expiring carrier
    ifYes('22-Expiringlimit', 'trv_el_do_limit', 'trv_el_do_current', 'currency'),
    ifYes('22-Expirationdate', 'trv_el_do_expiration', 'trv_el_do_current', 'date'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s('1a', 'trv_el_lawyers'), s('1b', 'trv_el_legal_assistants'), s('2', 'trv_el_contract_attorneys'),
    s('3', 'trv_el_foreign'), s('3', 'trv_el_foreign_details', 'if yes'),
    ...AREAS.map(([v], i) => sHas(`4${'abcdefghij'[i]}`, 'trv_el_practice_areas', v)),
    s('5', 'trv_el_pro_bono'), s('5', 'trv_el_pro_bono_details', 'if yes'),
    s('6', 'trv_el_moonlighting'), s('6', 'trv_el_moonlighting_details', 'if yes'),
    s('7', 'trv_el_attorney_of_record'), s('7', 'trv_el_attorney_of_record_details', 'if yes'),
    s('8', 'trv_el_represent_insiders'), s('8', 'trv_el_represent_insiders_details', 'if yes'),
    s('9', 'trv_el_personal_services'), s('9', 'trv_el_personal_services_details', 'if yes'),
    s('10', 'trv_el_sign_registration'),
    ...OPINIONS.map(([v], i) => sHas(`11${'abcd'[i]}`, 'trv_el_opinions', v)),
    s('11', 'trv_el_opinions_details', 'if any of 11a-d'),
    ...POLICIES.map(([v], i) => sHas(`12${'abcd'[i]}`, 'trv_el_policies', v)),
    s('13', 'trv_el_registration_opinions', 'publicly traded companies'), s('13', 'trv_el_outside_counsel_approves', 'if yes'),
    s('14', 'trv_el_sec_practice'), s('14', 'trv_el_sec_practice_details', 'if yes'),
    s('15', 'trv_el_known_circumstances'), s('15', 'trv_el_known_circumstances_details', 'if yes'),
    s('16', 'trv_el_claims_5y'), s('16', 'trv_el_claims_5y_details', 'if yes'),
    s('17', 'trv_el_discipline'), s('17', 'trv_el_discipline_details', 'if yes'),
    s('18', 'trv_el_securities_charge'), s('18', 'trv_el_securities_charge_details', 'if yes'),
    s('19', 'trv_el_indemnification'), s('19', 'trv_el_indemnification_all', 'if yes'),
    s('20', 'trv_el_limit'), s('20', 'trv_el_limit_other', 'if another amount'),
    s('21', 'trv_el_current'), s('21', 'trv_el_current_carrier'), s('21', 'trv_el_current_limit'),
    s('21', 'trv_el_current_expiration'), s('21', 'trv_el_current_deductible'), s('21', 'trv_el_current_retro'),
    s('22', 'trv_el_do_current'), s('22', 'trv_el_do_carrier'), s('22', 'trv_el_do_limit'), s('22', 'trv_el_do_expiration'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: extras,
}
