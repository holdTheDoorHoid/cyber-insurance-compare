// Coalition - Coalition Cyber Policy Application (US)
// Form CYUSP-00NA-1022-01, edition 10/22 (file label 202302). Field listing: research/pdf-fields/coalition-CYUSP-00NA-1022-01-cyber-application.json
//
// Fills 72 of 79 fields. Left blank on purpose:
// - 'Signature 3' and 'Date 5' (signature and signature date).
// - 'Question 5c' (Q5 N/A): we only know whether weekly, separated backups exist, not why the
//   question would not apply.
// - 'Question 6d 3': the third box on 6d is printed "on administrative accounts and all cloud
//   services where supported", a qualifier we do not ask about.
// - 'Question 7c3' (Q7c N/A), 'Question 9a9' (Q10 N/A) and 'Question 11c' (Q11 N/A): our questions
//   have no N/A answer.
//
// Every Yes/No/N/A is a separate checkbox field. Boxes are printed NO, YES, N/A from left to right;
// names and positions agree except for these quirks (checked against widget positions):
// - 'msp3' (Yes) / 'msp4' (No) are the Q1 loss-history boxes, not part of the MSP line.
// - 'Question 8a*' is printed Q8, 'Question 9a1-3' is printed Q9, 'Question 9a7-9' is printed Q10.
// - Signature page: 'Fistname 3' is the printed name; 'Phone number 3' sits under JOB TITLE;
//   'Job title 3' sits under POLICY HOLDER EMAIL.
// - 'Question 1 explanation 2/3/4' are the 1a / 1b / 1c answer lines (1c has a printed "$").
//
// Judgement calls:
// - Business-activity boxes come from restricted_industry_activities: Yes when that activity is
//   picked, No when the question is answered without it.
// - Q1 (msp3/msp4) is Yes when any of our 3-year incident, privacy/security claim or
//   published-content complaint questions is yes; No only when all three are no. Government
//   investigations are not asked separately for 3 years; the answer sheet points this out.
// - Q4 is Yes when the business takes cards, holds health data or non-employee Social Security
//   numbers, or holds any personal records; No only when all of those are no and the record count
//   is 0.
// - Q5 is Yes when backups are at least weekly AND a copy is offline or separated; No when there
//   are no backups, they are less often than weekly, or no copy is separated. Otherwise blank.
// - 'Job title 3' (policyholder email) is filled with the application contact's email.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { check, join, s, sHas, text, ynPair } from './helpers'
import { bzl_known_circumstances_detail } from './beazley_shared'

// ------------------------------------------------------------------ Extra questions
const coal_gross_profit: Question = {
  id: 'coal_gross_profit', section: 'basics', type: 'currency',
  label: 'Expected gross profit (net revenue) for the next 12 months',
  help: 'Gross profit is revenue minus the direct cost of the goods or services sold, before overheads such as rent and salaries. Some businesses call this net revenue.',
}

const coal_largest_single_loss: Question = {
  id: 'coal_largest_single_loss', section: 'history', type: 'currency',
  label: 'Largest single claim or incident loss in that time (approximate)',
  help: 'The cost of the biggest one on its own, including incident response costs.',
  showIf: { q: 'cyber_incident_3y', eq: 'yes' },
}

const coal_verify_threshold: Question = {
  id: 'coal_verify_threshold', section: 'vendors', type: 'choice',
  label: 'Which requests to send money (ACH, wire and similar) get confirmed through a separate, known channel before they are paid?',
  help: 'A separate, known channel means for example calling back on a number you already have, not one given in the request.',
  choices: [
    { v: 'all', label: 'All of them, whatever the amount' },
    { v: 'over_5k', label: 'Those over $5,000' },
    { v: 'over_25k', label: 'Only those over $25,000' },
    { v: 'none', label: 'None as a rule' },
    { v: 'na', label: 'Not applicable: the business does not send such payments' },
  ],
}

const coal_tech_eo: Question = {
  id: 'coal_tech_eo', section: 'history', type: 'yesno_na',
  label: 'Will the business have a technology errors and omissions (tech E&O) policy in force at the same time as this cyber policy?',
  help: 'Tech E&O insurance covers claims that a technology product or service the business provides failed or was done badly.',
}

const coal_prof_eo: Question = {
  id: 'coal_prof_eo', section: 'history', type: 'yesno_na',
  label: 'Will the business have a professional liability (errors and omissions, or professional indemnity) policy in force at the same time as this cyber policy?',
  help: 'Professional liability insurance covers claims that professional advice or services caused a client a loss.',
}

const coal_media_complaints_detail: Question = {
  id: 'coal_media_complaints_detail', section: 'history', type: 'textarea',
  label: 'Describe the complaints about published content',
  showIf: { q: 'media_complaints_3y', eq: 'yes' },
}

// ------------------------------------------------------------------ Local builders
const str = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? ''))

/** Yes/No checkbox pair for one option of restricted_industry_activities. */
const activityPair = (fNo: string, fYes: string, has: string): Fill[] => [
  check(fYes, 'restricted_industry_activities', { has }),
  {
    kind: 'compute', f: fNo, qs: ['restricted_industry_activities'], out: 'state',
    fn: get => {
      const v = get('restricted_industry_activities')
      if (!Array.isArray(v) || v.length === 0) return null
      return v.includes(has) ? 'Off' : 'No'
    },
  },
]

/** Separate NO / YES / N/A checkboxes for a yes/no/na question (on-states No, Yes, n/a). */
const ynnaBoxes = (fNo: string, fYes: string, fNa: string, q: string): Fill[] => [
  check(fNo, q, 'no', 'No'), check(fYes, q, 'yes', 'Yes'), check(fNa, q, 'na', 'n/a'),
]

/** A compute that ticks one checkbox when `pick` returns the box's own state. */
const computedBoxes = (fNo: string, fYes: string, qs: string[], pick: (get: (id: string) => AnswerValue | undefined) => 'yes' | 'no' | null): Fill[] => [
  { kind: 'compute', f: fNo, qs, out: 'state', fn: get => { const r = pick(get); return r == null ? null : r === 'no' ? 'No' : 'Off' } },
  { kind: 'compute', f: fYes, qs, out: 'state', fn: get => { const r = pick(get); return r == null ? null : r === 'yes' ? 'Yes' : 'Off' } },
]

const lossHistory = (get: (id: string) => AnswerValue | undefined): 'yes' | 'no' | null => {
  const a = [get('cyber_incident_3y'), get('claims_3y'), get('media_complaints_3y')].map(str)
  if (a.includes('yes')) return 'yes'
  if (a.every(x => x === 'no')) return 'no'
  return null
}

const holdsSensitive = (get: (id: string) => AnswerValue | undefined): 'yes' | 'no' | null => {
  const flags = [get('collects_card_data'), get('collects_phi'), get('collects_ssn')].map(str)
  const n = Number(str(get('pii_record_count')).replace(/[,\s]/g, ''))
  const hasCount = str(get('pii_record_count')).trim() !== '' && Number.isFinite(n)
  if (flags.includes('yes') || (hasCount && n > 0)) return 'yes'
  if (flags.every(x => x === 'no') && hasCount && n === 0) return 'no'
  return null
}

const weeklySeparatedBackups = (get: (id: string) => AnswerValue | undefined): 'yes' | 'no' | null => {
  const exist = str(get('backups_exist')), freq = str(get('backup_frequency')), sep = str(get('backup_separated'))
  if (exist === 'no') return 'no'
  if (exist !== 'yes') return null
  if (freq === 'monthly' || freq === 'less' || sep === 'no') return 'no'
  if (['continuous', 'daily', 'weekly'].includes(freq) && sep === 'yes') return 'yes'
  return null
}

/** Q7a (> $5,000) and Q7b (> $25,000) from the threshold answer. */
const thresholdBoxes = (fNo: string, fYes: string, fNa: string, yesFor: string[]): Fill[] => {
  const pick = (v: string): string | null =>
    v === 'na' ? 'na' : yesFor.includes(v) ? 'yes' : v ? 'no' : null
  const box = (f: string, want: string, on: string): Fill => ({
    kind: 'compute', f, qs: ['coal_verify_threshold'], out: 'state',
    fn: get => { const r = pick(str(get('coal_verify_threshold'))); return r == null ? null : r === want ? on : 'Off' },
  })
  return [box(fNo, 'no', 'No'), box(fYes, 'yes', 'Yes'), box(fNa, 'na', 'n/a')]
}

export const coalition_us_new_2022: FormMap = {
  id: 'coalition_us_new_2022',
  carrier: "Coalition",
  title: "Coalition Cyber Policy Application (US)",
  formNumber: "CYUSP-00NA-1022-01",
  edition: "10/22 (file label 202302)",
  kind: 'new_business',
  sourceUrl: "https://cdn.intelligencebank.com/us/share/NMXD/DX90l/Xo8rX/original/Coalition-Cyber-USA-NEWAPP-COMBINED-202302",
  recognize: {
    sha256: ['7ea59214eec314ae38ebeec3b2d709431f1aa23016b7787a78cf348569770c6e'],
    fieldSignature: ["1 Name Insured 2", "12 Gross Profit 2", "msp1", "Question 2b", "Question 5b", "Question 6c2", "Question 7b2", "Question 9a2"],
  },
  fillable: true,
  totalFields: 79,
  coverageNote: 'Signature and date are left for you. A few “N/A” boxes, and the extra box on 6d, are left for you to tick if they apply.',
  fills: [
    // Header
    text('1 Name Insured 2', 'applicant_name'),
    join('2 Website 2', ['website_domains', 'website_domains_additional']),
    text('5 Address 2', 'address_street'),
    text('6 City 2', 'address_city'),
    text('7 State 2', 'address_state'),
    text('8 Zip 2', 'address_zip'),
    text('9 Industry 2', 'industry'),
    {
      kind: 'select', f: '10 Employees 2', q: 'employee_count', rules: [
        [{ range: [0, 25] }, '1-25'], [{ range: [26, 50] }, '26-50'], [{ range: [51, 250] }, '51-250'],
        [{ range: [251, 1000] }, '251-1,000'], [{ range: [1001, null] }, '+1,000'],
      ],
    },
    text('11 Revenue 2', 'revenue_next_12m', 'currency'),     // form prints "$" and "expected over the next 12 months"
    text('12 Gross Profit 2', 'coal_gross_profit', 'currency'),
    ...activityPair('Adult content 1', 'Adult content 2', 'adult'),
    ...activityPair('Crypto 1', 'crypto2', 'crypto'),
    ...activityPair('gambling1', 'gambling 2', 'gambling'),
    ...activityPair('payment1', 'payment2', 'payment_processing'),
    ...activityPair('msp1', 'msp2', 'msp'),
    // 1 Loss history
    ...computedBoxes('msp4', 'msp3', ['cyber_incident_3y', 'claims_3y', 'media_complaints_3y'], lossHistory),
    { kind: 'text', f: 'Question 1 explanation 2', q: 'cyber_incident_count_3y', fmt: 'number', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    { kind: 'text', f: 'Question 1 explanation 3', q: 'cyber_incident_total_loss', fmt: 'currency', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    { kind: 'text', f: 'Question 1 explanation 4', q: 'coal_largest_single_loss', fmt: 'currency', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    { kind: 'text', f: '1d', q: 'cyber_incident_description', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    // 2
    ...ynPair('Question 2b', 'Question 2a', 'known_circumstances', 'Yes', 'No'),
    { kind: 'text', f: '2c', q: 'bzl_known_circumstances_detail', when: { q: 'known_circumstances', eq: 'yes' } },
    // 3
    ...ynPair('Question 3b', 'Question 3a', 'encryption_endpoints', 'Yes', 'No'),
    // 4
    ...computedBoxes('Question 4(no)', 'Question 4yes', ['collects_card_data', 'collects_phi', 'collects_ssn', 'pii_record_count'], holdsSensitive),
    { kind: 'text', f: 'Question 4 explanation 1', q: 'card_txn_volume', fmt: 'number', when: { q: 'collects_card_data', eq: 'yes' } },
    text('Question 4 explanation 2', 'pii_record_count', 'number'),
    // 5
    ...computedBoxes('Question 5a', 'Question 5b', ['backups_exist', 'backup_frequency', 'backup_separated'], weeklySeparatedBackups),
    // 6 MFA
    ...ynnaBoxes('Question 6a1', 'Question 6a2', 'Question 6a3', 'mfa_email'),
    ...ynnaBoxes('Question 6b 1', 'Question 6b 2', 'Question 6b 3', 'mfa_vpn'),
    ...ynnaBoxes('Question 6c1', 'Question 6c2', 'Question 6c3', 'mfa_remote_access'),
    ...ynPair('Question 6d 2', 'Question 6d 1', 'mfa_privileged', 'Yes', 'No'),   // 'na' clears both
    // 7 Funds transfer
    ...thresholdBoxes('Question 7a 1', 'Question 7a2', 'Question 7a3', ['all', 'over_5k']),
    ...thresholdBoxes('Question 7b1', 'Question 7b2', 'Question 7b3', ['all', 'over_5k', 'over_25k']),
    ...ynPair('Question 7c2', 'Question 7c1', 'vendor_bank_change_verify', 'Yes', 'No'),
    // 8, 9
    ...ynnaBoxes('Question 8a1', 'Question 8a2', 'Question 8a3', 'coal_tech_eo'),
    ...ynnaBoxes('Question 9a1', 'Question 9a2', 'Question 9a3', 'coal_prof_eo'),
    // 10, 11
    ...ynPair('Question 9a8', 'Question 9a7', 'media_complaints_3y', 'Yes', 'No'),
    { kind: 'text', f: '10a', q: 'coal_media_complaints_detail', when: { q: 'media_complaints_3y', eq: 'yes' } },
    ...ynPair('Question 11b', 'Question 11a', 'media_takedown_procedure', 'Yes', 'No'),
    // Signature page (signature and date left blank)
    text('Fistname 3', 'signer_name'),
    text('Phone number 3', 'signer_title'),          // printed JOB TITLE
    text('Job title 3', 'contact_email'),            // printed POLICY HOLDER EMAIL
    text('security c email', 'security_contact_email'),
    text('security c phone', 'security_contact_phone'),
  ],
  sheet: [
    s('Named insured', 'applicant_name'),
    s('Website and email domains', 'website_domains'), s('Website and email domains', 'website_domains_additional'),
    s('Address', 'address_street'), s('Address', 'address_city'), s('Address', 'address_state'), s('Address', 'address_zip'),
    s('Industry', 'industry'),
    s('No. of employees', 'employee_count', 'tick the matching range'),
    s('Revenue', 'revenue_next_12m', 'expected over the next 12 months'),
    s('Gross profit / net revenue', 'coal_gross_profit', 'expected over the next 12 months'),
    sHas('Businesses: adult content', 'restricted_industry_activities', 'adult'),
    sHas('Businesses: cryptocurrency or blockchain', 'restricted_industry_activities', 'crypto'),
    sHas('Businesses: gambling', 'restricted_industry_activities', 'gambling'),
    sHas('Businesses: payment processing', 'restricted_industry_activities', 'payment_processing'),
    sHas('Businesses: MSP / MSSP / remote network administration', 'restricted_industry_activities', 'msp'),
    s('1', 'cyber_incident_3y'), s('1', 'claims_3y'), s('1', 'media_complaints_3y', 'also counts government investigations about privacy laws'),
    s('1a', 'cyber_incident_count_3y'), s('1b', 'cyber_incident_total_loss'),
    s('1c', 'coal_largest_single_loss', 'the form asks whether any one was over $25,000'),
    s('1d', 'cyber_incident_description'),
    s('2', 'known_circumstances'), s('2', 'bzl_known_circumstances_detail'),
    s('3', 'encryption_endpoints'),
    s('4', 'collects_card_data'), s('4', 'collects_phi'), s('4', 'collects_ssn', 'any card, personal or health data about non-employees'),
    s('4a', 'card_txn_volume'), s('4b', 'pii_record_count'),
    s('5', 'backups_exist'), s('5', 'backup_frequency'), s('5', 'backup_separated', 'at least weekly AND offline or on a separate network'),
    s('6a', 'mfa_email'), s('6b', 'mfa_vpn'), s('6c', 'mfa_remote_access'), s('6d', 'mfa_privileged'),
    s('7a', 'coal_verify_threshold', 'requests over $5,000'), s('7b', 'coal_verify_threshold', 'requests over $25,000'),
    s('7c', 'vendor_bank_change_verify', 'any request to change banking details, including payroll'),
    s('8', 'coal_tech_eo'), s('9', 'coal_prof_eo'),
    s('10', 'media_complaints_3y'), s('10a', 'coal_media_complaints_detail'),
    s('11', 'media_takedown_procedure'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'contact_email', 'policyholder email'),
    s('Signature', 'security_contact_email'), s('Signature', 'security_contact_phone'),
  ],
  extraQuestions: [
    coal_gross_profit, coal_largest_single_loss, bzl_known_circumstances_detail, coal_verify_threshold,
    coal_tech_eo, coal_prof_eo, coal_media_complaints_detail,
  ],
}
