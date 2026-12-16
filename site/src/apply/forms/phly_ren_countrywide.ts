// Philadelphia Insurance (PHLY) - Cyber Security Liability Renewal Application
// Form PI-CYB-021 05/17, edition 04/2023 (footer date; form edition 05/17). Field listing: research/pdf-fields/phly-cyber-renewal-countrywide.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption. Left off the sheet on purpose: the signatures and dates (Additional
// Information page and signature page) and the whole producer / agent section (name, agency,
// licence number, address).
// Differences from new business: section II has no current-carrier table and is left blank if no
// changes are wanted; section III asks about events since the last application; there is no III.7.
// Shared questions, the sheet itself and the matching notes are in phly_shared.ts.
import type { FormMap } from '../types'
import { PHLY_REN_SHEET, PHLY_COVERAGE_NOTE, PHLY_NOT_FILLABLE, PHLY_QUESTIONS } from './phly_shared'

export const phly_ren_countrywide: FormMap = {
  id: "phly_ren_countrywide",
  carrier: "Philadelphia Insurance (PHLY)",
  title: "Cyber Security Liability Renewal Application",
  formNumber: "PI-CYB-021 05/17",
  edition: "04/2023 (footer date; form edition 05/17)",
  kind: "renewal",
  sourceUrl: "https://www.phly.com/cms/assets/5tR9am7ELghvHSuO0KX8go/Renewal_-_Cyber_-_Countrywide.pdf",
  recognize: {
    sha256: ['c9f6d0ef5afaa16d324df081f6ab9f51c7cd1fffd374425572de70b6e200649f'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: PHLY_NOT_FILLABLE,
  totalFields: 0,
  coverageNote: PHLY_COVERAGE_NOTE,
  fills: [],
  sheet: PHLY_REN_SHEET,
  extraQuestions: PHLY_QUESTIONS,
}
