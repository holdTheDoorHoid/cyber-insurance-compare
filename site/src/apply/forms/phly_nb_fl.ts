// Philadelphia Insurance (PHLY) - Cyber Security Liability Application - Florida
// Form PI-CYB-014 FL (05/17), edition 04/2023 (footer date; form edition 05/17). Field listing: research/pdf-fields/phly-cyber-new-business-FL.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption. Left off the sheet on purpose: the signatures and dates (Additional
// Information page and signature page) and the whole producer / agent section (name, agency,
// licence number, address).
// pdftotext comparison with the countrywide edition: every numbered question is identical (only
// the title differs), so this map uses the same answer sheet.
// Shared questions, the sheet itself and the matching notes are in phly_shared.ts.
import type { FormMap } from '../types'
import { PHLY_NB_SHEET, PHLY_COVERAGE_NOTE, PHLY_NOT_FILLABLE, PHLY_QUESTIONS } from './phly_shared'

export const phly_nb_fl: FormMap = {
  id: "phly_nb_fl",
  carrier: "Philadelphia Insurance (PHLY)",
  title: "Cyber Security Liability Application - Florida",
  formNumber: "PI-CYB-014 FL (05/17)",
  edition: "04/2023 (footer date; form edition 05/17)",
  kind: "new_business",
  sourceUrl: "https://www.phly.com/cms/assets/4MQQ1iu4U2F5rUHcRTxBkX/Application_-_Cyber_Security_Liability_-_FL.pdf",
  recognize: {
    sha256: ['e84417902247a5b2b752384edf3872c79597c80cb27c7ec949e7de2424e5e8e8'],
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
