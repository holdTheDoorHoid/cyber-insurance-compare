// Travelers - CyberRisk Social Engineering Fraud Supplement (long form)
// Form CYB-14302, edition 01-19. Field listing: research/pdf-fields/travelers-CYB-14302-supplement.json
//
// Fills 52 of 60 fields. Left blank on purpose: the electronic-signature checkbox, the authorized
// representative's signature and date, and the producer signature, licence number and date (6
// fields); and the second (continuation) lines of the Q8a and Q14a descriptions
// ("8-ProceduresCredit2", "14aCB-Describe2"): each description is written whole to its first line.
//
// Each Yes/No question is one checkbox field with two widgets whose on-states are "Yes" and "No".
// PDF field names do not always follow the printed numbers: the Q21 (losses) box is named
// "6CB-ApplicantAcceptPayments", Q8b is "8bCB-GoodsServices".
//
// Judgement calls (reused master or other-carrier questions):
// - 2 <- fundstransfer_training; 15 <- dual_approval_wire; 12 <- chubb_remote_funds_instructions.
//   See travelers_14301.ts for why these are close but not word-for-word matches.
// - 3 (check a new vendor's bank account by calling the receiving bank before first setting it up)
//   <- chubb_vendor_bank_call, which asks exactly that.
// - The Q15 threshold (trv_se_dual_auth_amount) is only written when dual_approval_wire is yes.
import type { FormMap } from '../types'
import { s, yn } from './helpers'
import {
  chubbQ, header, signoff,
  trv_se_wire_payments, trv_se_wire_frequency, trv_se_vendor_invoice_verify, trv_se_invoice_match,
  trv_se_vendor_change_callback, trv_se_vendor_cb_other_person, trv_se_vendor_cb_wait, trv_se_vendor_cb_other_contact,
  trv_se_vendor_cb_supervisor, trv_se_account_age_check, trv_se_client_verify, trv_se_client_verify_details,
  trv_se_client_verify_every, trv_se_client_prepay, trv_se_client_funds_custody, trv_se_client_funds_details,
  trv_se_client_system_access, trv_se_client_system_details, trv_se_client_instruction_channels, trv_se_client_callback,
  trv_se_client_cb_other_person, trv_se_client_cb_other_contact, trv_se_client_cb_wait, trv_se_client_cb_supervisor,
  trv_se_authorized_list, trv_se_internal_verify, trv_se_internal_verify_details, trv_se_internal_consistent,
  trv_se_dual_auth_amount, trv_se_internal_supervisor, trv_se_tiered_authority, trv_se_tiered_details,
  trv_se_approvers_reachable, trv_se_transfer_count_limit, trv_se_transfer_count_details, trv_se_transfer_dollar_limit,
  trv_se_transfer_dollar_details, trv_se_fraud_loss_3y,
} from './travelers_shared'

const GI = 'General information'
const ifYes = (f: string, q: string, parent: string) => ({ kind: 'text' as const, f, q, when: { q: parent, eq: 'yes' } })

export const travelers_14302: FormMap = {
  id: 'travelers_14302',
  carrier: 'Travelers',
  title: 'CyberRisk Social Engineering Fraud Supplement',
  formNumber: 'CYB-14302',
  edition: 'Ed. 01-19',
  kind: 'supplemental_other',
  sourceUrl: 'https://asset.trvstatic.com/download/assets/cyb-14302.pdf/b3e018fe63c911eebbb306e978c86228',
  recognize: {
    sha256: ['9c5a178731e120e2d993fe6eb80af42a0b48cef7a242c8d9504346c0921b43a6'],
    fieldSignature: ['2CB-EmployeesPayments', '6aCB-CallBack', '7CB-LengthofTime', '8bCB-GoodsServices',
      '13cCB-RefrainPayments', '14aCB-Describe1', '15-Amount', '20-LimitTotalDollar'],
  },
  fillable: true,
  totalFields: 60,
  coverageNote: 'Signature, signature date and the agent’s section are left blank for you and your agent.',
  fills: [
    ...header(),
    // Description of operations
    yn('1CB-ApplicantPayments', 'trv_se_wire_payments'),
    ifYes('1-ApplicantPayments', 'trv_se_wire_frequency', 'trv_se_wire_payments'),
    yn('2CB-EmployeesPayments', 'fundstransfer_training'),
    // Vendor controls
    yn('3CB-ApplicantVerify', 'chubb_vendor_bank_call'),
    yn('4CB-ApplicantProcedures', 'trv_se_vendor_invoice_verify'),
    yn('5CB-ApplicantReceipt', 'trv_se_invoice_match'),
    yn('6CB-ApplicantConfirmChanges', 'trv_se_vendor_change_callback'),
    yn('6aCB-CallBack', 'trv_se_vendor_cb_other_person'),
    yn('6bCB-Refrain', 'trv_se_vendor_cb_wait'),
    yn('6cCB-Confirm', 'trv_se_vendor_cb_other_contact'),
    yn('6dCB-Require', 'trv_se_vendor_cb_supervisor'),
    yn('7CB-LengthofTime', 'trv_se_account_age_check'),
    // Client controls
    yn('8CB-ProceduresCredit', 'trv_se_client_verify'),
    ifYes('8-ProceduresCredit1', 'trv_se_client_verify_details', 'trv_se_client_verify'),
    yn('8bCB-GoodsServices', 'trv_se_client_verify_every'),
    yn('9CB-Prepayments', 'trv_se_client_prepay'),
    yn('10CB-ApplicantCustody', 'trv_se_client_funds_custody'),
    ifYes('10-NatureofAccess', 'trv_se_client_funds_details', 'trv_se_client_funds_custody'),
    yn('11CB-ApplicantAccess', 'trv_se_client_system_access'),
    ifYes('11-ApplicantAccess', 'trv_se_client_system_details', 'trv_se_client_system_access'),
    yn('12CB-ApplicantAcceptPaymentsTransfers', 'chubb_remote_funds_instructions'),
    ifYes('12-MethodsofTransfers', 'trv_se_client_instruction_channels', 'chubb_remote_funds_instructions'),
    yn('13CB-ApplicantConfirmPayments', 'trv_se_client_callback'),
    yn('13aCB-Callback', 'trv_se_client_cb_other_person'),
    yn('13bCB-ConfirmPayments', 'trv_se_client_cb_other_contact'),
    yn('13cCB-RefrainPayments', 'trv_se_client_cb_wait'),
    yn('13dCB-Require', 'trv_se_client_cb_supervisor'),
    // Internal funds-transfer controls
    yn('14CB-FundTransfers', 'trv_se_authorized_list'),
    yn('14aCB-AuthenticityPayment', 'trv_se_internal_verify'),
    ifYes('14aCB-Describe1', 'trv_se_internal_verify_details', 'trv_se_internal_verify'),
    yn('14bCB-ProceduresPerformed', 'trv_se_internal_consistent'),
    yn('15CB-PaymentsFunds', 'dual_approval_wire'),
    { kind: 'text', f: '15-Amount', q: 'trv_se_dual_auth_amount', fmt: 'currency', when: { q: 'dual_approval_wire', eq: 'yes' } },
    yn('16CB-InternalCompany', 'trv_se_internal_supervisor'),
    yn('17CB-Authority', 'trv_se_tiered_authority'),
    ifYes('17CB-AuthorityAmount', 'trv_se_tiered_details', 'trv_se_tiered_authority'),
    yn('18CB-ElectricFunds', 'trv_se_approvers_reachable'),
    yn('19CB-LimitonFunds', 'trv_se_transfer_count_limit'),
    ifYes('19-NumberofTransfers', 'trv_se_transfer_count_details', 'trv_se_transfer_count_limit'),
    yn('20CB-LimitTotalDollar', 'trv_se_transfer_dollar_limit'),
    ifYes('20-LimitTotalDollar', 'trv_se_transfer_dollar_details', 'trv_se_transfer_dollar_limit'),
    // Loss information (Q21; the PDF field name is a leftover)
    yn('6CB-ApplicantAcceptPayments', 'trv_se_fraud_loss_3y'),
    ...signoff(),
  ],
  sheet: [
    s(GI, 'applicant_name'), s(GI, 'address_street'), s(GI, 'address_city'), s(GI, 'address_state'), s(GI, 'address_zip'),
    s('1', 'trv_se_wire_payments'), s('1', 'trv_se_wire_frequency', 'if yes'), s('2', 'fundstransfer_training'),
    s('3', 'chubb_vendor_bank_call'), s('4', 'trv_se_vendor_invoice_verify'), s('5', 'trv_se_invoice_match'),
    s('6', 'trv_se_vendor_change_callback'), s('6a', 'trv_se_vendor_cb_other_person'), s('6b', 'trv_se_vendor_cb_wait'),
    s('6c', 'trv_se_vendor_cb_other_contact'), s('6d', 'trv_se_vendor_cb_supervisor'), s('7', 'trv_se_account_age_check'),
    s('8', 'trv_se_client_verify'), s('8a', 'trv_se_client_verify_details'), s('8b', 'trv_se_client_verify_every'),
    s('9', 'trv_se_client_prepay'), s('10', 'trv_se_client_funds_custody'), s('10', 'trv_se_client_funds_details', 'if yes'),
    s('11', 'trv_se_client_system_access'), s('11', 'trv_se_client_system_details', 'if yes'),
    s('12', 'chubb_remote_funds_instructions', 'refunds or repayments to clients'), s('12', 'trv_se_client_instruction_channels', 'if yes'),
    s('13', 'trv_se_client_callback'), s('13a', 'trv_se_client_cb_other_person'), s('13b', 'trv_se_client_cb_other_contact'),
    s('13c', 'trv_se_client_cb_wait'), s('13d', 'trv_se_client_cb_supervisor'),
    s('14', 'trv_se_authorized_list'), s('14a', 'trv_se_internal_verify'), s('14a', 'trv_se_internal_verify_details', 'if yes'),
    s('14b', 'trv_se_internal_consistent'),
    s('15', 'dual_approval_wire', 'payments above a set amount'), s('15', 'trv_se_dual_auth_amount', 'if yes'),
    s('16', 'trv_se_internal_supervisor'), s('17', 'trv_se_tiered_authority'), s('17', 'trv_se_tiered_details', 'if yes'),
    s('18', 'trv_se_approvers_reachable'),
    s('19', 'trv_se_transfer_count_limit'), s('19', 'trv_se_transfer_count_details', 'if yes'),
    s('20', 'trv_se_transfer_dollar_limit'), s('20', 'trv_se_transfer_dollar_details', 'if yes'),
    s('21', 'trv_se_fraud_loss_3y', 'if yes, the form asks you to attach details'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('Agency', 'broker_agency'), s('Agency', 'broker_contact'), s('Agency', 'broker_email'), s('Agency', 'broker_phone'),
    s('Additional information', 'coverage_notes'),
  ],
  extraQuestions: [
    trv_se_wire_payments, trv_se_wire_frequency, chubbQ('chubb_vendor_bank_call'), trv_se_vendor_invoice_verify,
    trv_se_invoice_match, trv_se_vendor_change_callback, trv_se_vendor_cb_other_person, trv_se_vendor_cb_wait,
    trv_se_vendor_cb_other_contact, trv_se_vendor_cb_supervisor, trv_se_account_age_check, trv_se_client_verify,
    trv_se_client_verify_details, trv_se_client_verify_every, trv_se_client_prepay, trv_se_client_funds_custody,
    trv_se_client_funds_details, trv_se_client_system_access, trv_se_client_system_details,
    chubbQ('chubb_remote_funds_instructions'), trv_se_client_instruction_channels, trv_se_client_callback,
    trv_se_client_cb_other_person, trv_se_client_cb_other_contact, trv_se_client_cb_wait, trv_se_client_cb_supervisor,
    trv_se_authorized_list, trv_se_internal_verify, trv_se_internal_verify_details, trv_se_internal_consistent,
    trv_se_dual_auth_amount, trv_se_internal_supervisor, trv_se_tiered_authority, trv_se_tiered_details,
    trv_se_approvers_reachable, trv_se_transfer_count_limit, trv_se_transfer_count_details, trv_se_transfer_dollar_limit,
    trv_se_transfer_dollar_details, trv_se_fraud_loss_3y,
  ],
}
