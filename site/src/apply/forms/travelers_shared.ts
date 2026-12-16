// Pieces shared by several Travelers maps (CYB-14104, 14202, 14204, 14301-14305).
//
// - `trvQ(id)` hands back the SAME question object that an older Travelers map already defines
//   (registry.ts throws if two different objects share an id), so the renewal and supplement maps
//   can reuse those extras without editing the files that own them.
// - The social engineering fraud questions (CYB-14301 short form and CYB-14302 long form) and the
//   community association questions (CYB-14104 new and CYB-14204 renewal) are defined here once.
// - `header` / `signoff` are the address block and the printed-name / agency block that every one
//   of these forms carries. Signatures, signature dates, the electronic-signature box and the
//   producer's name, licence number and date are never filled.
import type { Fill, Question } from '../types'
import { travelers_14102 } from './travelers_14102'
import { travelers_14203 } from './travelers_14203'
import { chubb_pf48163 } from './chubb_pf48163'
import { select, state, text } from './helpers'

const OLDER = [...(travelers_14102.extraQuestions ?? []), ...(travelers_14203.extraQuestions ?? [])]

/** An extra question already defined by CYB-14102 or CYB-14203 (same object). */
export function trvQ(id: string): Question {
  const q = OLDER.find(x => x.id === id)
  if (!q) throw new Error(`travelers_shared: no Travelers extra "${id}"`)
  return q
}

/** An extra question defined by the Chubb map (same object), for meanings that match exactly. */
export function chubbQ(id: string): Question {
  const q = chubb_pf48163.extraQuestions?.find(x => x.id === id)
  if (!q) throw new Error(`travelers_shared: no Chubb extra "${id}"`)
  return q
}

/** Name and street address block (field names are the same on every Travelers form). */
export const header = (): Fill[] => [
  text('InsuredName', 'applicant_name'),
  text('InsuredAddress', 'address_street'),
  text('InsuredCity', 'address_city'),
  select('InsuredState', 'address_state'),
  text('InsuredZipCode', 'address_zip'),
]

/** Printed name/title, agency block and additional information. Never the signatures. */
export const signoff = (): Fill[] => [
  { kind: 'join', f: 'AuthorizedRep-NameTitle', parts: ['signer_name', 'signer_title'], sep: ', ' },
  text('AgencyName', 'broker_agency'),
  { kind: 'join', f: 'AgencyContact', parts: ['broker_contact', 'broker_email'], sep: ', ' },
  text('AgencyPhoneNum', 'broker_phone'),
  text('AdditionalInfo', 'coverage_notes'),
]

// ------------------------------------------------------------------ social engineering fraud
const SE_HELP = 'Social engineering fraud is when someone pretends to be a vendor, client, boss or co-worker to trick staff into sending money.'
const wire = { q: 'trv_se_wire_payments', eq: 'yes' } as const
const vcb = { q: 'trv_se_vendor_change_callback', eq: 'yes' } as const
const ccb = { q: 'trv_se_client_callback', eq: 'yes' } as const

export const trv_se_wire_payments: Question = { id: 'trv_se_wire_payments', section: 'vendors', type: 'yesno',
  label: 'Does the business pay other people or companies by wire transfer?', help: SE_HELP }
export const trv_se_wire_frequency: Question = { id: 'trv_se_wire_frequency', section: 'vendors', type: 'text', showIf: wire,
  label: 'About how often are those wire payments made?', placeholder: 'e.g. a few times a month' }
export const trv_se_invoice_match: Question = { id: 'trv_se_invoice_match', section: 'vendors', type: 'yesno',
  label: 'Before paying a vendor, does someone check that the goods or services on the invoice were actually received?' }
export const trv_se_vendor_invoice_verify: Question = { id: 'trv_se_vendor_invoice_verify', section: 'vendors', type: 'yesno',
  label: 'Are there steps for checking that invoices and payment requests really come from the vendor?' }
export const trv_se_vendor_change_callback: Question = { id: 'trv_se_vendor_change_callback', section: 'vendors', type: 'yesno',
  label: 'When a vendor asks to change any of its account details (bank account, invoice, phone or fax number, address, contact), do you always confirm by phoning the vendor on a number you had before the request arrived?',
  help: 'A number "you had before" is one already on file, not one given in the change request itself.' }
export const trv_se_vendor_cb_other_person: Question = { id: 'trv_se_vendor_cb_other_person', section: 'vendors', type: 'yesno', showIf: vcb,
  label: 'Is that call made by someone other than the person who received the change request?' }
export const trv_se_vendor_cb_wait: Question = { id: 'trv_se_vendor_cb_wait', section: 'vendors', type: 'yesno', showIf: vcb,
  label: 'Is the change held until the vendor has answered and confirmed it?' }
export const trv_se_vendor_cb_other_contact: Question = { id: 'trv_se_vendor_cb_other_contact', section: 'vendors', type: 'yesno', showIf: vcb,
  label: 'Is the change confirmed with a different person at the vendor from the one who asked for it?' }
export const trv_se_vendor_cb_supervisor: Question = { id: 'trv_se_vendor_cb_supervisor', section: 'vendors', type: 'yesno', showIf: vcb,
  label: 'Must the supervisor of the person who received the change request approve it before it is made?' }
export const trv_se_account_age_check: Question = { id: 'trv_se_account_age_check', section: 'vendors', type: 'yesno',
  label: 'When a payment goes to bank details that were changed recently, do you check with the bank how long the receiving account has existed before sending it?',
  help: 'A newly opened receiving account is a common sign of a fake change request.' }
export const trv_se_client_verify: Question = { id: 'trv_se_client_verify', section: 'vendors', type: 'yesno',
  label: 'Are there steps for confirming that every client is genuine (for example credit or background checks, checking their location or bank details)?' }
export const trv_se_client_verify_details: Question = { id: 'trv_se_client_verify_details', section: 'vendors', type: 'textarea',
  showIf: { q: 'trv_se_client_verify', eq: 'yes' }, label: 'Describe those client checks' }
export const trv_se_client_verify_every: Question = { id: 'trv_se_client_verify_every', section: 'vendors', type: 'yesno',
  showIf: { q: 'trv_se_client_verify', eq: 'yes' }, label: 'Are those checks done for every transaction, before goods or services are provided?' }
export const trv_se_client_prepay: Question = { id: 'trv_se_client_prepay', section: 'vendors', type: 'yesno',
  label: 'Do clients ever pay in advance, before goods are delivered or work is done?' }
export const trv_se_client_funds_custody: Question = { id: 'trv_se_client_funds_custody', section: 'vendors', type: 'yesno',
  label: 'Does the business hold or control any client money, including escrow or trust accounts?' }
export const trv_se_client_funds_details: Question = { id: 'trv_se_client_funds_details', section: 'vendors', type: 'textarea',
  showIf: { q: 'trv_se_client_funds_custody', eq: 'yes' }, label: 'Describe what client money you hold and how it is overseen and protected' }
export const trv_se_client_system_access: Question = { id: 'trv_se_client_system_access', section: 'vendors', type: 'yesno',
  label: 'Does the business have access to any client’s financial systems (accounting, payroll, purchasing and so on)?' }
export const trv_se_client_system_details: Question = { id: 'trv_se_client_system_details', section: 'vendors', type: 'textarea',
  showIf: { q: 'trv_se_client_system_access', eq: 'yes' }, label: 'Describe that access and how it is overseen and protected' }
export const trv_se_client_instruction_channels: Question = { id: 'trv_se_client_instruction_channels', section: 'vendors', type: 'text',
  showIf: { q: 'chubb_remote_funds_instructions', eq: 'yes' },
  label: 'How do those client payment instructions reach you?', placeholder: 'e.g. phone, email, fax, mail' }
export const trv_se_client_callback: Question = { id: 'trv_se_client_callback', section: 'vendors', type: 'yesno',
  label: 'Do you always confirm a client’s payment or transfer instruction by phoning the client on a number you had before the instruction arrived?' }
export const trv_se_client_cb_other_person: Question = { id: 'trv_se_client_cb_other_person', section: 'vendors', type: 'yesno', showIf: ccb,
  label: 'Is that call made by someone other than the person who received the instruction?' }
export const trv_se_client_cb_other_contact: Question = { id: 'trv_se_client_cb_other_contact', section: 'vendors', type: 'yesno', showIf: ccb,
  label: 'Is the instruction confirmed with a different person at the client from the one who sent it?' }
export const trv_se_client_cb_wait: Question = { id: 'trv_se_client_cb_wait', section: 'vendors', type: 'yesno', showIf: ccb,
  label: 'Is the payment held until the client has answered and confirmed it?' }
export const trv_se_client_cb_supervisor: Question = { id: 'trv_se_client_cb_supervisor', section: 'vendors', type: 'yesno', showIf: ccb,
  label: 'Must the supervisor of the person who received the instruction approve it before it is acted on?' }
export const trv_se_authorized_list: Question = { id: 'trv_se_authorized_list', section: 'vendors', type: 'yesno',
  label: 'Is there a set list of employees allowed to start payments that are not a vendor invoice or a client refund?' }
export const trv_se_internal_verify: Question = { id: 'trv_se_internal_verify', section: 'vendors', type: 'yesno',
  label: 'When a payment request comes from inside the business (another employee, location, department or subsidiary), are there steps to confirm it is genuine?' }
export const trv_se_internal_verify_details: Question = { id: 'trv_se_internal_verify_details', section: 'vendors', type: 'textarea',
  showIf: { q: 'trv_se_internal_verify', eq: 'yes' }, label: 'Describe those steps' }
export const trv_se_internal_consistent: Question = { id: 'trv_se_internal_consistent', section: 'vendors', type: 'yesno',
  showIf: { q: 'trv_se_internal_verify', eq: 'yes' }, label: 'Are those steps followed the same way in every location, department and subsidiary?' }
export const trv_se_dual_auth_amount: Question = { id: 'trv_se_dual_auth_amount', section: 'vendors', type: 'currency',
  showIf: { q: 'dual_approval_wire', eq: 'yes' }, label: 'Above what amount does a payment need a second person’s approval?' }
export const trv_se_internal_supervisor: Question = { id: 'trv_se_internal_supervisor', section: 'vendors', type: 'yesno',
  label: 'Must an internal payment request be approved by the supervisor of the person who received it before it is acted on?' }
export const trv_se_tiered_authority: Question = { id: 'trv_se_tiered_authority', section: 'vendors', type: 'yesno',
  label: 'Does who may approve an electronic transfer (wire, ACH) depend on its size, with larger amounts needing more senior or more people?' }
export const trv_se_tiered_details: Question = { id: 'trv_se_tiered_details', section: 'vendors', type: 'textarea',
  showIf: { q: 'trv_se_tiered_authority', eq: 'yes' }, label: 'Which amounts need extra approval, and who approves them?' }
export const trv_se_approvers_reachable: Question = { id: 'trv_se_approvers_reachable', section: 'vendors', type: 'yesno',
  label: 'Must some of the people who approve electronic transfers be reachable at all times (for example by mobile phone)?' }
export const trv_se_transfer_count_limit: Question = { id: 'trv_se_transfer_count_limit', section: 'vendors', type: 'yesno',
  label: 'Is there a cap on how many electronic transfers one employee may approve in a set period?' }
export const trv_se_transfer_count_details: Question = { id: 'trv_se_transfer_count_details', section: 'vendors', type: 'text',
  showIf: { q: 'trv_se_transfer_count_limit', eq: 'yes' }, label: 'How many transfers, over what period?' }
export const trv_se_transfer_dollar_limit: Question = { id: 'trv_se_transfer_dollar_limit', section: 'vendors', type: 'yesno',
  label: 'Is there a cap on the total dollar amount of electronic transfers one employee may approve in a set period?' }
export const trv_se_transfer_dollar_details: Question = { id: 'trv_se_transfer_dollar_details', section: 'vendors', type: 'text',
  showIf: { q: 'trv_se_transfer_dollar_limit', eq: 'yes' }, label: 'What dollar cap, over what period?' }
export const trv_se_fraud_loss_3y: Question = { id: 'trv_se_fraud_loss_3y', section: 'history', type: 'yesno',
  label: 'In the past 3 years, has the business lost money to computer fraud or social engineering fraud?',
  help: 'Computer fraud is money taken by someone getting into your systems. ' + SE_HELP }

// ------------------------------------------------------------------ community associations
export const CA_INFO_TYPES = [
  { v: 'bank', label: 'Bank account details and records' },
  { v: 'customer', label: 'Other customer or member information' },
  { v: 'ip', label: 'Other people’s intellectual property' },
  { v: 'other', label: 'Something else' },
  { v: 'none', label: 'None of these' },
]
export const trv_mailing_street: Question = { id: 'trv_mailing_street', section: 'basics', type: 'text',
  label: 'Mailing address, if different from the street address', help: 'Leave blank if mail goes to the street address.' }
export const trv_mailing_city: Question = { id: 'trv_mailing_city', section: 'basics', type: 'text', label: 'Mailing address: city',
  showIf: { q: 'trv_mailing_street', answered: true } }
export const trv_mailing_state: Question = { id: 'trv_mailing_state', section: 'basics', type: 'state', label: 'Mailing address: state',
  showIf: { q: 'trv_mailing_street', answered: true } }
export const trv_mailing_zip: Question = { id: 'trv_mailing_zip', section: 'basics', type: 'text', label: 'Mailing address: ZIP code',
  showIf: { q: 'trv_mailing_street', answered: true } }
export const trv_ca_units: Question = { id: 'trv_ca_units', section: 'basics', type: 'number',
  label: 'How many units or lots will the association have once the community is fully built?' }
export const trv_ca_password_procedure: Question = { id: 'trv_ca_password_procedure', section: 'access', type: 'yesno',
  label: 'Is there a written procedure for how passwords are created and how often they are changed?' }
export const trv_ca_holds_third_party_info: Question = { id: 'trv_ca_holds_third_party_info', section: 'data', type: 'yesno',
  label: 'Does the association collect or keep private or personal information about others (owners, residents, members, customers)?' }
export const trv_ca_info_types_more: Question = { id: 'trv_ca_info_types_more', section: 'data', type: 'multi', choices: CA_INFO_TYPES,
  showIf: { q: 'trv_ca_holds_third_party_info', eq: 'yes' },
  label: 'Besides card, medical, Social Security and HR data (asked elsewhere), which of these does it hold?',
  help: 'Pick every one that applies, or "None of these".' }
export const trv_ca_info_other: Question = { id: 'trv_ca_info_other', section: 'data', type: 'text',
  showIf: { q: 'trv_ca_info_types_more', has: 'other' }, label: 'What other kind of information?' }
export const trv_ca_property_manager: Question = { id: 'trv_ca_property_manager', section: 'vendors', type: 'yesno',
  label: 'Does the association use an independent, contracted property manager?' }
export const trv_ca_property_manager_name: Question = { id: 'trv_ca_property_manager_name', section: 'vendors', type: 'text',
  showIf: { q: 'trv_ca_property_manager', eq: 'yes' }, label: 'Property manager’s name' }
export const trv_ca_pm_additional_insured: Question = { id: 'trv_ca_pm_additional_insured', section: 'vendors', type: 'yesno',
  showIf: { q: 'trv_ca_property_manager', eq: 'yes' },
  label: 'Has the property manager asked to be added as an additional insured on the association’s cyber policy?',
  help: 'An additional insured is another person or company that the policy also protects.' }

/** Shared by CYB-14104 and CYB-14204: Q6 type boxes, written only when Q6 is yes. */
export const caTypeFill = (f: string, q: string, has?: string): Fill => ({
  kind: 'compute', f, qs: ['trv_ca_holds_third_party_info', q], out: 'state', fn: get => {
    const parent = get('trv_ca_holds_third_party_info')
    const v = get(q)
    if (parent === 'no') return 'Off'
    if (parent !== 'yes' || v == null || v === '' || (Array.isArray(v) && !v.length)) return null
    const on = has ? (Array.isArray(v) ? v.includes(has) : v === has) : v === 'yes'
    return on ? 'Yes' : 'Off'
  },
})

/** CyberRisk limit boxes: exact printed amounts only. */
export const caLimitFill = (f: string, q: string): Fill => state(f, q, [
  [{ range: [50000, 50000] }, '50,000'], [{ range: [100000, 100000] }, '100,000'],
  [{ range: [250000, 250000] }, '250,000'], [{ range: [500000, 500000] }, '500,000'],
])
