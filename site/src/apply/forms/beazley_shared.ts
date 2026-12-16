// Questions shared by the two Beazley forms (F00659 Breach Response short form and F00863 Cyber
// Application below $250M). Both forms import the SAME objects so registry.ts merges each extra once.
// Labels are our own plain words; help text explains terms only and never suggests an answer (D-6).
import type { Question } from '../types'

// ------------------------------------------------------------------ Mergers
/** Both Beazley forms ask about mergers that are agreed or planned, not only completed ones
 *  (the master `mna_12m` covers completed ones in the past 12 months). */
export const bzl_mna_planned: Question = {
  id: 'bzl_mna_planned', section: 'basics', type: 'yesno',
  label: 'Has the business agreed to, or is it considering, a merger, acquisition or consolidation that has not been completed yet (now or in the next 12 months)?',
}

export const bzl_mna_detail: Question = {
  id: 'bzl_mna_detail', section: 'basics', type: 'textarea',
  label: 'If there is a completed, agreed or planned merger or acquisition: describe it',
}

// ------------------------------------------------------------------ Media
export const bzl_media_attorney_review: Question = {
  id: 'bzl_media_attorney_review', section: 'people', type: 'yesno_na',
  label: 'Is that review of published material done by a lawyer, or supervised by one?',
  help: '"Not applicable" if there is no formal review of published material.',
}

// ------------------------------------------------------------------ Prior claims (5 years)
export const bzl_known_circumstances_detail: Question = {
  id: 'bzl_known_circumstances_detail', section: 'history', type: 'textarea',
  label: 'Describe the fact or situation that could lead to a claim',
  showIf: { q: 'known_circumstances', eq: 'yes' },
}

export const bzl_claims_5y: Question = {
  id: 'bzl_claims_5y', section: 'history', type: 'yesno',
  label: 'In the past 5 years, has the business received any claim or complaint about privacy, a data or network security breach, or unauthorized disclosure of information?',
  help: 'This covers 5 years, not the 3 years asked elsewhere.',
}

export const bzl_gov_action_5y: Question = {
  id: 'bzl_gov_action_5y', section: 'history', type: 'yesno',
  label: 'In the past 5 years, has the business been the subject of a government action, investigation or subpoena about an alleged breach of a privacy law or regulation?',
}

export const bzl_breach_notified_5y: Question = {
  id: 'bzl_breach_notified_5y', section: 'history', type: 'yesno',
  label: 'In the past 5 years, has the business notified customers or anyone else of a data breach?',
}

export const bzl_extortion_5y: Question = {
  id: 'bzl_extortion_5y', section: 'history', type: 'yesno',
  label: 'In the past 5 years, has the business received an actual or attempted extortion demand (including ransomware) about its computer systems?',
}

export const bzl_prior_claims_detail: Question = {
  id: 'bzl_prior_claims_detail', section: 'history', type: 'textarea',
  label: 'If you answered yes to any of the 5-year questions: give details of each claim, notification, investigation or demand',
}

export const BEAZLEY_SHARED: Question[] = [
  bzl_mna_planned, bzl_mna_detail, bzl_media_attorney_review, bzl_known_circumstances_detail,
  bzl_claims_5y, bzl_gov_action_5y, bzl_breach_notified_5y, bzl_extortion_5y, bzl_prior_claims_detail,
]
