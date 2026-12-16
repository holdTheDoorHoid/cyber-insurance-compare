// Questions asked by both Corvus forms (Smart Cyber Application v3.2 and the Ransomware
// Supplemental 07/31/22). Each object is imported into both forms' extraQuestions so the
// visitor answers it once.
import type { Question } from '../types'

const c = (pairs: Array<[string, string]>) => pairs.map(([v, label]) => ({ v, label }))

/** Backup safeguards not covered by the master questions. Offline/air-gapped copies use the
 *  master `backup_separated`, immutable backups use `backup_immutable`. */
export const corvus_backup_controls: Question = {
  id: 'corvus_backup_controls', section: 'backups', type: 'multi',
  label: 'Which of these safeguards apply to your backups?',
  help: 'Pick every one that applies. A network segment is a separately walled-off part of the network. "Joined to the Windows domain" means the backup server signs in through the same central Windows accounts as everyone else. MFA (multi-factor authentication) means a second step, such as a code from a phone app, on top of the password.',
  choices: c([
    ['segmented', 'Backup servers sit on their own network segment, apart from other systems'],
    ['not_domain_joined', 'Backup servers are not joined to the Windows domain'],
    ['unique_credentials', 'Backup servers and backup accounts use their own separate logins'],
    ['mfa_console', 'MFA is needed to sign in to the backup management console'],
    ['mfa_files', 'MFA is needed to reach the backup files themselves (on site or in the cloud)'],
    ['cloud', 'A backup copy is kept in the cloud'],
    ['geo_copies', 'Copies are kept in two or more geographic locations'],
    ['none', 'None of these'],
  ]),
  showIf: { q: 'backups_exist', eq: 'yes' },
}

export const corvus_priv_controls: Question = {
  id: 'corvus_priv_controls', section: 'access', type: 'multi',
  label: 'How are administrator (privileged) accounts handled?',
  help: 'Pick every one that applies. A password vault is software that stores and hands out administrator passwords. A local administrator account is the built-in admin login on each individual computer.',
  choices: c([
    ['separate_admin_accounts', 'Admins use a separate account for admin work, and a normal one for everyday email and browsing'],
    ['password_vault', 'A password vault manages the administrator accounts'],
    ['no_user_admin_rights', 'Ordinary users are not administrators on their own computers'],
    ['unique_local_admin', 'Each computer’s local administrator password is unique and complex'],
    ['none', 'None of these'],
  ]),
}

export const corvus_email_security_vendor: Question = {
  id: 'corvus_email_security_vendor', section: 'devices', type: 'text',
  label: 'Which email security product or service do you use (name)?',
  help: 'For example the filtering built into Microsoft 365 or Google Workspace, or a separate product such as a secure email gateway.',
}

export const corvus_data_access_controls: Question = {
  id: 'corvus_data_access_controls', section: 'data', type: 'multi',
  label: 'Which of these protect your sensitive data from people who should not see it?',
  help: 'Pick every one that applies. "Least privilege" means each person can reach only what their role needs. Segmentation means servers holding sensitive data sit on a separate part of the network.',
  choices: c([
    ['least_privilege', 'Role-based access: people get only what their job needs'],
    ['segmentation', 'Servers holding sensitive data are on a separate network segment'],
    ['mfa_sensitive', 'MFA is required for everyone who signs in to systems holding sensitive data'],
    ['none', 'None of these'],
  ]),
}

export const corvus_file_level_encryption: Question = {
  id: 'corvus_file_level_encryption', section: 'data', type: 'yesno',
  label: 'Are sensitive files encrypted individually (file-level encryption)?',
  help: 'File-level encryption protects each file on its own, so it stays unreadable even if it is copied off the computer or server. It is different from whole-disk encryption, which protects a device only while it is switched off.',
}

export const corvus_mdr_name: Question = {
  id: 'corvus_mdr_name', section: 'devices', type: 'text',
  label: 'Name of your managed detection and response (MDR) provider, if you use one',
  help: 'MDR is a service where an outside team watches your computers for attacks around the clock and responds.',
}

/** Also reused by RT Specialty Connector v1.12 (multimedia rights question). */
export const corvus_media_rights: Question = {
  id: 'corvus_media_rights', section: 'people', type: 'yesno_na',
  label: 'When you publish images, music, video or text made by others, do you always get the rights or permission first?',
  help: 'For example licences for stock photos or music, or written consent from people shown. "Not applicable" if you never publish material made by others.',
}
