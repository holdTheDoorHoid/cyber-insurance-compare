// Philadelphia Insurance (PHLY) - Cyber Security Liability Renewal Application - New York
// Form PI-CYB-021 NY 05/17, edition 04/2023 (footer date; form edition 05/17). Field listing: research/pdf-fields/phly-cyber-renewal-NY.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption. Left off the sheet on purpose: the signatures and dates (Additional
// Information page and signature page) and the whole producer / agent section (name, agency,
// licence number, address).
// pdftotext comparison with the countrywide renewal: every numbered question is identical (only
// the title differs), so this map uses the same answer sheet.
// Shared questions, the sheet itself and the matching notes are in phly_shared.ts.
import type { FormMap } from '../types'
import { PHLY_REN_SHEET, PHLY_COVERAGE_NOTE, PHLY_NOT_FILLABLE, PHLY_QUESTIONS } from './phly_shared'

export const phly_ren_ny: FormMap = {
  id: "phly_ren_ny",
  carrier: "Philadelphia Insurance (PHLY)",
  title: "Cyber Security Liability Renewal Application - New York",
  formNumber: "PI-CYB-021 NY 05/17",
  edition: "04/2023 (footer date; form edition 05/17)",
  kind: "renewal",
  sourceUrl: "https://www.phly.com/cms/assets/6KXd6jAzxZclplECpig8RD/Renewal_-_Cyber_-_NY.pdf",
  recognize: {
    sha256: ['914ead083fc7189964feeefdcb18f5b58c612b1230f78a358d18d06f58f7413b'],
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
