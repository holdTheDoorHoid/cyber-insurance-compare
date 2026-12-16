// CFC - Cyber Private Enterprise (US) Insurance Application Form, with the optional Supplementary
// Application. No printed form number; footer (c) 1999-2018.
// Field listing: research/pdf-fields/cfc-cyber-combined-application-usa.json
//
// Fills 94 of 96 fields. The field names are generic ("Text field 22", "Check Box 17"); each one
// was matched to its printed label by page position (pdftotext -bbox against the widget rects).
// Left blank on purpose: the two signature dates (Text field 53 on page 1, Text field 50 on page 3).
// The two signature boxes are signature fields and are not counted.
//
// Page 1 (main form): no printed question numbers, so the sheet uses the section headings.
// Pages 2-3 (supplementary form, optional, for a discount): also unnumbered.
//
// Judgement calls:
// - "Primary Address (Address, State, ZIP, Country)" is one line: our street, city, state and ZIP,
//   then "USA" (this is the US edition).
// - "Date Established (MM/DD/YYYY)" gets the year only; we ask for the year.
// - Coverage required: the form has a row of limit boxes for each of four covers and no text field
//   for the "Other $" amount. Which of the first three covers to tick comes from arch_coverages
//   (incident response / network security & privacy liability / business interruption); the box
//   in each chosen row comes from limit_requested ($250k, $500k, $1m, $2m, $5m, anything else ->
//   "Other", amount to be written by hand). Cyber crime has its own limit choice (cfc_crime_limit).
// - "Is your IT infrastructure primarily operated and managed in-house or outsourced?" is written
//   from msp_used (yes -> Outsourced, no -> In-house; "don't know" leaves it blank).
// - Supplementary controls checklist: each box is ticked from an existing question where one
//   means the same thing (EDR for "advanced endpoint protection", MFA for remote access for
//   "two-factor authentication", a vulnerability management tool for "vulnerability scans",
//   protective DNS for "DNS filtering", web gateway/filtering for "web content filtering", any
//   SIEM answer other than "no"). Four controls no other form asks about are one new multi
//   (cfc_more_controls).
// - "Previous cyber incidents" ticks come from a new multi (cfc_incident_types); the follow-up
//   "more than $10,000?" reuses atbay_loss_over_10k_3y and the details box reuses
//   cyber_incident_description.
import type { Fill, FormMap, Question } from '../types'
import { check, s, sHas, text, ynPair } from './helpers'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))

export const cfc_crime_limit: Question = {
  id: 'cfc_crime_limit', section: 'coverage', type: 'choice',
  label: 'Cyber crime limit to ask CFC to quote',
  help: 'Cyber crime cover pays for money stolen through hacking or tricked payments (for example a fake invoice or a fake request to change bank details). The limit is the most it pays. "Not wanted" leaves this row blank.',
  choices: c([['100k', '$100,000'], ['250k', '$250,000'], ['1m', '$1,000,000'], ['other', 'Another amount'], ['none', 'Not wanted']]),
}

export const cfc_incident_types: Question = {
  id: 'cfc_incident_types', section: 'history', type: 'multi',
  label: 'In the past 3 years, which of these has the business experienced? (Attacks that your security stopped do not count.)',
  help: 'Cyber crime: money stolen by hacking or a tricked payment. Cyber extortion: a demand for money with a threat, such as leaking data. Denial of service: a flood of traffic that knocks a website or network offline. IP infringement: someone used your trade marks, copyright or other intellectual property online. Malware: harmful software such as a virus. Privacy breach: personal information seen or taken by someone who should not have it. Ransomware: malware that locks files until a ransom is paid.',
  choices: c([['cyber_crime', 'Cyber crime'], ['extortion', 'Cyber extortion'], ['data_loss', 'Data loss'],
    ['dos', 'Denial of service attack'], ['ip_infringement', 'Intellectual property infringement'], ['malware', 'Malware infection'],
    ['privacy_breach', 'Privacy breach'], ['ransomware', 'Ransomware'], ['other', 'Something else'], ['none', 'None of these']]),
}

export const cfc_security_opex: Question = {
  id: 'cfc_security_opex', section: 'people', type: 'currency',
  label: 'About how much did the business spend on running IT security in the last financial year?',
  help: 'Ongoing costs such as salaries, yearly software licences and consultants. An estimate is fine.',
}

export const cfc_security_capex: Question = {
  id: 'cfc_security_capex', section: 'people', type: 'currency',
  label: 'About how much did the business spend on one-off IT security purchases in the last financial year?',
  help: 'For example hardware or software bought outright. An estimate is fine.',
}

export const cfc_security_spend_trend: Question = {
  id: 'cfc_security_spend_trend', section: 'people', type: 'choice',
  label: 'This financial year, do you expect to spend more, the same or less on IT security than last year?',
  choices: c([['more', 'More'], ['same', 'About the same'], ['less', 'Less']]),
}

export const cfc_security_lead_years: Question = {
  id: 'cfc_security_lead_years', section: 'people', type: 'number',
  label: 'How many years has the person responsible for IT security been in that role at the business?',
}

export const cfc_security_standards: Question = {
  id: 'cfc_security_standards', section: 'people', type: 'textarea',
  label: 'Which recognised information-security standards does the business follow, if any?',
  help: 'For example ISO 27001, the NIST Cybersecurity Framework, the CIS Controls or Cyber Essentials. Leave blank if none.',
}

export const cfc_cloud_services: Question = {
  id: 'cfc_cloud_services', section: 'vendors', type: 'multi',
  label: 'Which of these companies store your sensitive data or run services your business depends on?',
  help: 'Pick every one that applies.',
  choices: c([['adobe', 'Adobe'], ['aws', 'Amazon Web Services'], ['dropbox', 'Dropbox'], ['google_cloud', 'Google Cloud'],
    ['ibm', 'IBM'], ['m365', 'Microsoft 365'], ['azure', 'Microsoft Azure'], ['oracle', 'Oracle Cloud'],
    ['rackspace', 'Rackspace'], ['salesforce', 'Salesforce'], ['sap', 'SAP'], ['workday', 'Workday'], ['none', 'None of these']]),
}

export const cfc_more_controls: Question = {
  id: 'cfc_more_controls', section: 'devices', type: 'multi',
  label: 'Do you use any of these security tools or services?',
  help: 'Application allow-listing: only approved programs can run. Custom threat intelligence: a service that watches open sources and the dark web for threats aimed at your business. DDoS protection: filters out floods of traffic meant to knock your website offline. Web application firewall: screens traffic to your own websites and web apps and blocks attacks.',
  choices: c([['allowlisting', 'Application allow-listing'], ['threat_intel', 'Custom threat intelligence'],
    ['ddos', 'DDoS protection'], ['waf', 'Web application firewall'], ['none', 'None of these']]),
}

export const cfc_control_products: Question = {
  id: 'cfc_control_products', section: 'devices', type: 'textarea',
  label: 'For each security tool or service you use, the product or provider name',
  help: 'For example "Endpoint: SentinelOne; firewall: Fortinet; training: KnowBe4".',
}

const LIMIT_OPTS: Array<[number, string]> = [[250000, '250k'], [500000, '500k'], [1000000, '1m'], [2000000, '2m'], [5000000, '5m']]
const num = (v: unknown): number | null => {
  if (typeof v !== 'string') return null
  const t = v.replace(/[$,\s]/g, '')
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null
}

/** One box in a coverage row: ticked when that cover is wanted and the limit matches the box. */
function limitBox(f: string, part: string, box: string): Fill {
  return {
    kind: 'compute', f, qs: ['arch_coverages', 'limit_requested'], out: 'state',
    fn: get => {
      const parts = get('arch_coverages')
      const n = num(get('limit_requested'))
      if (!Array.isArray(parts) || !parts.length || n == null) return null
      if (!parts.includes(part)) return 'Off'
      const hit = LIMIT_OPTS.find(([amt]) => amt === n)?.[1] ?? 'other'
      return hit === box ? 'Yes' : 'Off'
    },
  }
}
const limitRow = (part: string, fields: [string, string, string, string, string, string]): Fill[] =>
  (['250k', '500k', '1m', '2m', '5m', 'other'] as const).map((box, i) => limitBox(fields[i], part, box))

const addressWithCountry: Fill = {
  kind: 'compute', f: 'Text field 24', qs: ['address_street', 'address_city', 'address_state', 'address_zip'], out: 'text',
  fn: get => {
    const p = (id: string) => String(get(id) ?? '').trim()
    const line = [p('address_street'), p('address_city'), [p('address_state'), p('address_zip')].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    return line ? line + ', USA' : null
  },
}

const itManaged: Fill = {
  kind: 'compute', f: 'Text field 44', qs: ['msp_used'], out: 'text',
  fn: get => { const v = get('msp_used'); return v === 'yes' ? 'Outsourced' : v === 'no' ? 'In-house' : null },
}

const anySiem: Fill = check('Check Box 63', 'atbay_siem', { in: ['yes_90_100', 'yes_75_90', 'yes_under_75'] })

export const cfc_combined_usa: FormMap = {
  id: 'cfc_combined_usa',
  carrier: 'CFC',
  title: 'Cyber Private Enterprise (US) Insurance Application Form, with Supplementary Application',
  formNumber: '(not shown)',
  edition: '(c) 1999-2018',
  kind: 'new_business',
  sourceUrl: 'https://www.cfc.com/media/1568/cyber-combined-application-usa.pdf',
  recognize: {
    sha256: ['c4e2295c653a364fbb0490da1ac6b6281f076d710aec354fffa6655b01545b4d'],
    fieldSignature: ['Text field 22', 'Text field 49', 'Text field 34', 'Text field 37', 'Check Box 17', 'Check Box 35',
      'Check Box 47', 'Check Box 67', 'Signature Field 3', 'Signature Field 4'],
  },
  fillable: true,
  totalFields: 96,
  coverageNote: 'The two signature dates are left blank for the signer. If you ask for a limit other than the ones printed, the "Other" box is ticked and you write the amount by hand.',
  fills: [
    // Page 1 - Basic company details
    text('Text field 22', 'applicant_name'),
    text('Text field 23', 'industry'),
    addressWithCountry,
    text('Text field 25', 'business_description'),
    text('Text field 27', 'website_domains'),
    text('Text field 26', 'year_established', 'year'),
    text('Text field 28', 'revenue_last_fy', 'currency'),
    text('Text field 29', 'pct_revenue_foreign', 'percent'),
    // Primary contact details
    text('Text field 31', 'contact_name'),
    text('Text field 30', 'contact_title'),
    text('Text field 32', 'contact_email'),
    text('Text field 33', 'contact_phone'),
    // Coverage required
    ...limitRow('incident_response', ['Check Box 2', 'Check Box 3', 'Check Box 4', 'Check Box 17', 'Check Box 6', 'Check Box 7']),
    ...limitRow('network_privacy', ['Check Box 8', 'Check Box 11', 'Check Box 14', 'Check Box 18', 'Check Box 21', 'Check Box 23']),
    ...limitRow('bi', ['Check Box 9', 'Check Box 12', 'Check Box 15', 'Check Box 19', 'Check Box 22', 'Check Box 24']),
    check('Check Box 10', 'cfc_crime_limit', '100k'),
    check('Check Box 13', 'cfc_crime_limit', '250k'),
    check('Check Box 16', 'cfc_crime_limit', '1m'),
    check('Check Box 20', 'cfc_crime_limit', 'other'),
    // Previous cyber incidents
    check('Check Box 25', 'cfc_incident_types', { has: 'cyber_crime' }),
    check('Check Box 26', 'cfc_incident_types', { has: 'extortion' }),
    check('Check Box 27', 'cfc_incident_types', { has: 'data_loss' }),
    check('Check Box 28', 'cfc_incident_types', { has: 'dos' }),
    check('Check Box 29', 'cfc_incident_types', { has: 'ip_infringement' }),
    check('Check Box 30', 'cfc_incident_types', { has: 'malware' }),
    check('Check Box 31', 'cfc_incident_types', { has: 'privacy_breach' }),
    check('Check Box 32', 'cfc_incident_types', { has: 'ransomware' }),
    check('Check Box 33', 'cfc_incident_types', { has: 'other' }),
    ...ynPair('Check Box 34', 'Check Box 35', 'atbay_loss_over_10k_3y'),
    text('Text field 49', 'cyber_incident_description'),
    // Important notice (signature block: printed name and position only)
    text('Text field 51', 'signer_name'),
    text('Text field 52', 'signer_title'),

    // Page 2 - Supplementary: company information
    text('Text field 41', 'applicant_name'),
    text('Text field 42', 'cfc_security_opex', 'currency$'),
    text('Text field 43', 'cfc_security_capex', 'currency$'),
    text('Text field 45', 'cfc_security_spend_trend', 'label'),
    itManaged,
    text('Text field 46', 'msp_names'),
    text('Text field 47', 'tmhcc_it_staff_count', 'int'),
    text('Text field 48', 'tmhcc_it_security_staff_count', 'int'),
    // Information security governance
    text('Text field 35', 'tmhcc_security_contact_title'),
    text('Text field 36', 'cfc_security_lead_years', 'int'),
    text('Text field 34', 'cfc_security_standards'),
    // Cloud service providers
    check('Check Box 36', 'cfc_cloud_services', { has: 'adobe' }),
    check('Check Box 37', 'cfc_cloud_services', { has: 'aws' }),
    check('Check Box 38', 'cfc_cloud_services', { has: 'dropbox' }),
    check('Check Box 39', 'cfc_cloud_services', { has: 'google_cloud' }),
    check('Check Box 43', 'cfc_cloud_services', { has: 'ibm' }),
    check('Check Box 42', 'cfc_cloud_services', { has: 'm365' }),
    check('Check Box 41', 'cfc_cloud_services', { has: 'azure' }),
    check('Check Box 40', 'cfc_cloud_services', { has: 'oracle' }),
    check('Check Box 44', 'cfc_cloud_services', { has: 'rackspace' }),
    check('Check Box 45', 'cfc_cloud_services', { has: 'salesforce' }),
    check('Check Box 46', 'cfc_cloud_services', { has: 'sap' }),
    check('Check Box 47', 'cfc_cloud_services', { has: 'workday' }),

    // Page 3 - Cyber security controls
    check('Check Box 48', 'edr_used', 'yes'),
    check('Check Box 49', 'cfc_more_controls', { has: 'allowlisting' }),
    check('Check Box 50', 'tmhcc_asset_inventory', 'yes'),
    check('Check Box 51', 'cfc_more_controls', { has: 'threat_intel' }),
    check('Check Box 52', 'encryption_at_rest', 'yes'),
    check('Check Box 53', 'atbay_dlp', 'yes'),
    check('Check Box 54', 'cfc_more_controls', { has: 'ddos' }),
    check('Check Box 55', 'tmhcc_email_auth', { has: 'dmarc' }),
    check('Check Box 56', 'tmhcc_protective_dns', 'yes'),
    check('Check Box 57', 'security_training_annual', 'yes'),
    check('Check Box 58', 'incident_response_plan', 'yes'),
    check('Check Box 59', 'ids_ips', 'yes'),
    check('Check Box 60', 'encryption_mobile', 'yes'),
    check('Check Box 61', 'atbay_pen_tests', 'yes'),
    check('Check Box 62', 'firewall', 'yes'),
    anySiem,
    check('Check Box 64', 'mfa_remote_access', 'yes'),
    check('Check Box 65', 'tmhcc_vuln_tool', 'yes'),
    check('Check Box 66', 'cfc_more_controls', { has: 'waf' }),
    check('Check Box 67', 'atbay_web_gateway', 'yes'),
    text('Text field 37', 'cfc_control_products'),
    text('Text field 39', 'signer_name'),
    text('Text field 40', 'signer_title'),
  ],
  sheet: [
    s('Company details', 'applicant_name'), s('Company details', 'industry', 'primary industry sector'),
    s('Company details', 'address_street', 'primary address, with state, ZIP and country'), s('Company details', 'address_city'),
    s('Company details', 'address_state'), s('Company details', 'address_zip'),
    s('Company details', 'business_description'), s('Company details', 'website_domains'),
    s('Company details', 'year_established', 'the form asks for a full date'),
    s('Company details', 'revenue_last_fy'), s('Company details', 'pct_revenue_foreign', 'international sales'),
    s('Primary contact', 'contact_name'), s('Primary contact', 'contact_title'), s('Primary contact', 'contact_email'), s('Primary contact', 'contact_phone'),
    sHas('Coverage: cyber incident response', 'arch_coverages', 'incident_response', 'leave the row blank if not wanted'),
    sHas('Coverage: cyber & privacy liability', 'arch_coverages', 'network_privacy'),
    sHas('Coverage: system damage & business interruption', 'arch_coverages', 'bi'),
    s('Coverage: limit', 'limit_requested', 'printed boxes are $250k, $500k, $1m, $2m, $5m; any other amount goes next to "Other"'),
    s('Coverage: cyber crime', 'cfc_crime_limit'),
    s('Previous cyber incidents', 'cfc_incident_types'),
    s('Previous cyber incidents', 'atbay_loss_over_10k_3y', 'direct financial impact over $10,000'),
    s('Previous cyber incidents', 'cyber_incident_description', 'financial impact and what was done to stop it happening again'),
    s('Important notice', 'signer_name'), s('Important notice', 'signer_title'),
    s('Supplementary: company information', 'applicant_name', 'or your CFC reference'),
    s('Supplementary: company information', 'cfc_security_opex'),
    s('Supplementary: company information', 'cfc_security_capex'),
    s('Supplementary: company information', 'cfc_security_spend_trend'),
    s('Supplementary: company information', 'msp_used', 'yes = outsourced, no = in-house'),
    s('Supplementary: company information', 'msp_names', 'who it is outsourced to'),
    s('Supplementary: company information', 'tmhcc_it_staff_count', 'full-time IT staff'),
    s('Supplementary: company information', 'tmhcc_it_security_staff_count'),
    s('Supplementary: governance', 'tmhcc_security_contact_title', 'job title of the person responsible for IT security'),
    s('Supplementary: governance', 'cfc_security_lead_years'),
    s('Supplementary: governance', 'cfc_security_standards'),
    s('Supplementary: cloud service providers', 'cfc_cloud_services'),
    s('Supplementary: controls', 'edr_used', 'advanced endpoint protection'),
    sHas('Supplementary: controls', 'cfc_more_controls', 'allowlisting', 'application whitelisting'),
    s('Supplementary: controls', 'tmhcc_asset_inventory', 'asset inventory'),
    sHas('Supplementary: controls', 'cfc_more_controls', 'threat_intel', 'custom threat intelligence'),
    s('Supplementary: controls', 'encryption_at_rest', 'database encryption'),
    s('Supplementary: controls', 'atbay_dlp', 'data loss prevention'),
    sHas('Supplementary: controls', 'cfc_more_controls', 'ddos', 'DDoS mitigation'),
    sHas('Supplementary: controls', 'tmhcc_email_auth', 'dmarc', 'DMARC'),
    s('Supplementary: controls', 'tmhcc_protective_dns', 'DNS filtering'),
    s('Supplementary: controls', 'security_training_annual', 'employee awareness training'),
    s('Supplementary: controls', 'incident_response_plan'),
    s('Supplementary: controls', 'ids_ips', 'intrusion detection'),
    s('Supplementary: controls', 'encryption_mobile', 'mobile device encryption'),
    s('Supplementary: controls', 'atbay_pen_tests', 'penetration tests'),
    s('Supplementary: controls', 'firewall', 'perimeter firewalls'),
    s('Supplementary: controls', 'atbay_siem', 'tick SIEM for any "yes" answer'),
    s('Supplementary: controls', 'mfa_remote_access', 'two-factor authentication'),
    s('Supplementary: controls', 'tmhcc_vuln_tool', 'vulnerability scans'),
    sHas('Supplementary: controls', 'cfc_more_controls', 'waf', 'web application firewall'),
    s('Supplementary: controls', 'atbay_web_gateway', 'web content filtering'),
    s('Supplementary: controls', 'cfc_control_products', 'product or provider for each ticked control'),
  ],
  extraQuestions: [
    cfc_crime_limit, cfc_incident_types, cfc_security_opex, cfc_security_capex, cfc_security_spend_trend,
    cfc_security_lead_years, cfc_security_standards, cfc_cloud_services, cfc_more_controls, cfc_control_products,
  ],
}
