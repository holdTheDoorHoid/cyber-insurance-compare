// Philadelphia Insurance (PHLY) - Cyber Security Liability Application
// Form PI-CYB-014 (05/17), edition 04/2023 (footer date; form edition 05/17). Field listing: research/pdf-fields/phly-cyber-new-business-countrywide.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption. Left off the sheet on purpose: the signatures and dates (Additional
// Information page and signature page) and the whole producer / agent section (name, agency,
// licence number, address).
// Questions: section I (general information, PII 1-2), II (current carrier and requested limit /
// deductible for parts A-H), III.1-7 (loss experience), IV.1-21 (risk controls), V.1-7 (privacy
// controls), VI.1-3c (media liability controls), plus the Additional Information page.
// Shared questions, the sheet itself and the matching notes are in phly_shared.ts.
import type { FormMap } from '../types'
import { PHLY_NB_SHEET, PHLY_COVERAGE_NOTE, PHLY_NOT_FILLABLE, PHLY_QUESTIONS } from './phly_shared'

export const phly_nb_countrywide: FormMap = {
  id: "phly_nb_countrywide",
  carrier: "Philadelphia Insurance (PHLY)",
  title: "Cyber Security Liability Application",
  formNumber: "PI-CYB-014 (05/17)",
  edition: "04/2023 (footer date; form edition 05/17)",
  kind: "new_business",
  sourceUrl: "https://www.phly.com/cms/assets/4K4QLyNuu9PpZUEduPKjHn/Application_-_Cyber_Security_Liability_-_Countrywide.pdf",
  recognize: {
    sha256: ['56b0f745a718145a684b663527a0452d2e21ac0cc7a24f18639c1faa854bd2ba'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: PHLY_NOT_FILLABLE,
  totalFields: 0,
  coverageNote: PHLY_COVERAGE_NOTE,
  fills: [],
  sheet: PHLY_NB_SHEET,
  extraQuestions: PHLY_QUESTIONS,
}
