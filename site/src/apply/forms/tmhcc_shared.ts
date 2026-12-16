// Questions and fill builders shared by the Tokio Marine HCC NetGuard Plus forms
// (NGP-SNBA 1.2021, NGP-RNA 1.2021, NGP-RNA 10.2020, CBO-NBA 4.2026).
//
// The TechGuard renewal (tmhcc_teorna_2020.ts) already defines many TMHCC questions; those are
// reused here by importing the SAME objects (registry.ts rejects two different objects with one id).
// Labels are our own plain words; help text explains terms only and never suggests an answer (D-6).
import type { AnswerValue, Fill, Question } from '../types'
import { QUESTIONS } from '../questions'
import { TMHCC_EXTRAS } from './tmhcc_teorna_2020'

// ------------------------------------------------------------------ Small helpers
export type Get = (id: string) => AnswerValue | undefined
/** A yes/no decision worked out from several answers; null = leave the field untouched. */
export type Tri = (get: Get) => 'yes' | 'no' | null

export const one = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? '').trim())
export const many = (v: AnswerValue | undefined): string[] => (Array.isArray(v) ? v : v ? [String(v)] : [])

/** Reuse a question object from the TechGuard renewal map. */
export const teo = (id: string): Question => {
  const q = TMHCC_EXTRAS.find(x => x.id === id)
  if (!q) throw new Error(`unknown tmhcc extra ${id}`)
  return q
}

/** Plain yes/no answer ('na' / 'unknown' give null). */
export const ans = (q: string): Tri => get => {
  const v = one(get(q))
  return v === 'yes' || v === 'no' ? v : null
}
/** Only when the gate answer matches. */
export const gate = (gq: string, gv: string, inner: Tri): Tri => get => (one(get(gq)) === gv ? inner(get) : null)
/** Only when another decision is "yes". */
export const gateTri = (g: Tri, inner: Tri): Tri => get => (g(get) === 'yes' ? inner(get) : null)
/** "no" when every listed answer is "no"; otherwise untouched. */
export const noIfAllNo = (qs: string[]): Tri => get => (qs.every(q => one(get(q)) === 'no') ? 'no' : null)
/** "yes" when any listed answer is "yes"; "no" when all are "no". */
export const anyYes = (qs: string[]): Tri => get => {
  const vs = qs.map(q => one(get(q)))
  if (vs.includes('yes')) return 'yes'
  return vs.every(v => v === 'no') ? 'no' : null
}
/** Master "no" settles it; otherwise the follow-up extra decides. */
export const noElseExtra = (master: string, extra: string): Tri => get => {
  const m = one(get(master))
  if (m === 'no') return 'no'
  if (m !== 'yes') return null
  return ans(extra)(get)
}
/** Only one side of the answer is implied by ours. */
export const onlyYes = (t: Tri): Tri => get => (t(get) === 'yes' ? 'yes' : null)
export const onlyNo = (t: Tri): Tri => get => (t(get) === 'no' ? 'no' : null)
export const invert = (t: Tri): Tri => get => { const v = t(get); return v === 'yes' ? 'no' : v === 'no' ? 'yes' : null }

/** Does the business allow remote access to its own network? Worked out from remote_access_methods:
 *  "No remote access" and "Only cloud apps (nothing hosted in the office)" both mean no. */
export const remoteAccess: Tri = get => {
  const a = many(get('remote_access_methods'))
  if (!a.length) return null
  return a.every(x => x === 'none' || x === 'cloud_only') ? 'no' : 'yes'
}

/** Radio (or multi-state checkbox) from a decision. */
export const radio = (f: string, qs: string[], t: Tri, states: { yes?: string; no?: string } = { yes: 'yes', no: 'no' }): Fill => ({
  kind: 'compute', f, qs, out: 'state',
  fn: get => { const v = t(get); return v == null ? null : (states[v] ?? 'Off') },
})

/** Separate Yes and No checkboxes (on-state 'Yes') from a decision. */
export const pair = (fYes: string, fNo: string, qs: string[], t: Tri): Fill[] => [
  { kind: 'compute', f: fYes, qs, out: 'state', fn: get => { const v = t(get); return v == null ? null : v === 'yes' ? 'Yes' : 'Off' } },
  { kind: 'compute', f: fNo, qs, out: 'state', fn: get => { const v = t(get); return v == null ? null : v === 'no' ? 'Yes' : 'Off' } },
]

/** Fiscal-year-end month / two-digit year from tmhcc_current_fy_end, optionally `back` years earlier. */
export const fyPart = (f: string, part: 'month' | 'year', back: number): Fill => ({
  kind: 'compute', f, qs: ['tmhcc_current_fy_end'], out: 'text',
  fn: get => {
    const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(one(get('tmhcc_current_fy_end')))
    if (!m) return null
    return part === 'month' ? m[2] : String(Number(m[1]) - back).slice(-2)
  },
})

/** Legal form radio/checkbox ('individual' / 'corporation' / 'partnership' / 'other') and the
 *  "Other" text. LLC and nonprofit corporation go under "Other" with the form written in. */
export const legalForm = (f: string, fOther: string): Fill[] => [
  { kind: 'state', f, q: 'legal_form', rules: [
    [{ eq: 'sole_prop' }, 'individual'], [{ eq: 'corporation' }, 'corporation'], [{ eq: 'partnership' }, 'partnership'],
    [{ in: ['llc', 'nonprofit_corp', 'other'] }, 'other'],
  ] },
  { kind: 'compute', f: fOther, qs: ['legal_form'], out: 'text',
    fn: get => ({ llc: 'LLC', nonprofit_corp: 'Nonprofit corporation' } as Record<string, string>)[one(get('legal_form'))] ?? null },
]

/** Restore-time radio from rto_hours. "More than 3 days" could be either of the form's last two
 *  boxes, and "Don't know" is no answer, so both leave it untouched. */
export const rtoRadio = (f: string, states: { d0: string; d1_3: string }): Fill => ({
  kind: 'compute', f, qs: ['rto_hours'], out: 'state',
  fn: get => ({ '0-12': states.d0, '12-24': states.d0, '24-72': states.d1_3 } as Record<string, string>)[one(get('rto_hours'))] ?? null,
})

/** Backup-frequency radio ('daily' / 'weekly' / 'monthly'); continuous counts as daily. */
export const backupFreq = (f: string): Fill => ({
  kind: 'state', f, q: 'backup_frequency', rules: [
    [{ in: ['continuous', 'daily'] }, 'daily'], [{ eq: 'weekly' }, 'weekly'], [{ eq: 'monthly' }, 'monthly'],
  ],
})

export const EDR_LABELS: Record<string, string> = Object.fromEntries(
  (QUESTIONS.find(q => q.id === 'edr_vendor')?.choices ?? []).map(c => [c.v, c.label]))

/** EDR product dropdown from edr_vendor (first product the form lists), and the "Other" text with
 *  any products it does not list. `opts` maps our edr_vendor values to the form's option strings. */
export const edrDropdown = (f: string, fOther: string, opts: Record<string, string>): Fill[] => [
  { kind: 'compute', f, qs: ['edr_used', 'edr_vendor'], out: 'select',
    fn: get => {
      if (one(get('edr_used')) !== 'yes') return null
      const picked = many(get('edr_vendor'))
      if (!picked.length) return null
      for (const v of picked) if (opts[v]) return opts[v]
      return 'Other'
    } },
  { kind: 'compute', f: fOther, qs: ['edr_used', 'edr_vendor', 'edr_other'], out: 'text',
    fn: get => {
      if (one(get('edr_used')) !== 'yes') return null
      const picked = many(get('edr_vendor'))
      if (picked.some(v => opts[v])) return null
      const labels = picked.filter(x => x !== 'other').map(x => EDR_LABELS[x] ?? x)
      const other = one(get('edr_other'))
      if (picked.includes('other') && other) labels.push(other)
      return labels.length ? labels.join(', ') : null
    } },
]

/** Dropdown chosen from a free-text product name: the form's option whose name matches
 *  (ignoring case and punctuation), else "Other" with the name written in the "Other" field. */
const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '')
export const textToDropdown = (f: string, fOther: string, q: string, options: string[], gateT?: Tri, gateQs: string[] = []): Fill[] => {
  const find = (name: string): string | undefined => {
    const n = norm(name)
    if (!n) return undefined
    return options.find(o => o !== 'Other' && norm(o) !== '' && (norm(o) === n || (n.length >= 4 && norm(o).startsWith(n)) || n.startsWith(norm(o))))
  }
  const ok = (get: Get) => !gateT || gateT(get) === 'yes'
  return [
    { kind: 'compute', f, qs: [q, ...gateQs], out: 'select',
      fn: get => { if (!ok(get)) return null; const v = one(get(q)); return v ? (find(v) ?? 'Other') : null } },
    { kind: 'compute', f: fOther, qs: [q, ...gateQs], out: 'text',
      fn: get => { if (!ok(get)) return null; const v = one(get(q)); return v && !find(v) ? v : null } },
  ]
}

/** EDR with central monitoring of every endpoint. */
export const edrAll: Tri = get => {
  const u = one(get('edr_used'))
  if (u === 'no') return 'no'
  if (u !== 'yes') return null
  return ans('edr_all_endpoints')(get)
}

/** Our EDR product values -> this form's EDR dropdown options (the 1.2021 list). */
export const EDR_OPTS_2021: Record<string, string> = {
  microsoft_defender: 'Windows Defender Endpoint', crowdstrike: 'CrowdStrike Falcon Insight', sentinelone: 'SentinelOne',
  sophos: 'Sophos Intecept X', carbon_black: 'Carbon Black Cloud', bitdefender: 'BitDefender', symantec: 'Symantec EDR',
  trellix: 'McAfee MVision EDR', cisco: 'Cisco AMP', fortinet: 'Fortinet FortiEDR',
  malwarebytes: 'Malwarebytes Endpoint Protection and Response',
}

/** MFA provider dropdown for forms whose list is Auth0 / Duo / LastPass / Okta / OneLogin / Other. */
export const mfaProvider2021 = (f: string, fOther: string): Fill[] => [
  { kind: 'select', f, q: 'tmhcc_mfa_provider', map: {
    auth0: 'AuthO', duo: 'Duo', lastpass: 'LastPass', okta: 'Okta', onelogin: 'OneLogin',
    google_authenticator: 'Other', microsoft_authenticator: 'Other', other: 'Other' } },
  { kind: 'compute', f: fOther, qs: ['tmhcc_mfa_provider', 'tmhcc_mfa_provider_other'], out: 'text',
    fn: get => {
      const v = one(get('tmhcc_mfa_provider'))
      if (v === 'google_authenticator') return 'Google Authenticator'
      if (v === 'microsoft_authenticator') return 'Microsoft Authenticator'
      if (v === 'other') return one(get('tmhcc_mfa_provider_other')) || null
      return null
    } },
]

/** The eight 7g(c) / 8c backup boxes ('are_backups_encrypted1'..'8'). */
export const backupBoxes = (): Fill[] => [
  { kind: 'check', f: 'are_backups_encrypted1', q: 'backup_encrypted', when: { eq: 'yes' }, on: 'local' },
  { kind: 'check', f: 'are_backups_encrypted2', q: 'backup_separated', when: { eq: 'yes' }, on: 'network' },
  { kind: 'check', f: 'are_backups_encrypted3', q: 'corvus_backup_controls', when: { has: 'unique_credentials' }, on: 'tape' },
  { kind: 'check', f: 'are_backups_encrypted4', q: 'corvus_backup_controls', when: { in: ['mfa_console', 'mfa_files'] }, on: 'off site storage' },
  { kind: 'check', f: 'are_backups_encrypted5', q: 'bzl863_backup_sync', when: { eq: 'yes' }, on: 'cloud' },
  { kind: 'check', f: 'are_backups_encrypted6', q: 'tmhcc_backup_sync_mfa', when: { eq: 'yes' }, on: 'other' },
  { kind: 'check', f: 'are_backups_encrypted7', q: 'tmhcc_backup_restore_tested_6m', when: { eq: 'yes' }, on: 'cloud' },
  { kind: 'check', f: 'are_backups_encrypted8', q: 'tmhcc_backup_malware_check', when: { eq: 'yes' }, on: 'other' },
]

export const wires = (f: string, q: string, map: Record<string, string>): Fill =>
  radio(f, ['tmhcc_wire_transfers', q], gate('tmhcc_wire_transfers', 'yes', get => {
    const v = one(get(q))
    if (!v) return null
    return map[v] === 'yes' ? 'yes' : map[v] === 'no' ? 'no' : null
  }))

// ------------------------------------------------------------------ Questions reused from TechGuard
export const T = {
  name_change_or_merger_12m: teo('tmhcc_name_change_or_merger_12m'),
  acquired_entities_12m: teo('tmhcc_acquired_entities_12m'),
  current_fy_end: teo('tmhcc_current_fy_end'),
  security_controls_changed_12m: teo('tmhcc_security_controls_changed_12m'),
  holds_private_info: teo('tmhcc_holds_private_info'),
  records_paper: teo('tmhcc_records_paper'),
  records_electronic: teo('tmhcc_records_electronic'),
  cloud_storage: teo('tmhcc_cloud_storage'),
  cloud_provider: teo('tmhcc_cloud_provider'),
  server_segregation: teo('tmhcc_server_segregation'),
  role_based_access: teo('tmhcc_role_based_access'),
  email_filter_addon: teo('tmhcc_email_filter_addon'),
  email_filter_vendor: teo('tmhcc_email_filter_vendor'),
  backup_type: teo('tmhcc_backup_type'),
  backup_type_other: teo('tmhcc_backup_type_other'),
  backup_provider: teo('tmhcc_backup_provider'),
  phishing_simulation: teo('tmhcc_phishing_simulation'),
  wire_transfers: teo('tmhcc_wire_transfers'),
  wire_request_form: teo('tmhcc_wire_request_form'),
  wire_written_authorization: teo('tmhcc_wire_written_authorization'),
  privacy_regulator_12m: teo('tmhcc_privacy_regulator_12m'),
  network_outage_12m: teo('tmhcc_network_outage_12m'),
  fraud_loss_12m: teo('tmhcc_fraud_loss_12m'),
  provider_outage_12m: teo('tmhcc_provider_outage_12m'),
  provider_outage_bi: teo('tmhcc_provider_outage_bi'),
  notified_all_12m: teo('tmhcc_notified_all_12m'),
}

// ------------------------------------------------------------------ New shared NetGuard questions
const yesno = { type: 'yesno' as const }
const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))

export const tmhcc_security_contact_title: Question = {
  id: 'tmhcc_security_contact_title', section: 'basics', type: 'text',
  label: 'IT security contact’s job title',
}
export const tmhcc_it_security_designations: Question = {
  id: 'tmhcc_it_security_designations', section: 'basics', type: 'text',
  label: 'Security certifications that person holds, if any',
  help: 'Professional security qualifications, for example CISSP, CISM or CompTIA Security+. Leave blank if none.',
}
export const tmhcc_netsec_managed: Question = {
  id: 'tmhcc_netsec_managed', section: 'vendors', type: 'choice',
  label: 'Is the business’s network security mainly handled by an outside company or by your own staff?',
  choices: c([['outsourced', 'An outside company'], ['inhouse', 'Our own staff']]),
}
export const tmhcc_it_staff_count: Question = {
  id: 'tmhcc_it_staff_count', section: 'basics', type: 'number',
  label: 'How many people are on the IT team?',
  help: 'Count the people who look after computers and systems, whether employees or an outside provider’s staff assigned to you.',
}
export const tmhcc_it_security_staff_count: Question = {
  id: 'tmhcc_it_security_staff_count', section: 'basics', type: 'number',
  label: 'How many of them work only on IT security?',
}
export const tmhcc_mfa_cloud_services: Question = {
  id: 'tmhcc_mfa_cloud_services', section: 'access', ...yesno,
  label: 'Is MFA required on every cloud platform account the business uses (for example Amazon Web Services, Microsoft Azure or Google Cloud)?',
  help: 'MFA (multi-factor authentication) means signing in needs a second proof besides the password, such as a code from an app.',
  showIf: { q: 'tmhcc_cloud_storage', eq: 'yes' },
}
export const tmhcc_email_web_or_personal_device: Question = {
  id: 'tmhcc_email_web_or_personal_device', section: 'access', ...yesno,
  label: 'Can staff open company email in a web browser, or on a personal (not company-owned) device?',
  help: 'For example Outlook on the web, Gmail in a browser, or the email app on someone’s own phone.',
}
export const tmhcc_mfa_provider: Question = {
  id: 'tmhcc_mfa_provider', section: 'access', type: 'choice',
  label: 'Which MFA product do you use to protect remote access?',
  choices: c([['auth0', 'Auth0'], ['duo', 'Duo'], ['google_authenticator', 'Google Authenticator'], ['lastpass', 'LastPass'],
    ['microsoft_authenticator', 'Microsoft Authenticator'], ['okta', 'Okta'], ['onelogin', 'OneLogin'], ['other', 'Other']]),
}
export const tmhcc_mfa_provider_other: Question = {
  id: 'tmhcc_mfa_provider_other', section: 'access', type: 'text', label: 'Name of that MFA product',
  showIf: { q: 'tmhcc_mfa_provider', eq: 'other' },
}
export const tmhcc_ngav_all_endpoints: Question = {
  id: 'tmhcc_ngav_all_endpoints', section: 'devices', ...yesno,
  label: 'Is next-generation antivirus (NGAV) installed on every computer and server?',
  help: 'NGAV is antivirus that looks at behaviour, not just known virus signatures, to stop new kinds of malware on each device. Many EDR products include it.',
}
export const NGAV_OPTIONS = ['BitDefender', 'Carbon Black', 'Check Point Software Technologies', 'Cisco', 'CrowdStrike Falcon Prevent',
  'Cylance', 'ESET', 'Fortinet', 'F-Secure', 'Kaspersky', 'Malwarebytes', 'McAfee', 'Microsoft', 'Palo Alto Networks',
  'Panda Security', 'SentinelOne', 'Sophos', 'Symantec', 'TrendMicro']
export const tmhcc_ngav_vendor: Question = {
  id: 'tmhcc_ngav_vendor', section: 'devices', type: 'text',
  label: 'Which next-generation antivirus product?',
  placeholder: 'e.g. SentinelOne, Microsoft Defender, CrowdStrike Falcon Prevent',
  showIf: { q: 'tmhcc_ngav_all_endpoints', eq: 'yes' },
}
export const tmhcc_backup_sync_mfa: Question = {
  id: 'tmhcc_backup_sync_mfa', section: 'backups', ...yesno,
  label: 'Is that file-syncing service protected by MFA?',
  showIf: { q: 'bzl863_backup_sync', eq: 'yes' },
}
export const tmhcc_backup_restore_tested_6m: Question = {
  id: 'tmhcc_backup_restore_tested_6m', section: 'backups', ...yesno,
  label: 'In the past 6 months, have you successfully restored key server settings and data from backup as a test?',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const tmhcc_backup_malware_check: Question = {
  id: 'tmhcc_backup_malware_check', section: 'backups', ...yesno,
  label: 'Can backups be scanned for malware before they are restored?',
  showIf: { q: 'backups_exist', eq: 'yes' },
}
export const tmhcc_security_comments: Question = {
  id: 'tmhcc_security_comments', section: 'devices', type: 'textarea',
  label: 'Anything to add about your security answers, or other security measures you use',
  help: 'Some forms leave space to explain a "No" answer or to list protections they do not ask about.',
}
export const tmhcc_email_auth: Question = {
  id: 'tmhcc_email_auth', section: 'devices', type: 'multi',
  label: 'Which email sender-checking standards are set up for your email domain?',
  help: 'SPF, DKIM and DMARC are DNS settings that let receiving mail servers check that email claiming to come from your domain really does. Your email provider or IT provider can tell you which are on.',
  choices: c([['spf', 'SPF'], ['dkim', 'DKIM'], ['dmarc', 'DMARC'], ['none', 'None of these']]),
}
export const tmhcc_pam_vendor: Question = {
  id: 'tmhcc_pam_vendor', section: 'access', type: 'text', label: 'Name of the privileged access management (PAM) tool',
  showIf: { q: 'atbay_pam', in: ['credentials', 'credentials_and_monitoring'] },
}
export const tmhcc_admin_monitoring: Question = {
  id: 'tmhcc_admin_monitoring', section: 'access', ...yesno,
  label: 'Is all administrator access actively watched for unusual behaviour?',
  help: 'For example alerts when an admin account signs in at an odd hour or from an unusual place.',
}
export const tmhcc_admin_monitoring_tool: Question = {
  id: 'tmhcc_admin_monitoring_tool', section: 'access', type: 'text', label: 'Name of the monitoring tool',
  showIf: { q: 'tmhcc_admin_monitoring', eq: 'yes' },
}
export const tmhcc_asset_inventory: Question = {
  id: 'tmhcc_asset_inventory', section: 'devices', ...yesno,
  label: 'Do you keep a record of all the software and hardware in use across the business?',
}
export const tmhcc_asset_inventory_tool: Question = {
  id: 'tmhcc_asset_inventory_tool', section: 'devices', type: 'text', label: 'Tool used for that record, if any',
  showIf: { q: 'tmhcc_asset_inventory', eq: 'yes' },
}
export const tmhcc_protective_dns: Question = {
  id: 'tmhcc_protective_dns', section: 'devices', ...yesno,
  label: 'Do you use a protective DNS service that blocks known malicious websites?',
  help: 'Protective DNS (DNS filtering) refuses to look up the addresses of known bad sites. Examples are Zscaler, Quad9, Cisco Umbrella (OpenDNS) and the US government’s free PDNS service.',
}
export const tmhcc_dns_provider: Question = {
  id: 'tmhcc_dns_provider', section: 'devices', type: 'text', label: 'Protective DNS provider',
  showIf: { q: 'tmhcc_protective_dns', eq: 'yes' },
}
export const tmhcc_app_isolation: Question = {
  id: 'tmhcc_app_isolation', section: 'devices', ...yesno,
  label: 'Is application isolation and containment software used on every computer?',
  help: 'Isolation runs risky programs such as web browsers in a sealed-off space, so anything harmful they pick up cannot reach the rest of the computer.',
}
export const tmhcc_app_isolation_vendor: Question = {
  id: 'tmhcc_app_isolation_vendor', section: 'devices', type: 'text', label: 'Isolation product name',
  showIf: { q: 'tmhcc_app_isolation', eq: 'yes' },
}
export const tmhcc_powershell_practices: Question = {
  id: 'tmhcc_powershell_practices', section: 'devices', ...yesno,
  label: 'Do you follow Microsoft’s recommended security settings for PowerShell?',
  help: 'PowerShell is Microsoft’s command-line tool for automating tasks on Windows computers. Microsoft publishes guidance on locking it down, such as logging its use and limiting who can run scripts.',
}
export const tmhcc_soc: Question = {
  id: 'tmhcc_soc', section: 'devices', ...yesno,
  label: 'Do you use a security operations centre (SOC), your own or an outside one?',
  help: 'A SOC is a team whose job is to watch for and respond to security alerts.',
}
export const tmhcc_soc_247: Question = {
  id: 'tmhcc_soc_247', section: 'devices', ...yesno,
  label: 'Does that SOC watch around the clock, every day?',
  showIf: { q: 'tmhcc_soc', eq: 'yes' },
}
export const tmhcc_vuln_tool: Question = {
  id: 'tmhcc_vuln_tool', section: 'devices', ...yesno,
  label: 'Do you use a vulnerability management tool?',
  help: 'A tool that regularly scans your systems for known security weaknesses, for example Qualys, Rapid7 InsightVM or Tenable Nessus.',
}
export const tmhcc_vuln_tool_vendor: Question = {
  id: 'tmhcc_vuln_tool_vendor', section: 'devices', type: 'choice', label: 'Which vulnerability management tool?',
  showIf: { q: 'tmhcc_vuln_tool', eq: 'yes' },
  choices: c([['rapid7', 'Rapid7 InsightVM'], ['tenable', 'Tenable Nessus'], ['qualys', 'Qualys'], ['other', 'Other']]),
}
export const tmhcc_vuln_tool_other: Question = {
  id: 'tmhcc_vuln_tool_other', section: 'devices', type: 'text', label: 'Name of that tool',
  showIf: { q: 'tmhcc_vuln_tool_vendor', eq: 'other' },
}
export const tmhcc_ip_allowlist_remote: Question = {
  id: 'tmhcc_ip_allowlist_remote', section: 'access', ...yesno,
  label: 'Is remote access to your network only allowed from approved internet (IP) addresses?',
  help: 'IP allow-listing (whitelisting) means connections are refused unless they come from addresses you have listed in advance.',
}

// 3-year loss history (new-business forms; the renewals ask about 12 months).
export const tmhcc_privacy_regulator_3y: Question = {
  id: 'tmhcc_privacy_regulator_3y', section: 'history', ...yesno,
  label: 'In the past 3 years, has a government body taken action against or investigated the business over a possible privacy-law violation?',
}
export const tmhcc_network_outage_3y: Question = {
  id: 'tmhcc_network_outage_3y', section: 'history', ...yesno,
  label: 'In the past 3 years, has the business’s network had any unplanned outage or interruption, for any reason?',
  help: 'Any length and any cause counts here, not only attacks.',
}
export const tmhcc_fraud_loss_3y: Question = {
  id: 'tmhcc_fraud_loss_3y', section: 'history', ...yesno,
  label: 'In the past 3 years, has the business lost money to wire transfer fraud, phone (telecommunications) fraud or phishing fraud?',
}
export const tmhcc_provider_outage_3y: Question = {
  id: 'tmhcc_provider_outage_3y', section: 'history', ...yesno,
  label: 'In the past 3 years, has a service provider with access to your network or systems had an unplanned outage lasting more than 4 hours?',
}
export const tmhcc_provider_outage_3y_bi: Question = {
  id: 'tmhcc_provider_outage_3y_bi', section: 'history', ...yesno,
  label: 'Did that outage interrupt your business?',
  showIf: { q: 'tmhcc_provider_outage_3y', eq: 'yes' },
}
