// Travelers - CyberRisk Social Engineering Fraud Short Form Supplement
// Form CYB-14301, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14301-supplement.json
//
// Fills 22 of 29 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields); and "8-ApplicantVerify2", the second (continuation) line of the Q8 description, because
// the whole description is written to the first line.
//
// Each Yes/No question is one checkbox field with two widgets whose on-states are "Yes" and "No".
// The questions are shared with the long-form supplement CYB-14302 (travelers_shared.ts).
//
// Judgement calls (reused master questions):
// - 2 (anti-fraud training for staff who authorize and send payments) <- fundstransfer_training. Ours
//   adds "at least yearly"; the form does not say how often.
// - 3 (payments over a certain amount need dual authorization) <- dual_approval_wire ("wire transfers
//   need approval from more than one person"). Close but not identical: the form covers all payments
//   above a threshold, ours wire transfers.
// - 6 (accepts client payment or refund instructions) <- chubb_remote_funds_instructions (accepts
//   client instructions to send money by phone, email, text or similar).
// - 5 is NOT mapped to vendor_bank_change_verify: the form asks about every kind of vendor account
//   change, confirmed by calling a number on file, which is narrower than "a separate, known
//   channel" for bank details. It has its own question (trv_se_vendor_change_callback).
import type { FormMap } from '../types'
import { s, yn } from './helpers'
import {
  chubbQ, header, signoff, trv_se_client_callback, trv_se_client_instruction_channels, trv_se_fraud_loss_3y,
  trv_se_internal_verify, trv_se_internal_verify_details, trv_se_invoice_match, trv_se_vendor_change_callback,
  trv_se_wire_frequency, trv_se_wire_payments,
} from './travelers_shared'

const GI = 'General information'

export const travelers_14301: FormMap = {
  id: 'travelers_14301',
  carrier: 'Travelers',
  title: 'CyberRisk Social Engineering Fraud Short Form Supplement',
  formNumber: 'CYB-14301',
  edition: 'Ed. 01-19',
  kind: 'supplemental_other',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14301.pdf/afb901c863c911eeb9029e98f6b6ed6a',
  recognize: {
    sha256: ['bc0fc702d91baade0b912a9aa2a2e2b50626d647d23b55774ab9b791066e4ad1'],
    fieldSignature: ['1CB-ApplicantPayments', '1-PaymentsMade', '2CB-ApplicantProvide', '3CB-FundsTransfer',
      '6-ApplicantAcceptPayments', '8-ApplicantVerify1', '8-ApplicantVerify2', '9CB-Losses'],
  },
  fillable: true,
  totalFields: 29,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    yn('1CB-ApplicantPayments', 'trv_se_wire_payments'),
    { kind: 'text', f: '1-PaymentsMade', q: 'trv_se_wire_frequency', when: { q: 'trv_se_wire_payments', eq: 'yes' } },
    yn('2CB-ApplicantProvide', 'fundstransfer_training'),
    yn('3CB-FundsTransfer', 'dual_approval_wire'),
    yn('4CB-Procedures', 'trv_se_invoice_match'),
    yn('5CB-ApplicantConfirm', 'trv_se_vendor_change_callback'),
    yn('6CB-ApplicantAcceptPayments', 'chubb_remote_funds_instructions'),
    { kind: 'text', f: '6-ApplicantAcceptPayments', q: 'trv_se_client_instruction_channels', when: { q: 'chubb_remote_funds_instructions', eq: 'yes' } },
    yn('7CB-ApplicantConfirm', 'trv_se_client_callback'),
    yn('8CB-ApplicantVerify', 'trv_se_internal_verify'),
    { kind: 'text', f: '8-ApplicantVerify1', q: 'trv_se_internal_verify_details', when: { q: 'trv_se_internal_verify', eq: 'yes' } },
    yn('9CB-Losses', 'trv_se_fraud_loss_3y'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s('1', 'trv_se_wire_payments'), s('1', 'trv_se_wire_frequency', 'if yes'),
    s('2', 'fundstransfer_training'), s('3', 'dual_approval_wire', 'payments above a set amount'),
    s('4', 'trv_se_invoice_match'), s('5', 'trv_se_vendor_change_callback'),
    s('6', 'chubb_remote_funds_instructions', 'refunds or repayments to clients'), s('6', 'trv_se_client_instruction_channels', 'if yes'),
    s('7', 'trv_se_client_callback'),
    s('8', 'trv_se_internal_verify'), s('8', 'trv_se_internal_verify_details', 'if yes'),
    s('9', 'trv_se_fraud_loss_3y', 'if yes, the form asks you to attach details'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: [
    trv_se_wire_payments, trv_se_wire_frequency, trv_se_invoice_match, trv_se_vendor_change_callback,
    chubbQ('chubb_remote_funds_instructions'), trv_se_client_instruction_channels, trv_se_client_callback,
    trv_se_internal_verify, trv_se_internal_verify_details, trv_se_fraud_loss_3y,
  ],
}
