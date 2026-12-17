// All forms and the merged question set.
import type { FormMap, Question } from './types'
import { QUESTIONS, SECTIONS } from './questions'
import { formQuestionIds } from './plan'
import { travelers_14103 } from './forms/travelers_14103'
import { travelers_14306 } from './forms/travelers_14306'
import { travelers_14102 } from './forms/travelers_14102'
import { travelers_14203 } from './forms/travelers_14203'
import { beazley_f00863 } from './forms/beazley_f00863'
import { beazley_f00659 } from './forms/beazley_f00659'
import { atbay_app_0626 } from './forms/atbay_app_0626'
import { atbay_rsa_0626 } from './forms/atbay_rsa_0626'
import { coalition_us_new_2022 } from './forms/coalition_us_new_2022'
import { corvus_smart_v32 } from './forms/corvus_smart_v32'
import { corvus_rsa_0722 } from './forms/corvus_rsa_0722'
import { rt_connector_v112 } from './forms/rt_connector_v112'
import { hartford_cc_premier_ll } from './forms/hartford_cc_premier_ll'
import { hartford_cc_ransomware } from './forms/hartford_cc_ransomware'
import { tmhcc_teorna_2020 } from './forms/tmhcc_teorna_2020'
import { tmhcc_ngp_snba_2021 } from './forms/tmhcc_ngp_snba_2021'
import { tmhcc_ngp_rna_2021 } from './forms/tmhcc_ngp_rna_2021'
import { tmhcc_ngp_rna_2020 } from './forms/tmhcc_ngp_rna_2020'
import { tmhcc_cbonba_2026 } from './forms/tmhcc_cbonba_2026'
import { beazley_renewal_f00472 } from './forms/beazley_renewal_f00472'
import { axis_sb_1012985 } from './forms/axis_sb_1012985'
import { arch_netsafe2_2016 } from './forms/arch_netsafe2_2016'
import { chubb_pf48163 } from './forms/chubb_pf48163'
import { cna_databreach_smallbiz } from './forms/cna_databreach_smallbiz'
import { travelers_14202 } from './forms/travelers_14202'
import { travelers_14301 } from './forms/travelers_14301'
import { travelers_14302 } from './forms/travelers_14302'
import { travelers_14303 } from './forms/travelers_14303'
import { travelers_14304 } from './forms/travelers_14304'
import { travelers_14104 } from './forms/travelers_14104'
import { travelers_14204 } from './forms/travelers_14204'
import { travelers_14305 } from './forms/travelers_14305'
import { cfc_combined_usa } from './forms/cfc_combined_usa'
import { beazley_f00765_ransomware } from './forms/beazley_f00765_ransomware'
import { axis_rsw_1012729 } from './forms/axis_rsw_1012729'
import { phly_nb_countrywide } from './forms/phly_nb_countrywide'
import { phly_nb_fl } from './forms/phly_nb_fl'
import { phly_nb_mt } from './forms/phly_nb_mt'
import { phly_ren_countrywide } from './forms/phly_ren_countrywide'
import { phly_ren_ny } from './forms/phly_ren_ny'
import { markel_cyber360 } from './forms/markel_cyber360'
import { markel_cyber360_supp } from './forms/markel_cyber360_supp'
import { beazley_bbr_full_f00657 } from './forms/beazley_bbr_full_f00657'
import { chubb_digitech_pf48204 } from './forms/chubb_digitech_pf48204'
import { beazley_above250m } from './forms/beazley_above250m'
import { cfc_one_page_v10 } from './forms/cfc_one_page_v10'
import { cfc_large_v21 } from './forms/cfc_large_v21'
import { calsurance_cyber_nb } from './forms/calsurance_cyber_nb'

/** In the order the page lists them. */
export const FORMS: FormMap[] = [
  travelers_14103, travelers_14306, beazley_f00863, atbay_app_0626, atbay_rsa_0626, coalition_us_new_2022,
  corvus_smart_v32, corvus_rsa_0722, rt_connector_v112, hartford_cc_premier_ll, hartford_cc_ransomware,
  travelers_14102, travelers_14203, beazley_f00659, tmhcc_teorna_2020, arch_netsafe2_2016, chubb_pf48163,
  cna_databreach_smallbiz,
  tmhcc_ngp_snba_2021, tmhcc_ngp_rna_2021, tmhcc_ngp_rna_2020, tmhcc_cbonba_2026, beazley_renewal_f00472,
  axis_sb_1012985,
  travelers_14202, travelers_14301, travelers_14302, travelers_14303, travelers_14304, travelers_14104, travelers_14204,
  travelers_14305,
  cfc_combined_usa, beazley_f00765_ransomware, axis_rsw_1012729,
  phly_nb_countrywide, phly_nb_fl, phly_nb_mt, phly_ren_countrywide, phly_ren_ny,
  markel_cyber360, markel_cyber360_supp,
  beazley_bbr_full_f00657, chubb_digitech_pf48204, beazley_above250m,
  cfc_one_page_v10, cfc_large_v21, calsurance_cyber_nb,
]

export const formById = (id: string): FormMap | undefined => FORMS.find(f => f.id === id)

function mergeQuestions(): Question[] {
  const all = [...QUESTIONS]
  const seen = new Map(all.map(q => [q.id, q]))
  for (const form of FORMS) {
    for (const q of form.extraQuestions ?? []) {
      const prev = seen.get(q.id)
      if (prev) {
        // The same extra may be shared by sibling forms (one object imported by both). A different
        // object with the same id is a mistake.
        if (prev !== q) throw new Error(`question id "${q.id}" defined twice (${form.id})`)
        continue
      }
      seen.set(q.id, q)
      all.push(q)
    }
  }
  // Keep section order stable: master questions first within each section, then extras.
  const order = new Map(SECTIONS.map((s, i) => [s.id, i]))
  return all
    .map((q, i) => ({ q, i }))
    .sort((a, b) => (order.get(a.q.section)! - order.get(b.q.section)!) || a.i - b.i)
    .map(x => x.q)
}

export const ALL_QUESTIONS: Question[] = mergeQuestions()
const byId = new Map(ALL_QUESTIONS.map(q => [q.id, q]))
export const questionById = (id: string): Question | undefined => byId.get(id)

const asking = new Map<string, string[]>()
for (const form of FORMS) for (const id of formQuestionIds(form)) {
  if (!asking.has(id)) asking.set(id, [])
  asking.get(id)!.push(form.id)
}
/** Form ids that ask (fill or list on the answer sheet) a question. */
export const formsAsking = (qid: string): string[] => asking.get(qid) ?? []

/** Core questions: asked by 3 or more forms. Always shown. */
export const CORE_IDS: ReadonlySet<string> = new Set(ALL_QUESTIONS.filter(q => formsAsking(q.id).length >= 3).map(q => q.id))
