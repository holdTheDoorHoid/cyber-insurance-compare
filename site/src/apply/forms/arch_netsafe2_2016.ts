// Arch - Application for Arch NetSafe 2.0 (Network Security & Privacy, Tech E&O, Media)
// Form 00 NPL0151 00 07 16, edition 07/16. Field listing: research/pdf-fields/arch-00NPL0151000716-netsafe-2.0-application.json
//
// Fills 120 of 231 fields (the RESET button is not counted). Left blank on purpose:
// - Signature page: 'DATE'. (The signature itself is a printed line, not a field.)
// - Coverage requested: the six limit boxes ('cpatext'..'cpftext'); we only ask for one overall limit.
// - Compliance 1: the 12 record-count boxes ('a'..'b_6', per data type, per year and stored at once);
//   we ask for one total count of people.
// - Network security 1: the 18 supplier-name lines ('Supa'..'Supi2'); only the type boxes are ticked.
// - Free-text "if no / if yes, please explain" lines that have no matching question: 'If no please
//   explain' + '...22' (5b), both 3a lines, '13REME', '13EXP1', '13EXP2', 'If no please explain how
//   you monitor your network', 'log files maintained', 'How often' (11a), 'ifcheckareolny11/22',
//   'Please explain777gfj' + '77a' (privacy 7), 'If no Please explain999cd' + '...22' (privacy 9),
//   'information10', 'ensure its security10b', 'what review is being completed', 'If no please
//   explain_2' + '_2bb' (media 4), 'If no please explain_355' (media 5), 'If no how often' (BI 2).
// - The whole Errors & Omissions / Technology section (asked only when applying for Coverage C,
//   technology professional liability): both tables, questions 3-16 and their text boxes. These
//   are about a technology firm's contracts and clients and are left for the visitor and broker.
//
// Check boxes: each Yes/No(/N/A) question is ONE checkbox field whose widgets carry different
// on-states (Yes/No, YES/NO/NA, yes/no, y/n, On/n, a/n ...), read per widget from the PDF. On every
// row the printed YES box is the left one, EXCEPT the merger question on page 2, which is printed
// "No [ ] Yes [ ]": its state 'Yes' is the printed No box (checked on a rendered page).
// Where the No box wraps to the next line (firewall configurations, privacy 6, privacy 13) the
// states still follow the printed labels.
// PCI level field 'I': '1' = I, 'On' = II, '3' = III, '4' = IV.
// Hiring checks (empl1, dt, whv12, ev1222, ccc34): 'a' all employees, 's' some, 'in' independent
// contractors, 'nr' not required.
//
// Judgement calls:
// - Date of formation is filled with the year established.
// - "Presently involved in or considering a merger" uses bzl_mna_planned.
// - Prior losses 1 (security breaches) and 2 (damage to others' systems) are only filled with No
//   (when our incident / claims answers are no), because our questions are broader. 5 (privacy
//   regulator) is No only when the 5-year government-action answer is no. 7 (outage over 4 hours)
//   is only ticked Yes when an outage over 6 hours is reported.
// - Privacy 11 (all private data encrypted at rest AND in transit): Yes when both are yes, No when
//   either is no.
// - Network 12 (remote access allowed): No when the only answer is "no remote access", Yes when any
//   method other than "cloud only" is picked, otherwise blank.
// - BI 3 (backups at least weekly) comes from backup_frequency.
import type { AnswerValue, Fill, FormMap, Question } from '../types'
import { check, s, text, yn } from './helpers'
import { bzl_mna_detail, bzl_mna_planned } from './beazley_shared'
import { corvus_media_rights } from './corvus_shared'

// ------------------------------------------------------------------ Extra questions
const q = (id: string, section: Question['section'], type: Question['type'], label: string, extra: Partial<Question> = {}): Question =>
  ({ id, section, type, label, ...extra })

const arch_branch_offices = q('arch_branch_offices', 'basics', 'number', 'Number of branch offices')
const arch_server_locations = q('arch_server_locations', 'basics', 'number', 'Number of places where the business’s servers are kept',
  { help: 'Count each office, data centre or hosting provider that runs servers for you.' })
const arch_coverages = q('arch_coverages', 'coverage', 'multi', 'Which kinds of cover do you want to apply for?', {
  help: 'Pick every one that applies. Network security & privacy liability covers claims after a hack or data breach. Media liability covers claims about published content. Technology professional liability covers claims that your tech product or service failed. Incident response pays for help after a breach. Business interruption covers lost income during an outage. Cyber extortion covers ransom demands.',
  choices: [
    { v: 'network_privacy', label: 'Network security & privacy liability' }, { v: 'media', label: 'Media liability' },
    { v: 'tech_eo', label: 'Technology services, products and professional liability' }, { v: 'incident_response', label: 'Data incident response expenses' },
    { v: 'bi', label: 'Business interruption' }, { v: 'extortion', label: 'Cyber extortion' },
  ],
})
const arch_data_deletion = q('arch_data_deletion', 'data', 'yesno', 'Is there a process for deleting personal information once it is no longer needed?')
const arch_glba = q('arch_glba', 'data', 'yesno_na', 'Is the business compliant with the Gramm-Leach-Bliley Act (GLBA)?', {
  help: 'GLBA is a US law on protecting customers’ financial information. It applies to banks, lenders, insurers and others offering financial products or services. "Not applicable" if it does not apply to you.',
})
const arch_compliance_owner = q('arch_compliance_owner', 'data', 'textarea', 'Who is responsible for compliance with privacy laws such as HIPAA or GLBA, and what checks or audits are done to stay compliant?')
const arch_pci_qsa_audit = q('arch_pci_qsa_audit', 'data', 'yesno', 'Has an approved PCI Qualified Security Assessor (QSA) audited the business in the past 12 months?', {
  help: 'A QSA is an outside auditor certified by the card industry to check PCI DSS compliance. Most small merchants use a self-assessment questionnaire instead.',
  showIf: { q: 'collects_card_data', eq: 'yes' },
})
const arch_cards_stored = q('arch_cards_stored', 'data', 'number', 'About how many card numbers does the business keep stored?', { showIf: { q: 'collects_card_data', eq: 'yes' } })
const arch_outsourced = q('arch_outsourced', 'vendors', 'multi', 'Which of these services are provided by an outside company?', {
  help: 'Pick every one that applies. Co-location means renting space for your own servers in someone else’s data centre. An MSSP is a managed security service provider. An ASP (application service provider) runs software for you over the internet.',
  choices: [
    { v: 'hosting', label: 'Hosting' }, { v: 'colo', label: 'Co-location' }, { v: 'mssp', label: 'Managed security (MSSP)' },
    { v: 'asp', label: 'Application service provider (ASP)' }, { v: 'storage', label: 'Data storage' }, { v: 'payroll', label: 'Payroll' },
    { v: 'benefits', label: 'Benefits' }, { v: 'hr', label: 'Other human resources functions' }, { v: 'other', label: 'Other' },
    { v: 'none', label: 'None of these' },
  ],
})
const arch_data_sharing = q('arch_data_sharing', 'vendors', 'yesno', 'Does the business have data-sharing agreements with any outside companies?')
const arch_vendor_indemnity = q('arch_vendor_indemnity', 'vendors', 'yesno', 'Do those contracts require the other company to defend and compensate you for claims arising from their use of the data?',
  { showIf: { q: 'arch_data_sharing', eq: 'yes' } })
const arch_vendor_audit = q('arch_vendor_audit', 'vendors', 'yesno', 'Do you regularly audit the companies you share data with?', { showIf: { q: 'arch_data_sharing', eq: 'yes' } })
const arch_acceptable_use = q('arch_acceptable_use', 'people', 'yesno', 'Does the security policy say how company resources, including email and the internet, may be used?',
  { showIf: { q: 'written_security_policies', eq: 'yes' } })
const arch_policy_copies = q('arch_policy_copies', 'people', 'yesno', 'Does every employee get a copy of the security policy?', { showIf: { q: 'written_security_policies', eq: 'yes' } })
const arch_policy_ack = q('arch_policy_ack', 'people', 'yesno', 'Must every employee confirm in writing that they have read and understood it?', { showIf: { q: 'written_security_policies', eq: 'yes' } })
const arch_data_classification = q('arch_data_classification', 'data', 'yesno', 'Does the business classify its information into levels, with stronger protection for more sensitive information?')
const arch_account_audits = q('arch_account_audits', 'access', 'yesno', 'Are user accounts audited regularly to check each has the right access level?')
const arch_password_mgmt = q('arch_password_mgmt', 'access', 'yesno', 'Are there written procedures for managing user accounts and passwords, and is compliance with them checked?')
const arch_admin_restricted = q('arch_admin_restricted', 'access', 'yesno', 'Are administrator rights limited to IT staff who have an approved need for them?')
const arch_physical_security = q('arch_physical_security', 'devices', 'textarea', 'How are computers and servers physically protected from unauthorised access?',
  { help: 'For example locked server rooms, key cards, alarms or cameras.' })
const arch_firewall_reviewed = q('arch_firewall_reviewed', 'devices', 'yesno', 'Are firewall settings regularly reviewed and kept up to date?')
const arch_av_daily = q('arch_av_daily', 'devices', 'yesno', 'Are antivirus definitions updated daily, or as soon as the vendor releases them?',
  { help: 'Definitions (signature files) are the lists of known malware the antivirus looks for.' })
const arch_malware_analyst = q('arch_malware_analyst', 'devices', 'yesno', 'Is a trained security analyst on staff to find and deal with malware the antivirus missed?')
const arch_code_audits = q('arch_code_audits', 'devices', 'yesno', 'Are systems regularly checked for unauthorised software or code?')
const arch_remote_controls = q('arch_remote_controls', 'access', 'textarea', 'What controls stop unauthorised people using remote access?',
  { help: 'For example MFA, a VPN, limiting which accounts may connect, or logging connections.' })
const arch_pen_testing = q('arch_pen_testing', 'devices', 'yesno', 'Does the business, or an outside firm, do penetration or vulnerability testing?',
  { help: 'A penetration test is an authorised attempt to break in to find weaknesses. A vulnerability scan is an automated check for known security holes.' })
const arch_security_alerts = q('arch_security_alerts', 'devices', 'yesno', 'Does someone follow security alerts from your software vendors and government sources (such as CISA or CERT) and act on them?',
  { help: 'CERT and CISA publish warnings about new security holes and attacks.' })
const arch_policy_annual_review = q('arch_policy_annual_review', 'people', 'yesno', 'Is the security policy reviewed and updated at least once a year?')
const HIRING = [
  { v: 'all', label: 'All employees' }, { v: 'some', label: 'Some employees' },
  { v: 'contractors', label: 'Independent contractors' }, { v: 'not_required', label: 'Not required' },
]
const hiring = (id: string, what: string) => q(id, 'people', 'choice', `Hiring: who has a ${what}?`, { choices: HIRING })
const arch_hire_criminal = hiring('arch_hire_criminal', 'criminal background check')
const arch_hire_drug = hiring('arch_hire_drug', 'drug test')
const arch_hire_work = hiring('arch_hire_work', 'check of their work history')
const arch_hire_education = hiring('arch_hire_education', 'check of their education')
const arch_hire_credit = hiring('arch_hire_credit', 'credit check')
const arch_layoffs = q('arch_layoffs', 'people', 'yesno', 'Has the business had layoffs in the past 12 months, or does it expect any in the next 12 months?')
const arch_layoffs_detail = q('arch_layoffs_detail', 'people', 'textarea', 'Describe the layoffs', { showIf: { q: 'arch_layoffs', eq: 'yes' } })
const arch_privacy_policy = q('arch_privacy_policy', 'data', 'yesno', 'Does the business have a privacy policy?',
  { help: 'A privacy policy tells customers what personal information you collect and what you do with it.' })
const arch_privacy_posted = q('arch_privacy_posted', 'data', 'yesno', 'Is the privacy policy on your website and shown to customers before they give personal information?',
  { showIf: { q: 'arch_privacy_policy', eq: 'yes' } })
const arch_privacy_reviewed = q('arch_privacy_reviewed', 'data', 'yesno', 'Is the privacy policy reviewed and updated at least once a year?', { showIf: { q: 'arch_privacy_policy', eq: 'yes' } })
const arch_sell_data = q('arch_sell_data', 'data', 'yesno', 'Does the business sell or share customers’ personal information with unrelated outside companies?')
const arch_opt_out = q('arch_opt_out', 'data', 'yesno', 'Can customers opt out of that, with the opt-out clearly explained in the privacy policy?', { showIf: { q: 'arch_sell_data', eq: 'yes' } })
const arch_notify_release = q('arch_notify_release', 'data', 'yesno', 'Are customers told when their private information is released to others?')
const arch_privacy_training = q('arch_privacy_training', 'people', 'yesno', 'Are employees trained on handling private information properly?')
const arch_secondary_use = q('arch_secondary_use', 'data', 'yesno', 'Is stored private information ever used for purposes other than the ones it was collected for or that customers were told about?')
const arch_secondary_use_detail = q('arch_secondary_use_detail', 'data', 'textarea', 'Describe those other uses', { showIf: { q: 'arch_secondary_use', eq: 'yes' } })
const arch_retention_policy = q('arch_retention_policy', 'data', 'yesno', 'Is there a policy for how long documents and records are kept, and how they are destroyed?')
const arch_leaver_policy = q('arch_leaver_policy', 'people', 'yesno', 'Are there written procedures for employees who are fired or who leave?')
const arch_privacy_assessment = q('arch_privacy_assessment', 'data', 'yesno', 'Is a privacy assessment done every year to check compliance with privacy laws?')
const arch_data_offsite = q('arch_data_offsite', 'data', 'yesno', 'May sensitive data be copied onto devices that can be taken off the premises?',
  { help: 'For example laptops, phones or USB drives.' })
const arch_user_content = q('arch_user_content', 'people', 'yesno', 'Can visitors post content on your website (for example a forum, chat room, comments or uploads)?')
const arch_user_content_moderation = q('arch_user_content_moderation', 'people', 'yesno', 'Is there a process for monitoring, approving and removing what visitors post?',
  { showIf: { q: 'arch_user_content', eq: 'yes' } })
const arch_ip_legal_review = q('arch_ip_legal_review', 'people', 'yesno_na', 'Is there a legal review of all intellectual property the business uses?',
  { help: 'Intellectual property means things like trademarks, copyrighted material, patents and licensed software or content. "Not applicable" if the business uses none.' })
const arch_social_media_policy = q('arch_social_media_policy', 'people', 'yesno', 'Are there written guidelines on how the business and its employees use social media?')
const arch_pct_network_dependent = q('arch_pct_network_dependent', 'backups', 'percent', 'Share of revenue that depends on your network or website working (%)')
const arch_redundant_links = q('arch_redundant_links', 'backups', 'yesno', 'Are there backup (redundant) network connections to your critical business partners?')
const arch_declined = q('arch_declined', 'history', 'yesno', 'Has an application for this kind of insurance ever been declined, or a policy cancelled, rescinded or not renewed?')

// ------------------------------------------------------------------ Local builders
const str = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? ''))
const YN = { yes: 'y', no: 'n' }
const YN_ON = { yes: 'On', no: 'n' }
const HIRE_STATES = { all: 'a', some: 's', contractors: 'in', not_required: 'nr' }

export const arch_netsafe2_2016: FormMap = {
  id: 'arch_netsafe2_2016',
  carrier: "Arch",
  title: "Application for Arch NetSafe 2.0 (Network Security & Privacy, Tech E&O, Media)",
  formNumber: "00 NPL0151 00 07 16",
  edition: "07/16",
  kind: 'new_business',
  sourceUrl: "https://insurance.archgroup.com/wp-content/uploads/sites/2/00NPL0151000716_Branded-CN-002.pdf",
  recognize: {
    sha256: ['d0423fdaf7d6db8a680e6913f0016d6d2f321711ce3b6f0df0d79c752a6155d8'],
    fieldSignature: ["Are you presently involved in or considering any merger acquisition or change in control Yes", "installed Yes", "Do you have legal review of your content performed by staff or outside attorney Yes", "being applied for Yes", "Gross Revenue Past 12 Months", "Supe", "13EXP2", "CLIENTRow2"],
  },
  fillable: true,
  totalFields: 231,
  coverageNote: 'Left for you: the date, per-coverage limits, record counts by data type, supplier names, most “please explain” lines, and the whole technology E&O section (only needed if you apply for that cover).',
  fills: [
    // Name, address, contact
    text('NameofApplicant', 'applicant_name'),
    text('PrincipalAddress', 'address_street'),
    text('City', 'address_city'),
    text('State', 'address_state'),
    text('ZipCode', 'address_zip'),
    text('DOFormation', 'year_established', 'year'),
    text('WebAdress', 'website_domains'),
    text('NameContactPerson', 'contact_name'),
    text('ContactPersonEmail', 'contact_email'),
    // General
    text('DesBusOp', 'business_description'),
    text('NALocSub', 'subsidiaries_list'),
    text('Numbranoff', 'arch_branch_offices', 'number'),
    text('Numempl', 'employee_count', 'number'),
    text('numserloc', 'arch_server_locations', 'number'),
    // Financial
    text('Gross Revenue Past 12 Months', 'revenue_last_fy', 'currency'),
    text('Projected Revenue Next 12 Months', 'revenue_next_12m', 'currency'),
    text(' of Revenues Outside the US', 'pct_revenue_foreign', 'percent'),
    yn('Are you presently involved in or considering any merger acquisition or change in control Yes', 'bzl_mna_planned', { yes: 'No', no: 'Yes' }),  // swapped
    { kind: 'text', f: 'yes please explain', q: 'bzl_mna_detail', when: { q: 'bzl_mna_planned', eq: 'yes' } },
    // Coverage requested
    check('cpa', 'arch_coverages', { has: 'network_privacy' }),
    check('cpb', 'arch_coverages', { has: 'media' }),
    check('cpc', 'arch_coverages', { has: 'tech_eo' }),
    check('cpad', 'arch_coverages', { has: 'incident_response' }),
    check('cpe', 'arch_coverages', { has: 'bi' }),
    check('cpf', 'arch_coverages', { has: 'extortion' }),
    // Compliance and data
    yn('or not needed anymore Yes', 'arch_data_deletion', { yes: 'YES', no: 'NO' }),
    yn('Health Insurance Portability and Accountability Act HIPAA Yes', 'hipaa_compliant', { yes: 'YES', no: 'NO', na: 'NA' }),
    yn('GrammLeach Bliley Act of 1999 GLBA Yes', 'arch_glba', { yes: 'YES', no: 'NO', na: 'NA' }),
    text('responsible for said compliance', 'arch_compliance_owner'),
    yn('information Yes', 'collects_card_data', { yes: 'On', no: 'no' }),
    { kind: 'state', f: 'I', q: 'pci_level', map: { '1': '1', '2': 'On', '3': '3', '4': '4' } },   // 'unknown' clears
    yn('Qualified Security Assessor Yes', 'arch_pci_qsa_audit', { yes: 'yes', no: 'no' }),
    { kind: 'text', f: 'companywide', q: 'card_txn_volume', fmt: 'number', when: { q: 'collects_card_data', eq: 'yes' } },
    { kind: 'text', f: 'Approximately how many creditdebit card account numbers do you have stored companywide', q: 'arch_cards_stored', fmt: 'number' },
    // Network security & employee controls
    check('supca', 'arch_outsourced', { has: 'hosting' }, 'yes'),
    check('supcb', 'arch_outsourced', { has: 'colo' }, 'yes'),
    check('supcc', 'arch_outsourced', { has: 'mssp' }, 'yes'),
    check('supcd', 'arch_outsourced', { has: 'asp' }, 'yes'),
    check('supce', 'arch_outsourced', { has: 'storage' }, 'yes'),
    check('supcf', 'arch_outsourced', { has: 'payroll' }, 'yes'),
    check('supcg', 'arch_outsourced', { has: 'benefits' }, 'yes'),
    check('supch', 'arch_outsourced', { has: 'hr' }, 'yes'),
    check('supci', 'arch_outsourced', { has: 'other' }, 'yes'),
    yn('Do you have any data sharing agreements with any 3rd parties Yes', 'arch_data_sharing', { yes: 'yes', no: 'no' }),
    yn('practices and procedures that are as protective as your own internal procedures Yes', 'vendor_security_requirements', { yes: 'yes', no: 'no' }),
    yn('se of the data they are handling Yes', 'arch_vendor_indemnity', { yes: 'yes', no: 'no' }),
    yn('Do you regularly audit 3rd parties with whom you have data sharing agreements with Yes', 'arch_vendor_audit', { yes: 'yes', no: 'no' }),
    yn('management Yes', 'written_security_policies', { yes: 'yes', no: 'no' }),
    yn('email and the Internet Yes', 'arch_acceptable_use', YN),
    yn('If yes are all employees provided with a copy of the policy Yes', 'arch_policy_copies', YN_ON),
    yn('the contents of the policy Yes', 'arch_policy_ack', YN),
    yn('of a given information asset Yes', 'arch_data_classification', YN),
    yn('5isthere', 'arch_account_audits', YN),
    yn('Does your company have an information security officer Yes', 'security_owner', YN_ON),
    yn('compliance Yes', 'arch_password_mgmt', YN),
    yn('deleting or modifying access upon a change of responsibilities or termination Yes', 'offboarding_access_termination', YN_ON),
    yn('privileges Yes', 'arch_admin_restricted', YN),
    text('from unauthorized entryaccess', 'arch_physical_security'),
    yn('Is there a patch management process in place Yes', 'patch_process', YN_ON),
    { kind: 'text', f: 'implementing patches following identification', q: 'patch_critical_timeframe', fmt: 'label' },
    yn('networks Yes', 'firewall', YN),
    yn('Are firewall configurations regularly reviewed and kept up to date Yes', 'arch_firewall_reviewed', YN),
    yn('11 Is antivirus software installed on all computersservers that connect to your network Yes', 'antivirus', YN),
    yn('Is the antivirus software package updated regularly Yes', 'antivirus', YN),
    yn('company Yes', 'arch_av_daily', YN_ON),
    yn('incidents involving undetected malware Yes', 'arch_malware_analyst', YN_ON),
    yn('installed Yes', 'arch_code_audits', YN),
    {
      kind: 'compute', f: '12 Do you allow remote access to your system Yes', qs: ['remote_access_methods'], out: 'state',
      fn: get => {
        const v = get('remote_access_methods')
        if (!Array.isArray(v) || v.length === 0) return null
        if (v.some(x => !['none', 'cloud_only'].includes(x))) return 'y'
        return v.length === 1 && v[0] === 'none' ? 'n' : null
      },
    },
    text('unauthorized access', 'arch_remote_controls'),
    yn('13 Do you or any third parties conduct any penetration  vulnerability testing Yes', 'arch_pen_testing', YN_ON),
    yn('Team CERT and other sources taking appropriate and responsive actions Yes', 'arch_security_alerts', YN),
    yn('of your system Yes', 'ids_ips', YN_ON),
    yn('16 Do you monitor log files on a regular basis to help spot abnormal trends Yes', 'logging_monitoring', YN),
    yn('17 Is your security policy reviewed and updated at least annually Yes', 'arch_policy_annual_review', YN),
    { kind: 'state', f: 'empl1', q: 'arch_hire_criminal', map: HIRE_STATES },
    { kind: 'state', f: 'dt', q: 'arch_hire_drug', map: HIRE_STATES },
    { kind: 'state', f: 'whv12', q: 'arch_hire_work', map: HIRE_STATES },
    { kind: 'state', f: 'ev1222', q: 'arch_hire_education', map: HIRE_STATES },
    { kind: 'state', f: 'ccc34', q: 'arch_hire_credit', map: HIRE_STATES },
    yn('19inth', 'arch_layoffs', { yes: 'a', no: 'n' }),
    { kind: 'text', f: '19inthe past12 months_1', q: 'arch_layoffs_detail', when: { q: 'arch_layoffs', eq: 'yes' } },
    // Privacy controls
    yn('Do you have a privacy policy Yes', 'arch_privacy_policy', YN_ON),
    yn('providing personal information Yes', 'arch_privacy_posted', YN),
    yn('Is your privacy policy reviewed and updated at least annually Yes', 'arch_privacy_reviewed', YN_ON),
    yn('Do you sell or share the personal subscribercustomer information with other unaffiliated 3rd parties Yes', 'arch_sell_data', YN_ON),
    yn('4doyuosel11', 'arch_opt_out', YN_ON),
    yn('Do you notify customers upon the release of their private information Yes', 'arch_notify_release', YN),
    yn('Do you train employees on the proper handling of private information Yes', 'arch_privacy_training', YN),
    yn('Do you utilize retained private information in any other way than originally intended or disclosed Yes', 'arch_secondary_use', YN_ON),
    { kind: 'text', f: 'If yes please explain', q: 'arch_secondary_use_detail', when: { q: 'arch_secondary_use', eq: 'yes' } },
    yn('Do you have a document retention and destruction policy Yes', 'arch_retention_policy', YN_ON),
    yn('8yeslhlh', 'arch_leaver_policy', YN),
    yn('information including proprietary corporate information Yes', 'offboarding_access_termination', YN),
    yn('regulations Yes', 'arch_privacy_assessment', YN),
    yn('yes10are', 'incident_response_plan', YN),
    {
      kind: 'compute', f: '11 Do you ensure that all private information is encrypted whether at rest or in transit Yes',
      qs: ['encryption_at_rest', 'encryption_in_transit'], out: 'state',
      fn: get => {
        const a = str(get('encryption_at_rest')), b = str(get('encryption_in_transit'))
        if (a === 'no' || b === 'no') return 'n'
        return a === 'yes' && b === 'yes' ? 'y' : null
      },
    },
    yn('transferring data Yes', 'encryption_endpoints', YN),
    yn('13 Do you allow sensitive data to be loaded on to devices that may be removed from the premises Yes', 'arch_data_offsite', YN),
    // Media controls
    yn('website Yes', 'arch_user_content', YN),
    yn('If yes do you have a process for monitoring approving and removing such content Yes', 'arch_user_content_moderation', YN),
    yn('Do you have legal review of your content performed by staff or outside attorney Yes', 'media_legal_review', YN),
    yn('media3yes', 'arch_ip_legal_review', { yes: 'y', no: 'n', na: 'na' }),
    yn('materials Yesaa', 'corvus_media_rights', YN),          // 'na' clears
    yn('Do you have written guidelines for your use of social media and its use by your employees Yes', 'arch_social_media_policy', YN),
    // Business interruption
    text('1per11pf', 'arch_pct_network_dependent', 'percent'),
    yn('systemswebsites Yes', 'backup_tested_annually', YN_ON),
    {
      kind: 'compute', f: 'Are network and system backups performed at least once per week Yes', qs: ['backups_exist', 'backup_frequency'], out: 'state',
      fn: get => {
        if (str(get('backups_exist')) === 'no') return 'n'
        const f = str(get('backup_frequency'))
        if (['continuous', 'daily', 'weekly'].includes(f)) return 'y'
        return f === 'monthly' || f === 'less' ? 'n' : null
      },
    },
    yn('Are there redundant connections to you critical business partners Yes', 'arch_redundant_links', YN),
    yn('the event of a disruptive computer incident Yes', 'bcp_drp_plan', YN),
    { kind: 'text', f: '6WHAT IS eSS', q: 'rto_hours', fmt: 'label' },
    // Prior losses, circumstances & events
    { kind: 'state', f: 'other secsurity events Yes', q: 'cyber_incident_3y', map: { no: 'n' } },
    { kind: 'state', f: 'arising out of the operation of your system Yes', q: 'claims_3y', map: { no: 'n' } },
    yn('infringement content or advertising Yes', 'media_complaints_3y', YN),
    {
      kind: 'compute', f: 'would or could be covered under this policy Yes', qs: ['claims_3y', 'media_complaints_3y'], out: 'state',
      fn: get => {
        const a = str(get('claims_3y')), b = str(get('media_complaints_3y'))
        if (a === 'yes' || b === 'yes') return 'y'
        return a === 'no' && b === 'no' ? 'n' : null
      },
    },
    { kind: 'state', f: 'administrative agency for privacy related violations Yes', q: 'bzl_gov_action_5y', map: { no: 'n' } },
    yn('cancelled or been refused renewal Yes', 'arch_declined', YN),
    { kind: 'state', f: 'than 4 hours for any reason other than planned downtime Yes', q: 'network_outage_6h', map: { yes: 'On' } },
    yn('being applied for Yes', 'known_circumstances', YN_ON),
    // Signature page (date left blank)
    { kind: 'join', f: 'PRINT OR TYPE NAME  TITLE', parts: ['signer_name', 'signer_title'], sep: ', ' },
    text('PHONE NUMBER', 'contact_phone'),
  ] satisfies Fill[],
  sheet: [
    s('Contact', 'applicant_name'), s('Contact', 'address_street'), s('Contact', 'address_city'), s('Contact', 'address_state'),
    s('Contact', 'address_zip'), s('Contact', 'year_established', 'date of formation'), s('Contact', 'website_domains'),
    s('Contact', 'contact_name'), s('Contact', 'contact_email'),
    s('General', 'business_description'), s('General', 'subsidiaries_list'), s('General', 'arch_branch_offices'),
    s('General', 'employee_count'), s('General', 'arch_server_locations'),
    s('Financial', 'revenue_last_fy', 'past 12 months'), s('Financial', 'revenue_next_12m'), s('Financial', 'pct_revenue_foreign'),
    s('Financial', 'bzl_mna_planned', 'merger, acquisition or change of control, now or being considered'), s('Financial', 'bzl_mna_detail'),
    s('Coverage requested', 'arch_coverages'), s('Coverage requested', 'limit_requested', 'the form wants a limit per coverage'),
    s('Compliance 1', 'pii_record_count', 'the form wants per-type counts: processed per year and stored at once'),
    s('Compliance 1', 'collects_ssn'), s('Compliance 1', 'collects_phi'),
    s('Compliance 2', 'arch_data_deletion'), s('Compliance 3a', 'hipaa_compliant'), s('Compliance 3b', 'arch_glba'),
    s('Compliance 4', 'arch_compliance_owner'), s('Compliance 5', 'collects_card_data', 'in the next 12 months'),
    s('Compliance 5a', 'pci_level'), s('Compliance 5b', 'arch_pci_qsa_audit'), s('Compliance 6', 'card_txn_volume'),
    s('Compliance 7', 'arch_cards_stored'),
    s('Network 1', 'arch_outsourced', 'also name each supplier'), s('Network 1', 'msp_names'),
    s('Network 2', 'arch_data_sharing'), s('Network 2a', 'vendor_security_requirements'), s('Network 2a', 'arch_vendor_indemnity'),
    s('Network 3', 'arch_vendor_audit'),
    s('Network 4', 'written_security_policies', 'approved by management'), s('Network 4a', 'arch_acceptable_use'),
    s('Network 4b', 'arch_policy_copies'), s('Network 4c', 'arch_policy_ack'),
    s('Network 5', 'arch_data_classification'), s('Network 5a', 'arch_account_audits'),
    s('Network 6', 'security_owner', 'an information security officer'),
    s('Network 7', 'arch_password_mgmt'), s('Network 7', 'offboarding_access_termination'),
    s('Network 8', 'arch_admin_restricted'), s('Network 8', 'arch_physical_security'),
    s('Network 9', 'patch_process'), s('Network 9', 'patch_critical_timeframe'),
    s('Network 10', 'firewall'), s('Network 10', 'arch_firewall_reviewed'),
    s('Network 11', 'antivirus', 'installed everywhere (11) and updated regularly (11a)'),
    s('Network 11b', 'arch_av_daily'), s('Network 11c', 'arch_malware_analyst'), s('Network 11d', 'arch_code_audits'),
    s('Network 12', 'remote_access_methods'), s('Network 12', 'arch_remote_controls'),
    s('Network 13', 'arch_pen_testing'), s('Network 14', 'arch_security_alerts'),
    s('Network 15', 'ids_ips', 'real-time monitoring for intrusions'), s('Network 16', 'logging_monitoring'),
    s('Network 17', 'arch_policy_annual_review'),
    s('Network 18', 'arch_hire_criminal'), s('Network 18', 'arch_hire_drug'), s('Network 18', 'arch_hire_work'),
    s('Network 18', 'arch_hire_education'), s('Network 18', 'arch_hire_credit'),
    s('Network 19', 'arch_layoffs'), s('Network 19', 'arch_layoffs_detail'),
    s('Privacy 1', 'arch_privacy_policy'), s('Privacy 2', 'arch_privacy_posted'), s('Privacy 3', 'arch_privacy_reviewed'),
    s('Privacy 4', 'arch_sell_data'), s('Privacy 4a', 'arch_opt_out'), s('Privacy 4b', 'arch_notify_release'),
    s('Privacy 5', 'arch_privacy_training'), s('Privacy 6', 'arch_secondary_use'), s('Privacy 6', 'arch_secondary_use_detail'),
    s('Privacy 7', 'arch_retention_policy'), s('Privacy 8', 'arch_leaver_policy'), s('Privacy 8a', 'offboarding_access_termination'),
    s('Privacy 9', 'arch_privacy_assessment'), s('Privacy 10', 'incident_response_plan', 'procedures to escalate a possible breach'),
    s('Privacy 11', 'encryption_at_rest'), s('Privacy 11', 'encryption_in_transit', 'ALL private data, at rest and in transit'),
    s('Privacy 12', 'encryption_endpoints'), s('Privacy 13', 'arch_data_offsite'),
    s('Media 1', 'arch_user_content'), s('Media 1', 'arch_user_content_moderation'),
    s('Media 2', 'media_legal_review'), s('Media 3', 'arch_ip_legal_review'),
    s('Media 4', 'corvus_media_rights', 'written clearance procedures'), s('Media 5', 'arch_social_media_policy'),
    s('BI 1', 'arch_pct_network_dependent'), s('BI 2', 'backup_tested_annually'),
    s('BI 3', 'backups_exist'), s('BI 3', 'backup_frequency', 'at least weekly'),
    s('BI 4', 'arch_redundant_links'), s('BI 5', 'bcp_drp_plan'), s('BI 6', 'rto_hours'),
    s('Prior losses 1', 'cyber_incident_3y', 'security breaches only'),
    s('Prior losses 2', 'claims_3y', 'someone says your systems damaged theirs'),
    s('Prior losses 3', 'media_complaints_3y'), s('Prior losses 4', 'claims_3y', 'any claim this policy could cover'),
    s('Prior losses 5', 'bzl_gov_action_5y', 'the form asks about 3 years'), s('Prior losses 6', 'arch_declined'),
    s('Prior losses 7', 'network_outage_6h', 'the form asks about outages over 4 hours'),
    s('Prior losses 8', 'known_circumstances'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'contact_phone'),
  ],
  extraQuestions: [
    bzl_mna_planned, bzl_mna_detail, corvus_media_rights,
    arch_branch_offices, arch_server_locations, arch_coverages, arch_data_deletion, arch_glba, arch_compliance_owner,
    arch_pci_qsa_audit, arch_cards_stored, arch_outsourced, arch_data_sharing, arch_vendor_indemnity, arch_vendor_audit,
    arch_acceptable_use, arch_policy_copies, arch_policy_ack, arch_data_classification, arch_account_audits,
    arch_password_mgmt, arch_admin_restricted, arch_physical_security, arch_firewall_reviewed, arch_av_daily,
    arch_malware_analyst, arch_code_audits, arch_remote_controls, arch_pen_testing, arch_security_alerts,
    arch_policy_annual_review, arch_hire_criminal, arch_hire_drug, arch_hire_work, arch_hire_education, arch_hire_credit,
    arch_layoffs, arch_layoffs_detail, arch_privacy_policy, arch_privacy_posted, arch_privacy_reviewed, arch_sell_data,
    arch_opt_out, arch_notify_release, arch_privacy_training, arch_secondary_use, arch_secondary_use_detail,
    arch_retention_policy, arch_leaver_policy, arch_privacy_assessment, arch_data_offsite, arch_user_content,
    arch_user_content_moderation, arch_ip_legal_review, arch_social_media_policy, arch_pct_network_dependent,
    arch_redundant_links, arch_declined,
  ],
}
