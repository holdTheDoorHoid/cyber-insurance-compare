// CFC - Cyber Private Enterprise (US) Insurance Application Form, one-page version (v10).
// No printed form number; footer (c) 1999-2024.
// Field listing: research/pdf-fields/cfc-cyber-one-page-application-us-v10.json
//
// Fills 31 of 32 fields. Left blank on purpose: the signature date ("Date"). The signature box is a
// signature field and is not counted.
//
// The form has no printed question numbers, so the answer sheet uses its section headings.
// Field names were checked against the printed labels by page position (pdftotext -bbox against
// the widget rects). Two field names do not describe their box:
// - "MFA_enabled_for_remote_access_to_all_company_accounts" is the printed email-MFA question.
// - "MFA_required_to_access_all_cloud_resources_holding_sensitive_or_confidential_info" is the
//   printed BACKUPS question (offline, or cloud with MFA), not a cloud-MFA question.
// Every Yes/No pair is one checkbox field whose left widget is "Yes" and right widget "No", which
// matches the printed labels.
//
// Judgement calls:
// - "Primary address (address, county, postcode, country)": our street, city, state and ZIP, then
//   "USA". We do not ask for the county.
// - "Date established (MM/DD/YYYY)" gets the year only; we ask for the year.
// - "Last 12 months gross revenue" <- revenue_last_fy (most recent complete fiscal year).
// - "Revenue from US sales (%)" is worked out as 100 minus pct_revenue_foreign.
// - "Last 12 months gross profit" is a new question; Coalition's coal_gross_profit is a forecast for
//   the next 12 months, so it is not reused.
// - The primary contact is, per the form, the person responsible for IT security, so it is filled
//   from the security_contact_* answers (title from tmhcc_security_contact_title).
// - The backups question accepts either a fully disconnected copy or a cloud copy protected by MFA,
//   which is broader than backup_separated, so it has its own question.
// - "Theft of funds" is ticked from the cyber_crime option of cfc_incident_types (money stolen by
//   hacking or a tricked payment).
import type { FormMap, Question } from '../types'
import { MFA_HELP } from '../questions'
import { check, s, sHas, text, yn } from './helpers'

export const cfc_gross_profit_12m: Question = {
  id: 'cfc_gross_profit_12m', section: 'basics', type: 'currency',
  label: 'Gross profit for the last 12 months',
  help: 'Gross profit is revenue minus the direct cost of the goods or services sold, before overheads such as rent and salaries.',
}

export const cfc_backup_offline_or_mfa: Question = {
  id: 'cfc_backup_offline_or_mfa', section: 'backups', type: 'yesno',
  label: 'Do you keep backups that are either completely disconnected from your live systems, or held in the cloud behind MFA?',
  help: 'Disconnected means the copy cannot be reached from your network at all, such as an unplugged drive or tape. ' + MFA_HELP,
}

export const cfc_incident_other: Question = {
  id: 'cfc_incident_other', section: 'history', type: 'text',
  label: 'What was the other kind of incident?',
  showIf: { q: 'cfc_incident_types', has: 'other' },
}

export const cfc_one_page_v10: FormMap = {
  id: 'cfc_one_page_v10',
  carrier: 'CFC',
  title: 'Cyber Private Enterprise (US) Insurance Application Form (one page)',
  formNumber: '(not shown)',
  edition: 'v10; (c) 1999-2024',
  kind: 'new_business',
  sourceUrl: 'https://webcdn.cfc.com/media/r5zfzedf/cyber-one-page-application-us-v10.pdf',
  recognize: {
    sha256: ['89bfee0faf65ad7136b25bd9d06629286918f459a805bc71cb47203bc8f21725'],
    fieldSignature: ['CompanyName', 'Primary_industry_sector', 'Revenue_US_sales', 'Profit',
      'MFA_required_for_all_remote_systems', 'MFA_enabled_for_remote_access_to_all_company_accounts',
      'Cyber_incident_9', 'Financial_impact_more_info', 'Position_1'],
  },
  fillable: true,
  totalFields: 32,
  coverageNote: 'The signature date is left blank for the signer.',
  fills: [
    // Basic company details
    text('CompanyName', 'applicant_name'),
    text('Primary_industry_sector', 'industry'),
    {
      kind: 'compute', f: 'Address', qs: ['address_street', 'address_city', 'address_state', 'address_zip'], out: 'text',
      fn: get => {
        const p = (id: string) => String(get(id) ?? '').trim()
        const line = [p('address_street'), p('address_city'), [p('address_state'), p('address_zip')].filter(Boolean).join(' ')].filter(Boolean).join(', ')
        return line ? line + ', USA' : null
      },
    },
    text('Business_activities', 'business_description'),
    text('Website_address', 'website_domains'),
    text('Date_established', 'year_established', 'year'),
    text('Employees', 'employee_count', 'number'),
    text('Revenue', 'revenue_last_fy', 'currency'),
    {
      kind: 'compute', f: 'Revenue_US_sales', qs: ['pct_revenue_foreign'], out: 'text',
      fn: get => {
        const v = String(get('pct_revenue_foreign') ?? '').replace(/[%\s]/g, '')
        if (!/^\d+(\.\d+)?$/.test(v)) return null
        const n = Number(v)
        return n > 100 ? null : String(Math.round(100 - n))
      },
    },
    text('Profit', 'cfc_gross_profit_12m', 'currency'),
    // Primary contact details (the person responsible for IT security)
    text('Contact_name', 'security_contact_name'),
    text('Position', 'tmhcc_security_contact_title'),
    text('Email_address', 'security_contact_email'),
    text('Telephone_number', 'security_contact_phone'),
    // Cyber security controls
    yn('MFA_required_for_all_remote_systems', 'mfa_remote_access'),
    yn('MFA_enabled_for_remote_access_to_all_company_accounts', 'mfa_email'),
    yn('MFA_required_to_access_all_cloud_resources_holding_sensitive_or_confidential_info', 'cfc_backup_offline_or_mfa'),
    // Previous cyber incidents
    check('Cyber_incident_1', 'cfc_incident_types', { has: 'extortion' }),
    check('Cyber_incident_4', 'cfc_incident_types', { has: 'data_loss' }),
    check('Cyber_incident_6', 'cfc_incident_types', { has: 'dos' }),
    check('Cyber_incident_8', 'cfc_incident_types', { has: 'ip_infringement' }),
    check('Cyber_incident_2', 'cfc_incident_types', { has: 'malware' }),
    check('Cyber_incident_5', 'cfc_incident_types', { has: 'privacy_breach' }),
    check('Cyber_incident_7', 'cfc_incident_types', { has: 'ransomware' }),
    check('Cyber_incident_9', 'cfc_incident_types', { has: 'cyber_crime' }),
    check('Cyber_incident_3', 'cfc_incident_types', { has: 'other' }),
    text('Other', 'cfc_incident_other'),
    yn('Financial_impact', 'atbay_loss_over_10k_3y'),
    text('Financial_impact_more_info', 'cyber_incident_description'),
    // Important notice (printed name and position only)
    text('Contact_name_1', 'signer_name'),
    text('Position_1', 'signer_title'),
  ],
  sheet: [
    s('Company details', 'applicant_name'), s('Company details', 'industry', 'primary industry sector'),
    s('Company details', 'address_street', 'primary address, with county, ZIP and country'), s('Company details', 'address_city'),
    s('Company details', 'address_state'), s('Company details', 'address_zip'),
    s('Company details', 'business_description'), s('Company details', 'website_domains'),
    s('Company details', 'year_established', 'the form asks for a full date'),
    s('Company details', 'employee_count'),
    s('Company details', 'revenue_last_fy', 'gross revenue, last 12 months'),
    s('Company details', 'pct_revenue_foreign', 'the form asks for the US share: 100 minus this'),
    s('Company details', 'cfc_gross_profit_12m'),
    s('Primary contact (IT security)', 'security_contact_name'), s('Primary contact (IT security)', 'tmhcc_security_contact_title'),
    s('Primary contact (IT security)', 'security_contact_email'), s('Primary contact (IT security)', 'security_contact_phone'),
    s('Security controls', 'mfa_remote_access', 'MFA for all remote access to the network'),
    s('Security controls', 'mfa_email', 'MFA for remote access to all company email'),
    s('Security controls', 'cfc_backup_offline_or_mfa'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'extortion', 'cyber extortion'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'data_loss', 'data loss'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'dos', 'denial of service'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'ip_infringement', 'IP infringement'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'malware', 'malware'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'privacy_breach', 'privacy breach'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'ransomware', 'ransomware'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'cyber_crime', 'theft of funds'),
    sHas('Previous cyber incidents', 'cfc_incident_types', 'other', 'other'),
    s('Previous cyber incidents', 'cfc_incident_other'),
    s('Previous cyber incidents', 'atbay_loss_over_10k_3y', 'direct financial impact over $10,000'),
    s('Previous cyber incidents', 'cyber_incident_description', 'financial impact and what was done to stop it happening again'),
    s('Important notice', 'signer_name'), s('Important notice', 'signer_title'),
  ],
  extraQuestions: [cfc_gross_profit_12m, cfc_backup_offline_or_mfa, cfc_incident_other],
}
