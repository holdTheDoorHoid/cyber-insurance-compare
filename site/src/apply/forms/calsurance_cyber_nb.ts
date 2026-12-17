// Calsurance - Cyber Insurance Application, New Business Application. The footer is an unfilled
// template code ("XXX A00XXS CW (XX/XX)"); the PDF metadata is dated February 2019.
// Field listing: research/pdf-fields/calsurance-cyber-new-business-application.json
//
// Fills 57 of 85 fields. Field names were checked against the printed labels by page position
// (pdftotext -bbox against the widget rects); many names are generic or belong to a neighbouring
// label.
//
// The big gap: from question 5 onward, this PDF's Yes and No boxes are built as ONE radio group per
// column per block of questions (for example every "Yes" box in question 7 is one group, every
// "No" box another). A radio group can only have one box ticked, so the form cannot record more
// than one Yes and one No per block, even when filled by hand in a PDF viewer. We leave all of
// those 14 groups blank: print the filled form and tick the Yes/No boxes by hand from the answer
// sheet. The separate N/A boxes in questions 5 and 6 are independent checkboxes and are filled.
// Question 1's Yes/No is a proper group of its own and is filled.
//
// Also left blank on purpose:
// - Date of formation: one field drawn in three places (month / day / year), so anything typed
//   shows up in all three boxes.
// - Employees by region (US/Canada, UK, other countries): no question asks for the split; the total
//   is filled.
// - The authorised signature and its date, and the whole producer block except the producer's name
//   and email (producer signature, date, street, city, state, ZIP and licence number).
// - The N/A box for "is this information stored on mobile devices" (5a iii): that is a plain yes/no.
//
// Field names that do not describe their box:
// - Applicant type: "Applicant Type" = Individual, "Name of Applicant ..." = Corporation,
//   "Corporation" = Partnership, "Partnership" = Other. There is no text field for the applicant's
//   name on page 1; it goes in "Applicant Name" on page 4.
// - Question 4 boxes are tiny text fields: undefined = Social Security numbers, undefined_2 =
//   driver's licence, undefined_3 = financial account numbers, undefined_5 = credit card numbers,
//   undefined_6 = health information, undefined_7 = biometric data. We write "X".
// - Question 17: Text6 = insurer, Text7 = limit, Text9 = retention, Text8 = premium.
//
// Judgement calls:
// - Applicant type: "Individual" <- sole proprietor; "Corporation" <- corporation or nonprofit
//   corporation; "Partnership" <- partnership; "Other" <- LLC or other.
// - "Email address" and "Telephone number" in General Information <- contact_email and the main
//   business phone.
// - Question 3 revenue table: the total column is revenue_last_fy; online sales total is revenue
//   times pct_revenue_online. Region columns are filled only when pct_revenue_foreign is 0 (all US):
//   US/Canada = the total, UK and other countries = 0.
// - 5a "If No, stored on a segregated server" N/A box is ticked when the data IS encrypted at rest
//   (or that question is not applicable), since the follow-up then does not apply. 5a iii "If Yes,
//   are such devices encrypted" N/A box is ticked when the information is not kept on mobile devices
//   or encryption_mobile is "not applicable".
// - 6b GDPR N/A box is ticked when the business is not subject to GDPR (trv_gdpr_subject = no).
// - 9b recovery time: rto_hours decides the box when its range fits one box (12 to 24 hours, or
//   more than 3 days -> 48+); otherwise a follow-up (cals_recovery_hours) narrows it down.
// - Producer name <- broker contact and agency; producer email <- broker_email.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { cfc_claims_details, cfc_regulator_ever } from './cfc_large_v21'
import { check, fullAddress, join, s, sHas, text, yn } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))
const yesno = { type: 'yesno' as const }

// ---------------------------------------------------------------- new questions
export const cals_ownership_details: Question = {
  id: 'cals_ownership_details', section: 'basics', type: 'textarea',
  label: 'If another company owns the business, or the business has a controlling stake in another company, give details',
  help: 'A controlling stake usually means owning more than half. Leave blank if neither applies.',
}
export const cals_pii_on_mobile: Question = {
  id: 'cals_pii_on_mobile', section: 'data', ...yesno,
  label: 'Is sensitive personal information kept on laptops, phones or other mobile devices?',
}
export const cals_encryption_compensating: Question = {
  id: 'cals_encryption_compensating', section: 'data', type: 'textarea',
  label: 'Where sensitive information is not encrypted, what other protections are in place?',
  help: 'Sometimes called compensating controls: for example strict access limits, a separate network segment, or physical security.',
}
export const cals_other_law_compliant: Question = {
  id: 'cals_other_law_compliant', section: 'data', type: 'yesno_na',
  label: 'Is the business compliant with any other privacy law that applies to it?',
  help: 'For example the California Consumer Privacy Act (CCPA). "Not applicable" if no other privacy law applies.',
}
export const cals_other_law_name: Question = {
  id: 'cals_other_law_name', section: 'data', type: 'text',
  label: 'Which other privacy law(s)?',
  showIf: { q: 'cals_other_law_compliant', in: ['yes', 'no'] },
}
export const cals_vendor_contracts: Question = {
  id: 'cals_vendor_contracts', section: 'vendors', ...yesno,
  label: 'Is there a written contract with every outside party that can access sensitive information?',
  help: 'This includes business associate agreements, the contracts HIPAA requires with vendors that handle health information.',
}
export const cals_recovery_hours: Question = {
  id: 'cals_recovery_hours', section: 'backups', type: 'choice',
  label: 'More precisely, how long would it take to be fully working again after a network disruption?',
  showIf: { q: 'rto_hours', in: ['0-12', '24-72'] },
  choices: c([['1-4', '1 to 4 hours'], ['4-8', '4 to 8 hours'], ['8-12', '8 to 12 hours'], ['24-48', '24 to 48 hours'], ['48+', 'More than 48 hours']]),
}
export const cals_patch_test_env: Question = {
  id: 'cals_patch_test_env', section: 'devices', ...yesno,
  label: 'Are patches and other system changes tried out in a test environment before they go onto your main systems?',
  help: 'A test environment is a separate copy of your systems used to check that changes work and do not break anything.',
}
const XFER: Array<[string, string, Question['type'], string]> = [
  ['count', 'DomesticDaily average number of transfers|ForeignDaily average number of transfers', 'number', 'On an average day, how many {} funds transfers does the business send?'],
  ['daily_amount', 'DomesticAverage amount transferred per day|ForeignAverage amount transferred per day', 'currency', 'On an average day, how much money in total does the business send by {} transfer?'],
  ['max_amount', 'DomesticMaximum amount in any one transfer|ForeignMaximum amount in any one transfer', 'currency', 'What is the largest single {} transfer the business makes?'],
  ['asia_russia_pct', 'DomesticPercentage going to AsiaRussia combined|ForeignPercentage going to AsiaRussia combined', 'percent', 'What share of {} transfers goes to Asia or Russia (%)?'],
]
export const cals_transfers: Question[] = XFER.flatMap(([k, , type, label]) => (['domestic', 'foreign'] as const).map((where): Question => ({
  id: `cals_xfer_${k}_${where}`, section: 'vendors', type,
  label: label.replace('{}', where === 'domestic' ? 'domestic (within the US)' : 'international'),
  help: 'Funds transfers means payments the business sends electronically, such as wires and ACH payments. An estimate is fine; enter 0 if none.',
})))
export const cals_verify_threshold: Question = {
  id: 'cals_verify_threshold', section: 'vendors', type: 'currency',
  label: 'Above what amount are transfer requests checked through a separate channel?',
  help: 'Enter 0 if every request is checked, whatever the amount.',
  showIf: { q: 'fundstransfer_oob_verify', eq: 'yes' },
}
export const cals_verify_all_sources: Question = {
  id: 'cals_verify_all_sources', section: 'vendors', ...yesno,
  label: 'Is that checking done for transfer requests that come from inside the business as well as from outside?',
  showIf: { q: 'fundstransfer_oob_verify', eq: 'yes' },
}
export const cals_pii_consent: Question = {
  id: 'cals_pii_consent', section: 'data', ...yesno,
  label: 'Do you get people’s consent when you collect their personal information?',
}
export const cals_consumer_law_compliance: Question = {
  id: 'cals_consumer_law_compliance', section: 'people', ...yesno,
  label: 'Are there procedures to follow the Telephone Consumer Protection Act, anti-spam laws and other consumer protection laws?',
  help: 'The Telephone Consumer Protection Act (TCPA) limits marketing calls, texts and faxes. Anti-spam laws such as CAN-SPAM set rules for marketing email.',
}
export const cals_declined_cancelled: Question = {
  id: 'cals_declined_cancelled', section: 'history', ...yesno,
  label: 'Has any insurer ever refused, cancelled or declined to renew cyber or similar insurance for the business?',
}
export const cals_aware_first_party_loss: Question = {
  id: 'cals_aware_first_party_loss', section: 'history', ...yesno,
  label: 'Is anyone at the business aware of anything that could reasonably lead to a loss to the business itself, such as a data breach or an extortion threat?',
  help: 'A "first-party" loss is a cost the business itself suffers, as opposed to a claim made by someone else.',
}
export const cals_aware_crime_loss: Question = {
  id: 'cals_aware_crime_loss', section: 'history', ...yesno,
  label: 'Is anyone at the business aware of anything that could reasonably lead to a loss of money, securities or property through social engineering, fraud or other crime?',
  help: 'Social engineering means tricking people (by email, phone or text) into handing over money or access.',
}
export const cals_pii_loss_3y: Question = {
  id: 'cals_pii_loss_3y', section: 'history', ...yesno,
  label: 'In the last 3 years, has any personal information the business looks after been released, lost or disclosed?',
}
export const cals_intrusion_dos_3y: Question = {
  id: 'cals_intrusion_dos_3y', section: 'history', ...yesno,
  label: 'In the last 3 years, has the business had a known network intrusion or denial-of-service attack?',
  help: 'A denial-of-service attack floods a website or network with traffic to knock it offline.',
}
export const cals_claims_5y: Question = {
  id: 'cals_claims_5y', section: 'history', ...yesno,
  label: 'In the last 5 years, has anyone made a claim or taken legal action against the business, its people, or related companies?',
}
export const cals_reported_to_insurer: Question = {
  id: 'cals_reported_to_insurer', section: 'history', ...yesno,
  label: 'Have any of the matters in the claims questions been reported to a current or former insurer?',
}

// ---------------------------------------------------------------- helpers
const num = (v: AnswerValue | undefined): number | null => {
  if (typeof v !== 'string') return null
  const t = v.replace(/[$,%\s]/g, '')
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null
}
const money = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

/** Tiny text box used as a tick box: "X" when the condition holds. */
const xBox = (f: string, q: string, test: (v: AnswerValue | undefined) => boolean): Fill =>
  ({ kind: 'compute', f, qs: [q], out: 'text', fn: get => (test(get(q)) ? 'X' : null) })

const onlineTotal = (get: (id: string) => AnswerValue | undefined): number | null => {
  const r = num(get('revenue_last_fy')), p = num(get('pct_revenue_online'))
  return r == null || p == null || p < 0 || p > 100 ? null : r * p / 100
}
/** Region column of the revenue table: only when all revenue is from the US. */
const regionCell = (f: string, row: 'total' | 'online', col: 'us' | 'zero'): Fill => ({
  kind: 'compute', f, qs: ['revenue_last_fy', 'pct_revenue_online', 'pct_revenue_foreign'], out: 'text',
  fn: get => {
    if (num(get('pct_revenue_foreign')) !== 0) return null
    const v = row === 'total' ? num(get('revenue_last_fy')) : onlineTotal(get)
    if (v == null) return null
    return col === 'us' ? money(v) : '0'
  },
})

const HOUR_BOXES: Array<[string, string]> = [
  ['14 Hours', '1-4'], ['48 Hours', '4-8'], ['812 Hours', '8-12'], ['1224 Hours', '12-24'], ['2448 Hours', '24-48'], ['48 Hours_2', '48+'],
]
const recoveryBox = (f: string, box: string): Fill => ({
  kind: 'compute', f, qs: ['rto_hours', 'cals_recovery_hours'], out: 'state',
  fn: get => {
    const r = get('rto_hours'), d = get('cals_recovery_hours')
    let bucket: string | null = null
    if (r === '12-24') bucket = '12-24'
    else if (r === '72+') bucket = '48+'
    else if (r === '0-12' && (d === '1-4' || d === '4-8' || d === '8-12')) bucket = d
    else if (r === '24-72' && (d === '24-48' || d === '48+')) bucket = d
    if (!bucket) return null
    return bucket === box ? 'On' : 'Off'
  },
})

const Q1 = '1  Has the Applicant been involved in a merger acquisition or consolidation with another entity in the last'

export const calsurance_cyber_nb: FormMap = {
  id: 'calsurance_cyber_nb',
  carrier: 'Calsurance (program agency; carrier per form text)',
  title: 'Cyber Insurance Application - New Business Application',
  formNumber: 'XXX A00XXS CW (XX/XX) (placeholder footer)',
  edition: 'unknown (footer is an unfilled template code; PDF metadata dated Feb 2019)',
  kind: 'new_business',
  sourceUrl: 'https://www.calsurance.com/api/ManagedFile/1851/file/CyberApplication.pdf',
  recognize: {
    sha256: ['e4ffd36a1e773b81192cc942b515bf090d4255a8e5d7928da9ed93b40dd8534a'],
    fieldSignature: [Q1, 'UKTotal number of employees', 'DomesticMaximum amount in any one transfer', '812 Hours',
      'A written corporate privacy policy which is reviewed by a qualified lawyer actively followed and regularly',
      'undefined_13', 'NA_9', 'Text11', 'EMail Address'],
  },
  fillable: true,
  totalFields: 85,
  coverageNote: 'From question 5 on, this PDF links the Yes boxes (and the No boxes) of several questions together, so only one can be ticked per block. We leave those Yes/No boxes blank: print the form and tick them by hand from the answer sheet. Also left blank: date of formation, employees by region, signatures and dates, and the producer\'s address and licence.',
  fills: [
    // General information
    check('Applicant Type', 'legal_form', 'sole_prop', 'On'),
    check('Name of Applicant include names of all subsidiaries or affiliated companies to be insured attach a separate sheet if necessary',
      'legal_form', { in: ['corporation', 'nonprofit_corp'] }, 'On'),
    check('Corporation', 'legal_form', 'partnership', 'On'),
    check('Partnership', 'legal_form', { in: ['llc', 'other'] }, 'On'),
    fullAddress('Text1'),
    text('Text2', 'contact_email'),
    text('Text10', 'phone'),
    text('Text3', 'website_domains'),
    text('Text5', 'naics'),
    text('Text4', 'business_description'),
    // 1
    yn(Q1, 'mna_12m'),
    // 3 table
    text('TotalTotal number of employees', 'employee_count', 'number'),
    regionCell('fill_12', 'total', 'us'), regionCell('fill_13', 'total', 'zero'), regionCell('fill_14', 'total', 'zero'),
    text('fill_15', 'revenue_last_fy', 'currency'),
    regionCell('fill_16', 'online', 'us'), regionCell('fill_17', 'online', 'zero'), regionCell('fill_18', 'online', 'zero'),
    {
      kind: 'compute', f: 'fill_19', qs: ['revenue_last_fy', 'pct_revenue_online'], out: 'text',
      fn: get => { const v = onlineTotal(get); return v == null ? null : money(v) },
    },
    // 4 sensitive information
    xBox('undefined', 'collects_ssn', v => v === 'yes'),
    xBox('undefined_2', 'phly_pii_more', v => Array.isArray(v) && v.includes('drivers_license')),
    xBox('undefined_3', 'phly_pii_more', v => Array.isArray(v) && v.includes('bank')),
    xBox('undefined_5', 'collects_card_data', v => v === 'yes'),
    xBox('undefined_6', 'collects_phi', v => v === 'yes'),
    xBox('undefined_7', 'biometric_data', v => v === 'yes'),
    text('Other please specify', 'phly_pii_other'),
    // 5a N/A boxes
    check('NA', 'encryption_at_rest', 'na', 'On'),
    check('NA_2', 'encryption_at_rest', { in: ['yes', 'na'] }, 'On'),
    check('NA_3', 'encryption_in_transit', 'na', 'On'),
    {
      kind: 'compute', f: 'NA_5', qs: ['cals_pii_on_mobile', 'encryption_mobile'], out: 'state',
      fn: get => {
        const m = get('cals_pii_on_mobile'), e = get('encryption_mobile')
        if (m === 'no' || e === 'na') return 'On'
        if (m === 'yes' && (e === 'yes' || e === 'no')) return 'Off'
        return null
      },
    },
    // 6 N/A boxes
    check('NA_6', 'pci_compliant', 'na', 'On'),
    check('NA_7', 'trv_gdpr_subject', 'no', 'On'),
    check('NA_8', 'hipaa_compliant', 'na', 'On'),
    check('NA_9', 'cals_other_law_compliant', 'na', 'On'),
    // 9b
    ...HOUR_BOXES.map(([f, box]) => recoveryBox(f, box)),
    // 14 transfers
    ...XFER.flatMap(([k, fields, type]) => {
      const [dom, forn] = fields.split('|')
      const fmt = type === 'currency' ? 'currency$' as const : type === 'percent' ? 'percent%' as const : 'number' as const
      return [text(dom, `cals_xfer_${k}_domestic`, fmt), text(forn, `cals_xfer_${k}_foreign`, fmt)]
    }),
    // 17 current insurance
    text('Text6', 'current_carrier'),
    text('Text7', 'current_limit', 'currency'),
    text('Text9', 'current_retention', 'currency'),
    text('Text8', 'current_premium', 'currency'),
    // Applicant information (printed name and title only)
    text('undefined_17', 'applicant_name'),
    join('undefined_19', ['signer_name', 'signer_title'], ', '),
    // Producer information (name and email only)
    join('undefined_21', ['broker_contact', 'broker_agency'], ', '),
    text('EMail Address', 'broker_email'),
  ],
  sheet: [
    s('General', 'applicant_name', 'with any subsidiaries to be insured'), s('General', 'legal_form', 'applicant type'),
    s('General', 'address_street', 'headquarters'), s('General', 'address_city'), s('General', 'address_state'), s('General', 'address_zip'),
    s('General', 'year_established', 'the form asks for the full date of formation'),
    s('General', 'contact_email'), s('General', 'phone'), s('General', 'website_domains'), s('General', 'naics'),
    s('General', 'business_description', 'nature of business'),
    s('1', 'mna_12m'),
    s('2', 'cals_ownership_details'),
    s('3', 'employee_count', 'total; split by region by hand'),
    s('3', 'revenue_last_fy', 'total; split by region by hand unless all revenue is from the US'),
    s('3', 'pct_revenue_foreign'), s('3', 'pct_revenue_online', 'online sales total = revenue x this share'),
    s('4', 'collects_ssn', 'Social Security numbers'),
    sHas('4', 'phly_pii_more', 'drivers_license', 'driver’s licence numbers'),
    sHas('4', 'phly_pii_more', 'bank', 'financial account numbers'),
    s('4', 'collects_card_data', 'credit card numbers'), s('4', 'card_txn_volume', 'write next to the credit card box'),
    s('4', 'collects_phi', 'personal health information'), s('4', 'biometric_data'), s('4', 'phly_pii_other', 'other'),
    s('5', 'pii_record_count', 'unique personal-information records'),
    s('5a(i)', 'encryption_at_rest'), s('5a(i)', 'tmhcc_server_segregation', 'only if not encrypted at rest'),
    s('5a(ii)', 'encryption_in_transit'),
    s('5a(iii)', 'cals_pii_on_mobile'), s('5a(iii)', 'encryption_mobile', 'if kept on mobile devices: are they encrypted'),
    s('5b', 'cals_encryption_compensating'),
    s('6a', 'pci_compliant'), s('6b', 'trv_gdpr_subject', 'N/A if no'), s('6b', 'trv_gdpr_compliant'),
    s('6c', 'hipaa_compliant'), s('6d', 'cals_other_law_compliant'), s('6d', 'cals_other_law_name'),
    s('7', 'security_owner', 'one person responsible for privacy and information security'),
    s('7', 'phly_privacy_policy_legal', 'written privacy policy reviewed by a lawyer'),
    s('7', 'security_training_annual', 'yearly privacy training'),
    s('7', 'arch_hire_criminal', 'pre-hire screening: yes if any screening is done'), s('7', 'arch_hire_drug'),
    s('7', 'arch_hire_credit'), s('7', 'arch_hire_work'),
    s('7', 'atbay_pen_tests', 'third-party security assessments or penetration tests'),
    sHas('7', 'trv_privacy_controls', 'data_retention', 'policies on keeping and destroying data'),
    s('7', 'cals_vendor_contracts'), s('7', 'phly_vendor_indemnity', 'hold-harmless or indemnity clauses'),
    s('8', 'antivirus'), s('8', 'patch_process', 'timely patching'), s('8', 'ids_ips'), s('8', 'firewall'),
    s('8', 'trv_password_complexity', 'strong-password policy'),
    s('8', 'phly_role_based_access', 'role-based access'), s('8', 'offboarding_access_termination', 'prompt removal of access'),
    s('8', 'mfa_remote_access'),
    s('9', 'bcp_drp_plan', 'business continuity plan'), s('9a', 'bcp_drp_tested'),
    s('9b', 'rto_hours'), s('9b', 'cals_recovery_hours'),
    s('10', 'bcp_drp_plan', 'disaster recovery plan'), s('10', 'bcp_drp_tested'),
    s('11', 'incident_response_plan'), s('11', 'trv_plans_tested', 'is it regularly tested'),
    s('12', 'vendor_security_requirements'), s('13', 'cals_patch_test_env'),
    ...XFER.flatMap(([k]) => [s('14', `cals_xfer_${k}_domestic`), s('14', `cals_xfer_${k}_foreign`)]),
    s('15', 'fundstransfer_oob_verify'), s('15a', 'cals_verify_threshold'), s('15b', 'axis_transfer_verify_detail'),
    s('15c', 'cals_verify_all_sources'),
    s('16', 'corvus_media_rights', 'rights to third-party content'), s('16', 'media_legal_review'),
    s('16', 'media_takedown_procedure'), s('16', 'cals_pii_consent'), s('16', 'cals_consumer_law_compliance'),
    s('17', 'current_carrier'), s('17', 'current_limit'), s('17', 'current_retention'), s('17', 'current_premium'),
    s('18', 'cals_declined_cancelled'),
    s('19a', 'known_circumstances', 'a claim against you'), s('19b', 'cals_aware_first_party_loss'), s('19c', 'cals_aware_crime_loss'),
    s('20', 'cals_pii_loss_3y'), s('21', 'cals_intrusion_dos_3y'), s('22', 'cfc_regulator_ever'),
    s('23', 'cals_claims_5y'), s('24', 'cals_reported_to_insurer'),
    s('19-24', 'cfc_claims_details', 'details for any "yes"; attach a sheet'),
    s('Applicant information', 'signer_name'), s('Applicant information', 'signer_title'),
    s('Producer', 'broker_contact'), s('Producer', 'broker_agency'), s('Producer', 'broker_email'),
  ],
  extraQuestions: [
    cals_ownership_details, cals_pii_on_mobile, cals_encryption_compensating, cals_other_law_compliant, cals_other_law_name,
    cals_vendor_contracts, cals_recovery_hours, cals_patch_test_env, ...cals_transfers, cals_verify_threshold,
    cals_verify_all_sources, cals_pii_consent, cals_consumer_law_compliance, cals_declined_cancelled,
    cals_aware_first_party_loss, cals_aware_crime_loss, cals_pii_loss_3y, cals_intrusion_dos_3y, cals_claims_5y,
    cals_reported_to_insurer,
    // Shared with CFC's large-corporate form (same objects).
    cfc_regulator_ever, cfc_claims_details,
  ],
}
