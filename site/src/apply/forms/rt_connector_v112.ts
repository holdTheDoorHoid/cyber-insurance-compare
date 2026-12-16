// RT Specialty (multi-carrier Connector portal) - Connector Cyber Liability Application (small business up to $100M revenue)
// Form Version 1.12, edition 08/2025. Field listing: research/pdf-fields/rt-specialty-connector-cyber-application-v1.12.json
//
// Fills 54 of 64 fields. Left blank on purpose:
// - 'Previous fiscal year end revenue': ONE field with two widgets, printed on page 1 as "current
//   fiscal year-end projected revenue" and on page 3 as "most recent fiscal year-end revenue".
//   Any value would be wrong in one of the two places, so it is left for the visitor/broker.
// - 'Remote Network Administration Services Provider': our activity list lumps this in with
//   managed IT/security providers, so we cannot tell the two apart.
// - 'Claim 01', 'Claim 02', 'Claim 03' (one line per claim): the details go in the remedial-actions
//   box instead.
// - The applicant's signature and its date ('Signature_es_:signer:signature',
//   'Date33_es_:signer:date'), and the agent's section ('Agent Signature_es_:signature',
//   'Date35_es_:signer:date', 'Agent License Number').
//
// Yes/No buttons: on every row the printed YES box is the LEFT one. Checked each group's widget
// positions; most have the state names the wrong way round:
// - Swapped (state 'Yes' is the printed No box): existing coverage, Q "aware of circumstances"
//   (Yes_20/No_20), multimedia rights, content complaints, take-down procedures, PCI, biometrics,
//   email scanning (_17), network outage (_18), and all three MFA rows (_14, _15, _16).
// - Correct: 3-year cyber event (_20A), MSP ('undefined_5', _8), biometric attorney review.
// - Mislabelled MFA rows: the field named "...Multi-Factor Authentication for Remote Access?" is the
//   printed EMAIL row (a), and the "...cloud-based email..." field is the printed REMOTE ACCESS row (b).
// - One radio group ("...authorized and verified by at least two employees...") has four widgets:
//   page 2 weekly-backups row ('1' = printed Yes, '0' = No) and page 3 question 7a, formal fund-
//   transfer procedures ('3' = Yes, '2' = No). Ticking one row clears the other, so only the page-2
//   backups question is filled; 7a is on the answer sheet only.
// - 7b verify-by-separate-channel group: '1' = printed Yes, '0' = printed No.
//
// Judgement calls:
// - 'NAICS Code' is the box under the printed "Insert Applicant's Industry" label: filled with industry.
// - 'Date33_es_:signer' is the box under "IT Security Phone Number".
// - Weekly backups: Yes when backups are at least weekly AND a copy is offline or separated; No when
//   there are none, they are less often than weekly, or no copy is separated. Otherwise blank.
// - PCI: N/A when no cards are taken; Yes when PCI compliant; No only when not compliant AND card
//   processing is not outsourced (the form counts an outsourced compliant processor as Yes).
// - Encryption: Devices <- encryption_endpoints, Data <- encryption_at_rest, Emails <-
//   encryption_in_transit (which includes encrypted email); "No Encryption" only when all three are no.
import type { AnswerValue, FormMap, Question } from '../types'
import { check, s, text, yn } from './helpers'
import { bzl_known_circumstances_detail } from './beazley_shared'

const rt_current_effective: Question = {
  id: 'rt_current_effective', section: 'history', type: 'date',
  label: 'Date the current cyber policy started',
  help: 'The effective date printed on the current policy’s declarations page.',
  showIf: { q: 'cyber_current_coverage', eq: 'yes' },
}

const rt_media_rights: Question = {
  id: 'rt_media_rights', section: 'people', type: 'yesno_na',
  label: 'When you publish images, music, video or text made by others, do you always get the rights, licences or consents first?',
  help: 'For example licences for stock photos or music, or written consent from people shown. "Not applicable" if you never publish material made by others.',
}

const str = (v: AnswerValue | undefined): string => (Array.isArray(v) ? '' : String(v ?? ''))
const RT_ACTIVITIES = ['adult', 'cannabis', 'crypto', 'debt_collection', 'gambling', 'msp', 'payment_processing']

export const rt_connector_v112: FormMap = {
  id: 'rt_connector_v112',
  carrier: "RT Specialty",
  title: "Connector Cyber Liability Application (small business up to $100M revenue)",
  formNumber: "Version 1.12",
  edition: "08/2025",
  kind: 'new_business',
  sourceUrl: "https://rtspecialty.com/wp-content/uploads/2025/09/RT-Connector-Cyber-Application-v1.12.pdf",
  recognize: {
    sha256: ['37863c7492769dab9c41ed2bddcaab9572873c9bdc24d7ec943ee07ca4c8d53c'],
    fieldSignature: ["Applicant's Primary Website address", "Does the applicant have existing coverage?", "NAICS Code", "Remote Network Administration Services Provider", "Employee count", "Within the last 3 years has the applicant been subject to any complaints concerning the content ofits website, advertising materials, social media, or other publications?", "Name30_es_:signer:fullname", "Date33_es_:signer"],
  },
  fillable: true,
  totalFields: 64,
  coverageNote: 'Revenue is left blank: this PDF uses one box for two different revenue questions. Also left for you: the remote-network-administration box, the claim lines, question 7a, signature, date and the agent’s section.',
  fills: [
    // General information
    text('Name Insured_es_:fullname', 'applicant_name'),
    text('optional Insured DBA_es_:fullname', 'dba_name'),
    text("Applicant's Primary Website address", 'website_domains'),
    text('Additional website addresses', 'website_domains_additional'),
    text("Applicant's street address", 'address_street'),
    text('City', 'address_city'),
    text('State', 'address_state'),
    text('Zip code', 'address_zip'),
    text('Phone number', 'phone'),
    // Existing coverage (swapped names)
    yn('Does the applicant have existing coverage?', 'cyber_current_coverage', { yes: 'No', no: 'Yes' }),
    { kind: 'text', f: 'Current carrier', q: 'current_carrier', when: { q: 'cyber_current_coverage', eq: 'yes' } },
    { kind: 'text', f: 'Effective date_es_:date', q: 'rt_current_effective', fmt: 'date', when: { q: 'cyber_current_coverage', eq: 'yes' } },
    { kind: 'text', f: 'Date13_es_:date', q: 'current_expiration', fmt: 'date', when: { q: 'cyber_current_coverage', eq: 'yes' } },
    { kind: 'text', f: 'Aggregate limit', q: 'current_limit', fmt: 'currency$', when: { q: 'cyber_current_coverage', eq: 'yes' } },
    { kind: 'text', f: 'TexPremium', q: 'current_premium', fmt: 'currency$', when: { q: 'cyber_current_coverage', eq: 'yes' } },
    // Applicant information
    text('NAICS Code', 'industry'),   // printed "Insert Applicant's Industry"
    text('Estimated number of personal, health, or credit card records that the applicant stores or processes', 'pii_record_count', 'number'),
    check('Adult Content', 'restricted_industry_activities', { has: 'adult' }, 'On'),
    check('Managed IT Service Provider MSP of MSSP', 'restricted_industry_activities', { has: 'msp' }, 'On'),
    check('Cannabis', 'restricted_industry_activities', { has: 'cannabis' }, 'On'),
    check('Cryptocurrency or Blockchain', 'restricted_industry_activities', { has: 'crypto' }, 'On'),
    check('Payment Processing eg as a Payment Processor Merchant', 'restricted_industry_activities', { has: 'payment_processing' }, 'On'),
    check('Debt Collection Agency', 'restricted_industry_activities', { has: 'debt_collection' }, 'On'),
    check('Gambling', 'restricted_industry_activities', { has: 'gambling' }, 'On'),
    {
      kind: 'compute', f: 'None of the Above', qs: ['restricted_industry_activities'], out: 'state',
      fn: get => {
        const v = get('restricted_industry_activities')
        if (!Array.isArray(v) || v.length === 0) return null
        return v.some(x => RT_ACTIVITIES.includes(x)) ? 'Off' : 'On'
      },
    },
    // Page 2: weekly backups (shared radio group, page-2 widgets only)
    {
      kind: 'compute', f: 'Does the Applicant have controls in place which require all fund and wire transfers to be authorized and verified by at least two employees prior to execution?',
      qs: ['backups_exist', 'backup_frequency', 'backup_separated'], out: 'state',
      fn: get => {
        const exist = str(get('backups_exist')), freq = str(get('backup_frequency')), sep = str(get('backup_separated'))
        if (exist === 'no') return '0'
        if (exist !== 'yes') return null
        if (freq === 'monthly' || freq === 'less' || sep === 'no') return '0'
        if (['continuous', 'daily', 'weekly'].includes(freq) && sep === 'yes') return '1'
        return null
      },
    },
    // MFA (fields mislabelled and swapped; see header)
    yn('Does the Applicant utilize Multi-Factor Authentication for Remote Access?', 'mfa_email', { yes: 'No_14', no: 'Yes_14', na: 'NA_4' }),
    yn("If the applicant's users can access email via cloud-based email, mailbox applications or non-corporate devices, do they enforce Multi-Factor Authentication?",
      'mfa_remote_access', { yes: 'No_15', no: 'Yes_15', na: 'NA_5' }),
    yn('Does the Applicant use MFA to protect all local and remote access to privileged user accounts?', 'mfa_privileged', { yes: 'No_16', no: 'Yes_16' }),
    // Loss history
    yn('In the past three years, has the applicant and any other persons or organizat ions proposed for this insurance, including all subsidiaries, experienced a cyber event, loss, or claim that would fall within the scope of the policy for which they are applying? _es_:signature',
      'cyber_incident_3y', { yes: 'Yes_20A', no: 'No_20A' }),
    { kind: 'text', f: 'If yes, total amount', q: 'cyber_incident_total_loss', fmt: 'currency$', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    { kind: 'text', f: 'If yes, remedial actions', q: 'cyber_incident_description', when: { q: 'cyber_incident_3y', eq: 'yes' } },
    yn('Is the Applicant and any other persons or organizations proposed for this insurance, including allsubsidiaries, aware of any fact, circumstance, situation, event, regulatory action, or Wrongful Actwhich reasonably could give rise to a Cyber Event, Loss, or a Claim being made against them thatwould fall within the scope of the Policy for which the Applicant is applying?',
      'known_circumstances', { yes: 'No_20', no: 'Yes_20' }),
    { kind: 'text', f: 'If yes, provide details', q: 'bzl_known_circumstances_detail', when: { q: 'known_circumstances', eq: 'yes' } },
    // Page 3 (asked when projected revenue is $50M or more)
    text('Employee count', 'employee_count', 'number'),
    yn('undefined_5', 'msp_used', { yes: 'Yes_8', no: 'No_8' }),
    yn('Prior to executing an electronic payment, does the Applicant verify the validity of the funds transferrequest or payment change request, with the requestor, via a separate means of communication prior to transferring funds or making payment changes?',
      'fundstransfer_oob_verify', { yes: '1', no: '0' }),
    check('Devices', 'encryption_endpoints', 'yes'),
    check('Data', 'encryption_at_rest', 'yes'),
    check('Emails', 'encryption_in_transit', 'yes'),
    {
      kind: 'compute', f: 'No Encryption', qs: ['encryption_endpoints', 'encryption_at_rest', 'encryption_in_transit'], out: 'state',
      fn: get => {
        const a = [get('encryption_endpoints'), get('encryption_at_rest'), get('encryption_in_transit')].map(str)
        if (a.includes('yes')) return 'Off'
        return a.every(x => x === 'no') ? 'Yes' : null
      },
    },
    yn('If the Applicant uses multimedia material provided by others, do they always obtain the necessaryrights, licenses, releases, and consents prior to publishing?',
      'rt_media_rights', { yes: 'No', no: 'Yes', na: 'NA' }),
    yn('Within the last 3 years has the applicant been subject to any complaints concerning the content ofits website, advertising materials, social media, or other publications?',
      'media_complaints_3y', { yes: 'No', no: 'Yes' }),
    yn('Does the applicant enforce procedures to remove content that may infringe or violate anyintellectual property or privacy right?',
      'media_takedown_procedure', { yes: 'No', no: 'Yes' }),
    {
      kind: 'compute', f: 'If the Applicant accepts payment cards, is the Applicant PCI compliant or using an outsourced payment processor that is PCI compliant?',
      qs: ['collects_card_data', 'pci_compliant', 'outsource_payment_processing'], out: 'state',
      fn: get => {
        const cards = str(get('collects_card_data')), p = str(get('pci_compliant')), o = str(get('outsource_payment_processing'))
        if (cards === 'no' || p === 'na') return 'NA'
        if (p === 'yes') return 'No'          // swapped: state 'No' is the printed Yes box
        if (p === 'no' && o === 'no') return 'Yes'
        return null
      },
    },
    yn('Does the Applicant collect, store, host, process, control, use or share any biometric information ordata?', 'biometric_data', { yes: 'No', no: 'Yes' }),
    { kind: 'state', f: 'Have they reviewed all relevant state and federal laws with a qualified attorney, to ensurecompliance?', q: 'biometric_legal_review', map: { yes: 'Yes', no: 'No' } },
    yn('Does the company scan email for potentially malicious attachments and/or links?', 'email_filtering', { yes: 'No_17', no: 'Yes_17' }),
    yn('In the last 3 years, has the Applicant or any other organization proposed for this insurance sustainedany unscheduled network outage or interruption lasting longer than 6 hours?',
      'network_outage_6h', { yes: 'No_18', no: 'Yes_18' }),
    // Representation statement (signature, date and agent section left blank)
    text('Name30_es_:signer:fullname', 'signer_name'),
    text('Title31_es_:signer:title', 'signer_title'),
    text('Name IT Security Content Print_es_:signer:fullname', 'security_contact_name'),
    text('IT Security Contact Email_es_:signer:title', 'security_contact_email'),
    text('Date33_es_:signer', 'security_contact_phone'),     // printed "IT Security Phone Number"
  ],
  sheet: [
    s('Named insured', 'applicant_name'), s('DBA', 'dba_name'),
    s('Website', 'website_domains'), s('Other domains', 'website_domains_additional'),
    s('Address', 'address_street'), s('Address', 'address_city'), s('Address', 'address_state'), s('Address', 'address_zip'),
    s('Phone', 'phone'),
    s('Existing coverage', 'cyber_current_coverage'), s('Existing coverage', 'current_carrier'),
    s('Existing coverage', 'rt_current_effective'), s('Existing coverage', 'current_expiration'),
    s('Existing coverage', 'current_limit'), s('Existing coverage', 'current_premium'),
    s('Industry', 'industry'),
    s('Revenue', 'revenue_current_fy', 'page 1: current fiscal year, projected'),
    s('Records', 'pii_record_count'),
    s('Business activities', 'restricted_industry_activities', 'remote network administration has its own box on this form'),
    s('Backups', 'backups_exist'), s('Backups', 'backup_frequency'), s('Backups', 'backup_separated', 'at least weekly AND kept apart from the main systems'),
    s('MFA a', 'mfa_email'), s('MFA b', 'mfa_remote_access'), s('MFA c', 'mfa_privileged'),
    s('Cyber events', 'cyber_incident_3y'), s('Cyber events', 'cyber_incident_total_loss'), s('Cyber events', 'cyber_incident_description'),
    s('Circumstances', 'known_circumstances'), s('Circumstances', 'bzl_known_circumstances_detail'),
    s('Risk details', 'revenue_last_fy', 'page 3: most recent fiscal year'),
    s('Risk details', 'employee_count'), s('Risk details', 'msp_used'),
    s('Cyber crime 7a', 'fundstransfer_oob_verify', 'formal fund-transfer procedures, e.g. senior approval and verbal confirmation'),
    s('Cyber crime 7a', 'dual_approval_wire'),
    s('Cyber crime 7b', 'fundstransfer_oob_verify'),
    s('Encryption', 'encryption_endpoints', 'devices'), s('Encryption', 'encryption_at_rest', 'data'), s('Encryption', 'encryption_in_transit', 'emails'),
    s('Media', 'rt_media_rights'), s('Media', 'media_complaints_3y'), s('Media', 'media_takedown_procedure'),
    s('Payment cards', 'collects_card_data'), s('Payment cards', 'pci_compliant'), s('Payment cards', 'outsource_payment_processing'),
    s('Biometrics', 'biometric_data'), s('Biometrics', 'biometric_legal_review'),
    s('Email filtering', 'email_filtering'),
    s('Loss history', 'network_outage_6h'),
    s('Signature', 'signer_name'), s('Signature', 'signer_title'),
    s('IT security contact', 'security_contact_name'), s('IT security contact', 'security_contact_email'), s('IT security contact', 'security_contact_phone'),
  ],
  extraQuestions: [rt_current_effective, rt_media_rights, bzl_known_circumstances_detail],
}
