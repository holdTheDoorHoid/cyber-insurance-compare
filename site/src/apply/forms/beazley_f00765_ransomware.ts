// Beazley - Ransomware Supplemental Application
// Form F00765, edition 08/2020. Field listing: research/pdf-fields/beazley-F00765-082020-ransomware-supplemental.json
//
// NOT FILLABLE: the publisher encrypted this PDF against changes and pdf-lib cannot open it, so
// there are no fills (0 readable fields) and only the answer sheet is built. We do not try to
// remove the encryption.
//
// Answer sheet: printed questions 1-27 (two pages) plus the unnumbered "other ransomware
// preventative measures" box and the printed name / title / company under the signature. Left off
// on purpose: the digital signature and its date. The form has no applicant header.
//
// Notes on matching:
// - Much of this question set is shared with the Tokio Marine HCC ransomware questions, so most
//   lines reuse those ids (protective DNS, isolation, 6-month restore test, malware check of backups).
// - 6 asks whether staff can reach email through a web app on a personal device, then whether MFA
//   is enforced there (tmhcc_email_web_or_personal_device + mfa_email).
// - 7 asks about Office 365 and its Advanced Threat Protection add-on (hfd_o365_addons).
// - 8 and 9 have no printed Yes/No boxes; the sheet gives the product answers.
// - 14 is about segregating end-of-life software (atbay_eol_mitigations "segmented").
// - 18 asks whether users have local admin rights (atbay_workstation_admin: "all users" = Yes).
// - 19 is worded the other way round from bzl863_macros_disabled.
// - 24 reuses atbay_backup_offline_or_cloud (offline, or a cloud service made for backups).
// - New questions only where nothing else matches: 2 (quarantine), 4 (enforcing SPF on incoming
//   mail), 12 (share of the network covered by vulnerability scans), 15 (deny inbound connections
//   by default), 20 (password manager for users).
import type { FormMap, Question } from '../types'
import { s, sHas } from './helpers'

export const bzl765_quarantine: Question = {
  id: 'bzl765_quarantine', section: 'devices', type: 'yesno',
  label: 'Do suspicious emails go to a quarantine area that staff can check, instead of straight to their inbox?',
  help: 'A quarantine holds messages the email filter is unsure about, so they can be released or deleted after a look.',
}

export const bzl765_spf_enforced: Question = {
  id: 'bzl765_spf_enforced', section: 'devices', type: 'yesno',
  label: 'Does your email system strictly check SPF on incoming email and reject or quarantine messages that fail?',
  help: 'SPF (Sender Policy Framework) lets a receiving mail server check whether a message really came from a server the sender’s domain allows. This question is about checking mail you receive, not the SPF record for your own domain.',
}

export const bzl765_vuln_scan_pct: Question = {
  id: 'bzl765_vuln_scan_pct', section: 'devices', type: 'percent',
  label: 'About what share of your computers, servers and network devices is covered by scheduled vulnerability scans (%)?',
  help: 'A vulnerability scan is an automatic check for known security weaknesses, run on a schedule by a scanning tool. 0 if you do not run scans.',
}

export const bzl765_default_deny_inbound: Question = {
  id: 'bzl765_default_deny_inbound', section: 'devices', type: 'yesno',
  label: 'Are your network firewall and the firewalls on each computer set to block incoming connections unless they are specifically allowed?',
  help: '"Deny by default" means nothing from outside can connect in unless a rule permits it.',
}

export const bzl765_password_manager: Question = {
  id: 'bzl765_password_manager', section: 'access', type: 'yesno',
  label: 'Does the business give staff a password manager?',
  help: 'A password manager is an app that creates, stores and fills in strong, different passwords for each account, for example 1Password, Bitwarden or Keeper.',
}

export const beazley_f00765_ransomware: FormMap = {
  id: 'beazley_f00765_ransomware',
  carrier: 'Beazley',
  title: 'Ransomware Supplemental Application',
  formNumber: 'F00765',
  edition: '082020 ed.',
  kind: 'supplemental_ransomware',
  sourceUrl: 'https://procurement.sc.gov/files/attach/Ransomware%20Application%20-%20F00765%20082020ed%20-%20v6%20%28encrypted%29.pdf',
  recognize: {
    sha256: ['b2fcdec829685c12ba446d85b5c59129443c02a4b53a2043efb60ca19ca52f5e'],
    fieldSignature: [],
  },
  fillable: false,
  notFillableReason: 'The publisher locked this PDF against changes, so we make an answer sheet instead. Use it to type your answers into the PDF in Adobe Acrobat Reader, or hand it to your broker.',
  totalFields: 0,
  coverageNote: 'Answer sheet only. The digital signature and date are left for the signer.',
  fills: [],
  sheet: [
    // E-mail security
    s('1', 'email_filtering', 'pre-screening email for harmful attachments and links'),
    s('2', 'bzl765_quarantine'),
    s('3', 'corvus_seg_used', 'opening attachments in a sandbox before delivery'),
    s('4', 'bzl765_spf_enforced'),
    s('5', 'phishing_training_frequency', 'write how often, e.g. monthly, quarterly, yearly'),
    s('6', 'tmhcc_email_web_or_personal_device', 'web email on a device the business does not own'),
    s('6', 'mfa_email', 'if yes: is MFA enforced there'),
    s('7', 'hfd_o365_addons', 'uses Office 365, and if so the Advanced Threat Protection add-on'),
    // Internal security
    s('8', 'antivirus'), s('8', 'bzl863_epp_product', 'endpoint protection product used across the business'),
    s('9', 'edr_used'), s('9', 'edr_all_endpoints', 'across the whole business'), s('9', 'edr_vendor'), s('9', 'edr_other'),
    s('10', 'mfa_privileged'),
    s('11', 'bzl863_hardened_baseline', 'servers, laptops, desktops and managed phones'),
    s('12', 'bzl765_vuln_scan_pct'),
    s('13', 'patch_critical_timeframe', 'critical and high-severity patches'),
    s('14', 'eol_software'), sHas('14', 'atbay_eol_mitigations', 'segmented', 'kept separate from the rest of the network'),
    s('15', 'bzl765_default_deny_inbound'),
    s('16', 'tmhcc_protective_dns'), s('16', 'tmhcc_dns_provider'),
    s('17', 'tmhcc_app_isolation'), s('17', 'tmhcc_app_isolation_vendor'),
    s('18', 'atbay_workstation_admin', '"all users have admin rights" = Yes'),
    s('19', 'bzl863_macros_disabled', 'the form asks the opposite: can macros run by default?'),
    s('20', 'bzl765_password_manager'),
    s('21', 'atbay_pam', 'privileged accounts managed with a tool such as CyberArk'), s('21', 'tmhcc_pam_vendor'),
    s('22', 'tmhcc_soc', 'in-house or outsourced'),
    // Back-up and recovery
    s('23', 'backup_encrypted'),
    s('24', 'atbay_backup_offline_or_cloud'),
    s('25', 'bzl863_backup_sync'),
    s('26', 'tmhcc_backup_restore_tested_6m'),
    s('27', 'tmhcc_backup_malware_check'),
    s('Other measures', 'tmhcc_security_comments', 'other steps you take against ransomware, e.g. network segmentation, extra tools or outside services'),
    // Signature block (printed details only)
    s('Signature', 'signer_name'), s('Signature', 'signer_title'), s('Signature', 'applicant_name', 'company'),
  ],
  extraQuestions: [bzl765_quarantine, bzl765_spf_enforced, bzl765_vuln_scan_pct, bzl765_default_deny_inbound, bzl765_password_manager],
}
