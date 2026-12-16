// The Hartford - CyberChoice Premier Application (Lower Revenue)
// Form CB 00 H027 01 0618, edition 06/2018. Field listing: research/pdf-fields/hartford-CB-00-H027-01-0618-cyberchoice-premier-lower-revenue.json
//
// Fills 0 of 0 fields: the PDF has no fillable fields, so this map is an answer sheet only, keyed
// to the printed question numbers (1a-1d, 2, 3a-3d, 4a-4l) plus the signature and agent blocks.
// Not on the sheet: the insurer name line at the top, the signature, date, agent licence number
// and agent signature.
//
// Reuse notes:
// - 3b asks for the most recent fiscal year AND the year before, split into US and foreign revenue.
//   The most recent year uses our masters (total assets, total revenue, % foreign); the prior year
//   and the fiscal year-end dates are extras.
// - 3d covers the past 24 months AND the next 12 months, wider than master mna_12m: extra.
// - 4b / 4c depend on whether cyber insurance is held now: extras shown only for the matching case.
// - 4d uses the "crypto" option of restricted_industry_activities. Note the form widens "Applicant"
//   in 4d-4l to include third parties the business relies on or shares information with.
// - 4g asks how often ALL security updates are installed (not just critical ones): extra.
// - 4j-4l are only for applicants asking for media coverage: gated by hfd_wants_media.
// - 4l (responding to libel / infringement allegations) is wider than master
//   media_takedown_procedure, so it is an extra.
import type { FormMap, Question } from '../types'
import { s, sHas } from './helpers'

const media = { q: 'hfd_wants_media', eq: 'yes' } as const

const hfd_fye_recent: Question = {
  id: 'hfd_fye_recent', section: 'basics', type: 'text', placeholder: '12/2025',
  label: 'Month and year your most recent fiscal year ended',
}
const hfd_prior_fy_total_assets: Question = {
  id: 'hfd_prior_fy_total_assets', section: 'basics', type: 'currency',
  label: 'Total assets at the end of the fiscal year before that',
}
const hfd_prior_fy_us_revenue: Question = {
  id: 'hfd_prior_fy_us_revenue', section: 'basics', type: 'currency',
  label: 'US revenue for the fiscal year before the most recent one',
}
const hfd_prior_fy_foreign_revenue: Question = {
  id: 'hfd_prior_fy_foreign_revenue', section: 'basics', type: 'currency',
  label: 'Revenue from outside the US for the fiscal year before the most recent one',
}
const hfd_aum: Question = {
  id: 'hfd_aum', section: 'basics', type: 'currency',
  label: 'Assets under management (financial institutions only)',
  showIf: { q: 'entity_type', has: 'financial_institution' },
}
const hfd_mna_24m_next_12m: Question = {
  id: 'hfd_mna_24m_next_12m', section: 'basics', type: 'yesno',
  label: 'In the past 24 months, or expected in the next 12, any merger, acquisition, sale of assets or similar deal?',
}
const hfd_mna_details: Question = {
  id: 'hfd_mna_details', section: 'basics', type: 'textarea',
  label: 'Describe the deal(s)', showIf: { q: 'hfd_mna_24m_next_12m', eq: 'yes' },
}
const hfd_reportable_current: Question = {
  id: 'hfd_reportable_current', section: 'history', type: 'yesno',
  label: 'Under your current cyber insurance, have you reported, or could you have reported, any facts, circumstances, claims or losses?',
  showIf: { q: 'cyber_current_coverage', eq: 'yes' },
}
const hfd_reportable_if_insured: Question = {
  id: 'hfd_reportable_if_insured', section: 'history', type: 'yesno',
  label: 'Has anything happened (facts, circumstances, claims or losses) that you would have reported if you had had cyber insurance?',
  showIf: { q: 'cyber_current_coverage', eq: 'no' },
}
const hfd_claim_matters_details: Question = {
  id: 'hfd_claim_matters_details', section: 'history', type: 'textarea',
  label: 'If you answered yes about known matters or reportable events (Hartford questions 4a-4c), give the details',
}
const hfd_patch_frequency: Question = {
  id: 'hfd_patch_frequency', section: 'devices', type: 'choice',
  label: 'How often are security updates (patches) installed?',
  choices: [
    { v: 'immediately', label: 'As soon as they are available' }, { v: 'weekly', label: 'Weekly' },
    { v: 'monthly', label: 'Monthly' }, { v: 'yearly', label: 'Yearly' }, { v: 'never', label: 'Not at all' },
  ],
}
const hfd_wants_media: Question = {
  id: 'hfd_wants_media', section: 'coverage', type: 'yesno',
  label: 'Are you asking The Hartford for media liability coverage (claims over what you publish)?',
  help: 'Media coverage deals with claims such as copyright or trademark infringement or defamation in content you publish. A broker can explain whether it is part of the quote.',
}
const hfd_trademarks_3y: Question = {
  id: 'hfd_trademarks_3y', section: 'people', type: 'yesno',
  label: 'Has the business acquired any trademarks in the last three years?', showIf: media,
}
const hfd_trademarks_screened: Question = {
  id: 'hfd_trademarks_screened', section: 'people', type: 'yesno',
  label: 'Were they checked for possible infringement first?', showIf: { q: 'hfd_trademarks_3y', eq: 'yes' },
}
const hfd_media_allegation_policy: Question = {
  id: 'hfd_media_allegation_policy', section: 'people', type: 'yesno',
  label: 'Is there a formal policy for responding when someone says your content is libelous, infringing or violates their rights?',
  showIf: media,
}

export const hartford_cc_premier_ll: FormMap = {
  id: 'hartford_cc_premier_ll',
  carrier: "The Hartford",
  title: "CyberChoice Premier Application (Lower Revenue)",
  formNumber: "CB 00 H027 01 0618",
  edition: "06/2018",
  kind: 'new_business',
  sourceUrl: "https://hig-res.cloudinary.com/image/upload/cyber_choice_application_short.pdf",
  recognize: {
    sha256: ['20198ac252b915adab0d69592a1e41bc13e91df886ba812ca1805401f7e2f493'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: "This PDF has no fillable fields (it is meant to be printed and filled by hand). Use the answer sheet below.",
  totalFields: 0,
  coverageNote: 'Nothing is filled in the PDF itself; copy your answers from the sheet. Signature, date and the agent’s licence and signature are left for you and your agent.',
  fills: [],
  sheet: [
    s('1a', 'applicant_name', 'include subsidiaries to be covered'),
    s('1b', 'address_street'), s('1b', 'address_city'), s('1b', 'address_state'), s('1b', 'address_zip'),
    s('1c', 'industry'), s('1c', 'naics'),
    s('1d', 'website_domains'),
    s('2', 'limit_requested', 'Limits Requested'),
    s('2', 'cyber_current_coverage', 'Currently Purchased'),
    s('2', 'cyber_first_purchased'), s('2', 'current_limit', '$0 if none'), s('2', 'current_retention'),
    s('2', 'current_carrier'), s('2', 'current_premium'),
    s('3a', 'has_subsidiaries'), s('3a', 'subsidiaries_list', 'name, business, date created or acquired, % owned, state/country of incorporation'),
    s('3b', 'hfd_fye_recent', 'most recent fiscal year end (month/year)'),
    s('3b', 'total_assets', 'most recent year'),
    s('3b', 'revenue_last_fy', 'most recent year: split into US and foreign'),
    s('3b', 'pct_revenue_foreign', 'use to split the most recent year'),
    s('3b', 'hfd_prior_fy_total_assets', 'year prior'),
    s('3b', 'hfd_prior_fy_us_revenue', 'year prior'), s('3b', 'hfd_prior_fy_foreign_revenue', 'year prior'),
    s('3b', 'hfd_aum', 'financial institutions only'),
    s('3c', 'employee_count'),
    s('3d', 'hfd_mna_24m_next_12m'), s('3d', 'hfd_mna_details'),
    s('4a', 'known_circumstances'),
    s('4b', 'cyber_current_coverage', '"Not Purchased" if no'), s('4b', 'hfd_reportable_current'),
    s('4c', 'cyber_current_coverage', '"N/A" if you have cyber insurance now'), s('4c', 'hfd_reportable_if_insured'),
    s('4a-c', 'hfd_claim_matters_details'),
    sHas('4d', 'restricted_industry_activities', 'crypto', 'also counts vendors you rely on'),
    s('4e', 'pii_record_count', 'pick the band: under 50,000 / 51,000-100,000 / 100,001-1M / 1M-5M / over 5M'),
    s('4f', 'backups_exist'), s('4f', 'backup_frequency'), s('4f', 'backup_separated', 'recent copies offline and isolated'),
    s('4g', 'hfd_patch_frequency'),
    s('4h', 'firewall'), s('4h', 'antivirus', 'yes needs firewalls, antivirus and passwords/authentication'),
    s('4i', 'encryption_endpoints', 'all data leaving your control, strongly encrypted'), s('4i', 'encryption_mobile'),
    s('4j-l', 'hfd_wants_media', 'answer 4j-4l only if yes'),
    s('4j', 'media_legal_review', 'written editorial policy and review; N/A without media coverage'),
    s('4k', 'hfd_trademarks_3y'), s('4k', 'hfd_trademarks_screened'),
    s('4l', 'hfd_media_allegation_policy'),
    s('Signature', 'signer_name', 'print name'), s('Signature', 'signer_title'),
    s('Agent', 'broker_contact', 'name of agent and print name'), s('Agent', 'broker_agency'),
  ],
  extraQuestions: [
    hfd_fye_recent, hfd_prior_fy_total_assets, hfd_prior_fy_us_revenue, hfd_prior_fy_foreign_revenue, hfd_aum,
    hfd_mna_24m_next_12m, hfd_mna_details, hfd_reportable_current, hfd_reportable_if_insured, hfd_claim_matters_details,
    hfd_patch_frequency, hfd_wants_media, hfd_trademarks_3y, hfd_trademarks_screened, hfd_media_allegation_policy,
  ],
}
