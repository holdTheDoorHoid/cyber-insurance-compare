// Questions and small fill helpers shared by the two Markel Cyber 360 forms:
// the application MACY 5001 03 20 (markel_cyber360.ts, answer sheet only) and the supplemental
// application MAFA 0009 05 22 (markel_cyber360_supp.ts, fillable).
//
// Only questions BOTH forms ask live here; form-only Markel questions sit in the form file.
// Labels are our own plain words; help text explains terms only and never suggests an answer (D-6).
import type { Question } from '../types'
import { many, type Tri } from './tmhcc_shared'

const yn = { type: 'yesno' as const }

/** Yes when a multi answer includes `v`, no when it is answered without it, null when unanswered. */
export const hasTri = (q: string, ...vs: string[]): Tri => get => {
  const a = many(get(q))
  if (!a.length) return null
  return a.some(x => vs.includes(x)) ? 'yes' : 'no'
}

export const markel_geolocation_data: Question = {
  id: 'markel_geolocation_data', section: 'data', ...yn,
  label: 'Does the business collect location data about people (for example GPS or phone location)?',
  help: 'Geolocation data shows where a person or their device is, or has been.',
}
export const markel_other_private_data: Question = {
  id: 'markel_other_private_data', section: 'data', ...yn,
  label: 'Besides card, bank, health, biometric, location and ID-number data, does the business handle any other private information about people?',
}
export const markel_other_private_data_desc: Question = {
  id: 'markel_other_private_data_desc', section: 'data', type: 'text',
  label: 'What other private information?', showIf: { q: 'markel_other_private_data', eq: 'yes' },
}
export const markel_data_law_compliance: Question = {
  id: 'markel_data_law_compliance', section: 'data', ...yn,
  label: 'Does the business follow all the privacy and data-protection laws that apply to how it sends, stores and disposes of data (international, federal and state)?',
}
export const markel_data_law_compliance_detail: Question = {
  id: 'markel_data_law_compliance_detail', section: 'data', type: 'textarea',
  label: 'Explain where the business does not yet follow those laws', showIf: { q: 'markel_data_law_compliance', eq: 'no' },
}
export const markel_ciso: Question = {
  id: 'markel_ciso', section: 'people', ...yn,
  label: 'Does the business have its own senior manager dedicated to computer and data security, such as a chief information security officer (CISO)?',
  help: 'A CISO is the senior person in charge of protecting the business’s computer systems and data. "Its own" means an employee of the business rather than an outside provider.',
}

/** Every shared question, for the forms' extraQuestions lists. */
export const MARKEL_SHARED: Question[] = [
  markel_geolocation_data, markel_other_private_data, markel_other_private_data_desc,
  markel_data_law_compliance, markel_data_law_compliance_detail, markel_ciso,
]
