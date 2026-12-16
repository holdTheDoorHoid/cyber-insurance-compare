// Builds the site-facing data files from the hand-curated provider file plus the
// research folder. Run with `npm run data` from site/.
//
//   data-src/providers.json        (hand-curated, the thing people edit)
//   ../research/forms.json         (which public application forms exist)
//   ../research/question_bank.json (which forms ask which questions)
//   ../research/*                  (every source URL must appear somewhere here)
//
// Writes public/data/carriers.json and public/data/checklist.json.
// The output format is documented in src/compare/SCHEMA.md.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const site = resolve(here, '..')
const research = resolve(site, '..', 'research')
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))

const curated = readJson(join(site, 'data-src', 'providers.json'))
const forms = readJson(join(research, 'forms.json')).forms
const bank = readJson(join(research, 'question_bank.json'))
const researchText = readdirSync(research).map((f) => readFileSync(join(research, f), 'utf8')).join('\n')

const errors = []
const fail = (msg) => errors.push(msg)

// ---------------------------------------------------------------- labels
const COVERAGES = [
  ['breach_response', 'Breach response', 'Forensics, legal advice, notifying customers, call centre and credit monitoring after a breach.'],
  ['business_interruption', 'Business interruption', 'Lost income while your own systems are down after a cyber event.'],
  ['ransomware', 'Ransomware / extortion', 'Costs of responding to an extortion demand, which may include the payment.'],
  ['ftf_social_engineering', 'Funds transfer fraud / social engineering', 'Money lost when someone tricks your business into sending payments to a criminal.'],
  ['regulatory', 'Regulatory fines', 'Regulator investigations and fines or penalties, where the law allows them to be insured.'],
  ['pci', 'PCI fines', 'Fines and assessments from card brands after a payment-card breach.'],
  ['media', 'Media liability', 'Claims over content you publish, such as defamation or copyright infringement.'],
  ['contingent_bi', 'Contingent business interruption', 'Lost income when a vendor or cloud provider you depend on has an outage.'],
  ['bricking', 'Bricking', 'Replacing computer hardware made unusable by an attack.'],
]

// Questions on the "Before you apply" checklist. Each groups question-bank fields.
const CHECKLIST = [
  ['mfa_email', 'Multi-factor authentication (MFA) for email', 'A second login step, such as an app prompt or code, for email accounts.', ['mfa_email', 'mfa_email_and_sensitive_remote']],
  ['mfa_remote', 'MFA for remote access', 'MFA on VPN, remote desktop and other ways into your network from outside.', ['mfa_remote_access', 'mfa_email_and_sensitive_remote']],
  ['mfa_admin', 'MFA for administrator accounts', 'MFA on accounts that can change systems, servers, backups or network gear.', ['mfa_privileged', 'mfa_directory_admin', 'mfa_endpoint_admin', 'mfa_network_infra_admin', 'mfa_backup_admin']],
  ['edr', 'Endpoint detection and response (EDR)', 'Security software on computers and servers that detects and stops attacks, and which product you use.', ['edr_product', 'edr_coverage', 'edr_monitoring']],
  ['backups', 'Backups', 'Whether you back up data, how often, and whether you have tested restoring.', ['backups_exist', 'backup_frequency', 'backup_tested_annually', 'backup_controls', 'backup_media_type', 'backup_automated', 'backup_scope', 'backup_test_frequency', 'backup_solution_types', 'backup_storage_method', 'backup_vendor', 'backup_cloud_sync', 'backup_encrypted', 'backup_offsite_secured']],
  ['backups_offline', 'Offline, immutable or separated backups', 'Backup copies that ransomware cannot reach or change: offline, immutable or on a separate network.', ['backups_offline_weekly', 'backup_offline', 'backup_immutable', 'backup_segmented']],
  ['patching', 'Patching and out-of-date software', 'How quickly you install security updates, and whether you still run unsupported software.', ['patch_process', 'patch_critical_timeframe', 'patch_automated', 'patch_frequency', 'eol_software']],
  ['email_filtering', 'Email filtering and email security', 'Filtering of malicious email and attachments, and email authentication settings.', ['email_filtering', 'email_security_controls', 'email_security_gateway', 'email_filtering_advanced', 'email_authentication_protocols', 'email_malicious_handling', 'email_security_features', 'email_security_vendor']],
  ['training', 'Security awareness training', 'Training staff to spot phishing and fraud, and how often.', ['security_training_annual', 'phishing_training_frequency', 'fundstransfer_training']],
  ['ir_plan', 'Incident response plan', 'A written plan for what to do during a cyber incident, or a business continuity / disaster recovery plan.', ['incident_response_plan', 'bcp_drp_plan', 'plans_tested']],
  ['payments', 'Payment and wire-transfer checks', 'Verifying requests to send money or change bank details by a second channel, such as a phone call.', ['fundstransfer_oob_verify', 'vendor_bank_change_verify', 'dual_approval_wire', 'wire_transfer_controls']],
  ['records', 'How many personal records you hold', 'Roughly how many records of personal information (customers, employees, patients) you store, and what kinds.', ['pii_record_count', 'pii_record_types']],
  ['incidents', 'Past incidents and claims', 'Cyber incidents, claims or known problems in the past few years.', ['cyber_incident_3y', 'known_circumstances', 'claims_3y', 'cyber_incident_count_3y', 'cyber_incident_over_25k', 'cyber_incident_total_loss']],
]

const FORM_SOURCE_NAMES = {
  'Coalition': 'Coalition',
  'Chubb (ACE American)': 'Chubb',
  'Travelers': 'Travelers',
  'Corvus (Travelers)': 'Corvus (Travelers)',
  'Beazley': 'Beazley',
  'At-Bay': 'At-Bay',
  'The Hartford': 'The Hartford',
  'Tokio Marine HCC': 'Tokio Marine HCC',
  'RT Specialty (multi-carrier Connector portal)': 'RT Specialty (wholesale broker, multi-insurer form)',
  'Arch': 'Arch',
  'CNA': 'CNA',
  'AIG': 'AIG',
  'AXIS': 'AXIS',
  'CFC': 'CFC',
  'Calsurance (program agency; carrier per form text)': 'Calsurance (program agency form)',
  'Markel': 'Markel',
  'Philadelphia Insurance (PHLY)': 'Philadelphia Insurance (PHLY)',
}

// ---------------------------------------------------------------- checklist
const fieldIndex = new Map(bank.fields.map((f) => [f.field, f]))
const allFormCarriers = [...new Set(bank.fields.flatMap((f) => f.carriers))].sort()
for (const c of allFormCarriers) if (!FORM_SOURCE_NAMES[c]) fail(`no display name for form source "${c}"`)

function carriersAsking(fields) {
  const set = new Set()
  for (const name of fields) {
    const f = fieldIndex.get(name)
    if (!f) { fail(`checklist field "${name}" is not in question_bank.json`); continue }
    f.carriers.forEach((c) => set.add(c))
  }
  return [...set].sort()
}
function formsAsking(fields, carrierFilter) {
  const ids = new Set()
  for (const name of fields) {
    const f = fieldIndex.get(name)
    if (!f) continue
    for (const [carrier, entries] of Object.entries(f.asked_by)) {
      if (carrierFilter && !carrierFilter.includes(carrier)) continue
      entries.forEach((e) => ids.add(e.form_id))
    }
  }
  return [...ids]
}

const checklist = {
  schema_version: 1,
  as_of: bank.generated,
  sources_reviewed: allFormCarriers.length,
  forms_reviewed: forms.length,
  sources: allFormCarriers.map((c) => FORM_SOURCE_NAMES[c]),
  note: 'Counts how many of the organisations whose public application forms we reviewed ask about each topic on at least one of their forms. Corvus is counted separately from Travelers, as it publishes its own forms. Several forms are older editions (2016 to 2020) and some were only partly transcribed, so current forms may ask more.',
  items: CHECKLIST.map(([key, label, description, fields]) => {
    const carriers = carriersAsking(fields)
    return { key, label, description, count: carriers.length, asked_by: carriers.map((c) => FORM_SOURCE_NAMES[c]), fields }
  }),
  forms: forms.map((f) => ({ id: f.id, source: FORM_SOURCE_NAMES[f.carrier] ?? f.carrier, title: f.title, form_number: f.form_number, edition: f.edition, url: f.url })),
}

// ---------------------------------------------------------------- providers
const CONF = ['high', 'medium', 'low']
const TYPES = ['carrier', 'mga', 'broker']
const HOW = ['online', 'agent_broker', 'both', 'partner']
const COV_VALUES = ['yes', 'optional', 'no']
const covKeys = COVERAGES.map((c) => c[0])

function normaliseFact(p, key, fact, sourceIds) {
  if (fact == null) return null
  const where = `${p.id}.${key}`
  const src = fact.src ?? sourceIds
  if (!Array.isArray(src) || src.length === 0) fail(`${where}: no sources`)
  for (const s of src) if (!sourceIds.includes(s)) fail(`${where}: unknown source id "${s}"`)
  const confidence = fact.confidence ?? p.record_confidence
  if (!CONF.includes(confidence)) fail(`${where}: bad confidence ${confidence}`)
  return { value: fact.value ?? null, detail: fact.detail ?? null, src, as_of: fact.as_of ?? p.as_of, confidence }
}

const providers = curated.providers.map((p) => {
  const sourceIds = Object.keys(p.sources)
  const sources = Object.entries(p.sources).map(([id, s]) => {
    if (!researchText.includes(s.url)) fail(`${p.id}: source URL not found in research/: ${s.url}`)
    return { id, url: s.url, label: s.label, kind: 'web' }
  })

  const facts = {}
  for (const [key, fact] of Object.entries(p.facts)) {
    if (key === 'coverages') continue
    facts[key] = normaliseFact(p, key, fact, sourceIds)
  }
  const coverages = {}
  for (const k of covKeys) coverages[k] = normaliseFact(p, `coverages.${k}`, p.facts.coverages?.[k], sourceIds)
  for (const k of Object.keys(p.facts.coverages ?? {})) if (!covKeys.includes(k)) fail(`${p.id}: unknown coverage ${k}`)
  facts.coverages = coverages

  // Enum checks
  if (facts.types) for (const t of facts.types.value) if (!TYPES.includes(t)) fail(`${p.id}: bad type ${t}`)
  if (facts.how_to_buy && facts.how_to_buy.value !== null && !HOW.includes(facts.how_to_buy.value)) fail(`${p.id}: bad how_to_buy`)
  for (const [k, c] of Object.entries(coverages)) if (c && !COV_VALUES.includes(c.value)) fail(`${p.id}: bad coverage value ${k}`)

  // Public application forms, from research/forms.json
  const myForms = forms.filter((f) => (p.forms_carrier ?? []).includes(f.carrier))
  const formOut = myForms.map((f) => {
    const id = `form-${f.id}`
    sources.push({ id, url: f.url, label: `${f.title}, ${f.form_number}, edition ${f.edition}`, kind: 'form' })
    return {
      form_id: f.id, title: f.title, form_number: f.form_number, edition: f.edition, kind: f.kind,
      url: f.url, source_id: id, apply_href: `apply.html#${f.id}`,
    }
  })
  let application_topics = null
  if (myForms.length) {
    const topics = CHECKLIST
      .filter(([, , , fields]) => formsAsking(fields, p.forms_carrier).length > 0)
      .map(([, label]) => label)
    const formIds = new Set(myForms.map((f) => f.id))
    application_topics = {
      value: topics,
      detail: 'Topics from the "Before you apply" list that appear on this provider\'s public application forms we reviewed. Older form editions may differ from the current application.',
      src: [...formIds].map((id) => `form-${id}`),
      as_of: bank.generated,
      confidence: 'medium',
    }
  }
  facts.application_topics = application_topics

  return {
    id: p.id,
    name: p.name,
    full_name: p.full_name,
    record_confidence: p.record_confidence,
    as_of: p.as_of,
    note: p.note ?? null,
    referral_url: p.referral_url ?? null,
    referral_disclosure: p.referral_disclosure ?? null,
    sources,
    forms: formOut,
    facts,
  }
}).sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

const ids = new Set()
for (const p of providers) { if (ids.has(p.id)) fail(`duplicate id ${p.id}`); ids.add(p.id) }

for (const r of curated.market_reports) for (const s of r.sources) if (!researchText.includes(s.url)) fail(`market report ${r.id}: source URL not in research/: ${s.url}`)

const out = {
  schema_version: 1,
  last_reviewed: curated.last_reviewed,
  labels: {
    types: { carrier: 'Insurance company (carrier)', mga: 'MGA / program manager', broker: 'Agency or broker (incl. online)' },
    how_to_buy: { online: 'Online, directly', agent_broker: 'Through an agent or broker', both: 'Online or through an agent', partner: 'Through partner insurers or platforms' },
    coverage_values: { yes: 'Listed', optional: 'Optional (endorsement)', no: 'Excluded' },
    confidence: { high: 'High', medium: 'Medium', low: 'Low (unverified)' },
  },
  coverages: COVERAGES.map(([key, label, description]) => ({ key, label, description })),
  dropped: [
    { name: 'Boost Insurance', reason: 'No cyber-specific information or sources found.' },
    { name: 'State Farm / Allstate', reason: 'No small-business cyber product verified; no sources.' },
  ],
  providers,
  market_reports: curated.market_reports,
}

if (errors.length) {
  console.error(`build-data: ${errors.length} problem(s):\n - ` + errors.join('\n - '))
  process.exit(1)
}
mkdirSync(join(site, 'public', 'data'), { recursive: true })
writeFileSync(join(site, 'public', 'data', 'carriers.json'), JSON.stringify(out, null, 1) + '\n')
writeFileSync(join(site, 'public', 'data', 'checklist.json'), JSON.stringify(checklist, null, 1) + '\n')
console.log(`build-data: ${providers.length} providers, ${checklist.items.length} checklist items, ${forms.length} forms`)
