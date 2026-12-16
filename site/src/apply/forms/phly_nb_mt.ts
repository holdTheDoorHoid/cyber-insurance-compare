// Philadelphia Insurance (PHLY) - Cyber Security Liability Application - Montana
// Form PI-CYB-014 MT (08/23), edition 12/2023 (footer date; form edition 08/23). Field listing: research/pdf-fields/phly-cyber-new-business-MT.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption. Left off the sheet on purpose: the signatures and dates (Additional
// Information page and signature page) and the whole producer / agent section (name, agency,
// licence number, address).
// pdftotext comparison with the countrywide edition: the same numbered questions, worded about
// "the Applicant" instead of "you". The header also asks for the risk management contact's phone,
// so the sheet has one extra line there.
// Shared questions, the sheet itself and the matching notes are in phly_shared.ts.
import type { FormMap } from '../types'
import { phlyNewBusinessSheet, PHLY_COVERAGE_NOTE, PHLY_NOT_FILLABLE, PHLY_QUESTIONS } from './phly_shared'

export const phly_nb_mt: FormMap = {
  id: "phly_nb_mt",
  carrier: "Philadelphia Insurance (PHLY)",
  title: "Cyber Security Liability Application - Montana",
  formNumber: "PI-CYB-014 MT (08/23)",
  edition: "12/2023 (footer date; form edition 08/23)",
  kind: "new_business",
  sourceUrl: "https://www.phly.com/cms/assets/57BMktxov80wu1g3jOvPkr/New_Business_-_Cyber_-_MT.pdf",
  recognize: {
    sha256: ['f35920eb8a02a9af56134b162cfcee0341b6cbdff13190be79e8abef6a8b1b65'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: PHLY_NOT_FILLABLE,
  totalFields: 0,
  coverageNote: PHLY_COVERAGE_NOTE,
  fills: [],
  sheet: phlyNewBusinessSheet(true),
  extraQuestions: PHLY_QUESTIONS,
}
