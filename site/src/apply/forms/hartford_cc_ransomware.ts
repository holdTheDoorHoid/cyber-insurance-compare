// The Hartford - CyberChoice Supplemental Ransomware Application
// Form 20-GS-1070836 (footer, © November 2021); the stub's research listed it as "not shown".
// Field listing: research/pdf-fields/hartford-cyberchoice-ransomware-supplemental.json
//
// Fills 30 of 31 fields. Left blank on purpose: the insured's signature date ('r2-8'). (The
// signature box is a signature field and is not counted.)
//
// Every question is a dropdown ("Combo Box N"). Each one is filled from its own hfd_ choice
// question whose choices match the dropdown's options one-to-one, in the same order, so `select`
// maps every value. Option strings are copied exactly from the JSON, trailing spaces included.
// Our master questions (backup_frequency, rto_hours, phishing_training_frequency, ...) use
// different bands, so they are not reused here.
//
// The form prints no question numbers in Parts 1 and 3, so the answer sheet numbers Part 1 as
// 1.1-1.17 in printed order, uses the printed letters 2a-2d, and continues Part 2 as 2.5-2.9.
//
// 'r2-6' ("Insured:", next to "Title:") is filled with the signer's printed name and 'r2-7' with
// the signer's title; 'r2-9' (Agent/Broker Name) with the broker contact's name.
import type { FormMap, Question } from '../types'
import { s, select, text } from './helpers'

const hfd_email_filtering: Question = {
  id: 'hfd_email_filtering', section: 'devices', type: 'choice', label: "What kind of email filtering do you use against phishing?", help: "Spam filtering catches unwanted bulk mail. Malicious-code scanning checks attachments and links for malware.",
  choices: [
    { v: "none", label: "No email filtering" },
    { v: "spam", label: "Spam filtering only" },
    { v: "malicious_code", label: "Scanning for malicious code only" },
    { v: "both", label: "Both spam filtering and malicious-code scanning" },
  ],
}

const hfd_suspect_email_handling: Question = {
  id: 'hfd_suspect_email_handling', section: 'devices', type: 'choice', label: "What happens to an email suspected of carrying malicious code?", help: "A sandbox is an isolated test area where an attachment or link is opened first to see whether it is harmful.",
  choices: [
    { v: "quarantine", label: "It is held in quarantine" },
    { v: "sandbox", label: "It is tested in a sandbox" },
    { v: "user_alert", label: "The recipient is warned" },
    { v: "several", label: "More than one of these" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_email_auth: Question = {
  id: 'hfd_email_auth', section: 'devices', type: 'choice', label: "Which email sender-authentication standards are set up for your domain?", help: "SPF lists which servers may send email for your domain. DKIM adds a digital signature to outgoing mail. DMARC tells receiving servers what to do with mail that fails those checks. The form lets you pick only one line.",
  choices: [
    { v: "none", label: "None" },
    { v: "spf", label: "SPF" },
    { v: "dkim", label: "DKIM" },
    { v: "dmarc", label: "DMARC" },
    { v: "spf_dkim", label: "SPF and DKIM" },
  ],
}

const hfd_web_filtering: Question = {
  id: 'hfd_web_filtering', section: 'devices', type: 'choice', label: "What kind of web filtering do you use?", help: "Web filtering blocks risky or unwanted websites. Network-based filtering runs on the firewall or gateway, host-based on each computer, and DNS-based blocks bad website names when they are looked up.",
  choices: [
    { v: "none", label: "No web filtering" },
    { v: "network", label: "Network-based" },
    { v: "host", label: "Host-based (on each computer)" },
    { v: "dns", label: "DNS-based" },
  ],
}

const hfd_remote_access_type: Question = {
  id: 'hfd_remote_access_type', section: 'access', type: 'choice', label: "How do people mainly connect to your network from outside the office?", help: "RDP is Windows Remote Desktop. A VPN is an encrypted tunnel into the network. VDI is a virtual desktop hosted centrally. VNC is a screen-sharing remote control tool. Remote administration software includes tools like TeamViewer. The form allows one answer.",
  choices: [
    { v: "none", label: "No remote access" },
    { v: "rdp", label: "Remote Desktop (RDP)" },
    { v: "vpn", label: "VPN" },
    { v: "vdi", label: "Virtual desktop (VDI)" },
    { v: "vnc", label: "VNC" },
    { v: "remote_admin_software", label: "Remote administration software" },
  ],
}

const hfd_remote_access_auth: Question = {
  id: 'hfd_remote_access_auth', section: 'access', type: 'choice', label: "How do people prove who they are when connecting remotely?", help: "A strong password follows length and complexity rules. MFA adds a second step: SMS-based sends a text code; device- or app-based uses an authenticator app or a hardware key.",
  choices: [
    { v: "password", label: "User name and password" },
    { v: "strong_password", label: "User name and a strong password" },
    { v: "sms_mfa", label: "MFA by text message" },
    { v: "app_mfa", label: "MFA by an app or device" },
    { v: "no_remote_access", label: "No remote access" },
  ],
}

const hfd_rdp_protection: Question = {
  id: 'hfd_rdp_protection', section: 'access', type: 'choice', label: "How is Windows Remote Desktop (RDP) protected?", help: "An RDP gateway is a single protected entry point for remote desktop sessions. Network Level Authentication (NLA) makes users sign in before a session starts. IP allow-listing only accepts connections from approved addresses. The form allows one answer; \"see comments\" points to the comments box at the end.",
  choices: [
    { v: "disabled", label: "RDP is turned off completely" },
    { v: "not_internet_exposed", label: "RDP cannot be reached from the internet" },
    { v: "mfa", label: "RDP requires MFA" },
    { v: "behind_firewall", label: "RDP sits behind a firewall" },
    { v: "rdp_gateway", label: "An RDP gateway is used" },
    { v: "nla", label: "Network Level Authentication is on" },
    { v: "ip_allowlist", label: "Only approved IP addresses can connect" },
    { v: "none", label: "None of these" },
    { v: "see_comments", label: "Explained in the comments box" },
  ],
}

const hfd_o365_addons: Question = {
  id: 'hfd_o365_addons', section: 'access', type: 'choice', label: "Which Microsoft 365 (Office 365) security features do you use?", help: "ATP (Advanced Threat Protection, now Microsoft Defender for Office 365) adds link and attachment checking to email.",
  choices: [
    { v: "not_used", label: "We do not use Microsoft 365" },
    { v: "atp", label: "ATP only" },
    { v: "mfa", label: "MFA only" },
    { v: "atp_and_mfa", label: "Both ATP and MFA" },
    { v: "neither", label: "Neither" },
  ],
}

const hfd_phishing_training: Question = {
  id: 'hfd_phishing_training', section: 'people', type: 'choice', label: "How often do employees get anti-phishing training?",
  choices: [
    { v: "monthly", label: "Monthly" },
    { v: "quarterly", label: "Quarterly" },
    { v: "annually", label: "Once a year" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_network_access_control: Question = {
  id: 'hfd_network_access_control', section: 'access', type: 'choice', label: "How is access controlled across your network?", help: "\"Least privilege\" means people reach only what their role needs. Segregation means splitting the network into separate parts, logically or physically. Blocking unknown applications means programs that are not approved cannot read, write or change files.",
  choices: [
    { v: "open", label: "Everyone and every system can reach the whole network" },
    { v: "unknown_apps_blocked", label: "Unknown applications are blocked from reading, writing or changing" },
    { v: "least_privilege", label: "Least privilege" },
    { v: "segregation", label: "The network is segregated, logically or physically" },
    { v: "two_and_three", label: "Both unknown-application blocking and least privilege" },
    { v: "two_three_four", label: "Unknown-application blocking, least privilege and segregation" },
  ],
}

const hfd_privileged_access_control: Question = {
  id: 'hfd_privileged_access_control', section: 'access', type: 'choice', label: "How is administrator (privileged) access to data and applications controlled?", help: "A Privileged Access Management (PAM) application stores admin passwords centrally and controls and records their use.",
  choices: [
    { v: "password", label: "User name and password" },
    { v: "strong_password", label: "User name and a strong password" },
    { v: "sms_mfa", label: "MFA by text message" },
    { v: "app_mfa", label: "MFA by an app or device" },
    { v: "pam", label: "A privileged access management (PAM) application" },
    { v: "everyone_privileged", label: "All users have administrator access" },
  ],
}

const hfd_edr_product: Question = {
  id: 'hfd_edr_product', section: 'devices', type: 'choice', label: "Which EDR product do you use?", help: "EDR (endpoint detection and response) watches each computer for suspicious behaviour and can contain an attack. Pick the closest listed product, \"another EDR\" if yours is not listed, or \"no EDR\".",
  choices: [
    { v: "bitdefender", label: "Bitdefender GravityZone Ultra" },
    { v: "carbon_black", label: "Carbon Black EDR" },
    { v: "check_point", label: "Check Point SandBlast Agent" },
    { v: "cisco_amp", label: "Cisco AMP for Endpoints" },
    { v: "crowdstrike", label: "CrowdStrike Falcon" },
    { v: "cybereason", label: "Cybereason Defense Platform" },
    { v: "cylance", label: "CylancePROTECT" },
    { v: "cynet", label: "Cynet 360" },
    { v: "f_secure", label: "F-Secure Rapid Detection & Response" },
    { v: "kaspersky", label: "Kaspersky KATA" },
    { v: "malwarebytes", label: "Malwarebytes Endpoint Detection & Response" },
    { v: "mcafee", label: "McAfee MVISION" },
    { v: "defender", label: "Microsoft Defender ATP / for Endpoint" },
    { v: "cortex_xdr", label: "Palo Alto Cortex XDR" },
    { v: "panda", label: "Panda Adaptive Defense 360" },
    { v: "red_canary", label: "Red Canary" },
    { v: "sentinelone", label: "SentinelOne" },
    { v: "sophos", label: "Sophos Intercept X Advanced with EDR" },
    { v: "symantec", label: "Symantec EDR" },
    { v: "trend_micro", label: "Trend Micro MDR" },
    { v: "other", label: "Another EDR product" },
    { v: "none", label: "No EDR" },
  ],
}

const hfd_unsupported_systems: Question = {
  id: 'hfd_unsupported_systems', section: 'devices', type: 'choice', label: "Which best describes unsupported (end-of-life) software on your network?", help: "Unsupported or retired systems no longer get security updates from their maker. \"Segregated\" means kept on a separate, walled-off part of the network.",
  choices: [
    { v: "none", label: "No unsupported or retired systems or applications" },
    { v: "unsupported_os", label: "Unsupported operating system in use" },
    { v: "segregated_unsupported_os", label: "Unsupported operating system, kept segregated" },
    { v: "unsupported_security_app", label: "Unsupported security application" },
    { v: "unsupported_web_app", label: "Unsupported web application" },
  ],
}

const hfd_open_ports: Question = {
  id: 'hfd_open_ports', section: 'devices', type: 'choice', label: "How do you keep open network ports under control?", help: "Ports are numbered doors through which services accept connections from the internet. A port scan checks which doors are open.",
  choices: [
    { v: "closed", label: "All unneeded ports are closed" },
    { v: "continuous_scans", label: "Continuous scanning for open-port weaknesses" },
    { v: "quarterly_scans", label: "Quarterly scans" },
    { v: "annual_scans", label: "Yearly scans" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_msp_access: Question = {
  id: 'hfd_msp_access', section: 'vendors', type: 'choice', label: "How is your managed IT provider\u2019s (MSP\u2019s) access to your network controlled?", help: "Application allow-listing means only approved programs can run. A security assessment is a review of the provider\u2019s own security.",
  choices: [
    { v: "no_msp", label: "We do not use an MSP" },
    { v: "assessed", label: "We assess the MSP\u2019s security" },
    { v: "mfa", label: "MFA is required for MSP access" },
    { v: "allowlisting", label: "Application allow-listing" },
    { v: "several", label: "More than one of these" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_patching: Question = {
  id: 'hfd_patching', section: 'devices', type: 'choice', label: "Which best describes how you install software updates (patches)?",
  choices: [
    { v: "none", label: "No patching" },
    { v: "ad_hoc", label: "Patches installed now and then, no set process" },
    { v: "procedure", label: "A patch management procedure is in place" },
    { v: "critical_15_days", label: "Critical patches installed within 15 days of release" },
    { v: "automated", label: "Fully automated patching" },
  ],
}

const hfd_monitoring: Question = {
  id: 'hfd_monitoring', section: 'devices', type: 'choice', label: "How are security events monitored and logged?", help: "An MSSP is an outside firm that monitors security for you. A SOC (security operations centre) is a team that watches for attacks. A SIEM collects and analyses logs in one place. UBA (user behaviour analytics) spots unusual activity by accounts.",
  choices: [
    { v: "none", label: "No monitoring or logging" },
    { v: "mssp", label: "A managed security service provider (MSSP)" },
    { v: "soc", label: "Our own security operations centre (SOC)" },
    { v: "soc_siem", label: "Our own SOC using a SIEM" },
    { v: "soc_siem_uba", label: "Our own SOC using a SIEM and user behaviour analytics" },
  ],
}

const hfd_impact_time: Question = {
  id: 'hfd_impact_time', section: 'backups', type: 'choice', label: "If ransomware hit your core network and applications, how soon would day-to-day operations be affected?",
  choices: [
    { v: "immediately", label: "Right away" },
    { v: "h2", label: "About 2 hours" },
    { v: "h4", label: "About 4 hours" },
    { v: "h8", label: "About 8 hours" },
    { v: "h12", label: "About 12 hours" },
    { v: "h18", label: "About 18 hours" },
    { v: "h24", label: "About 24 hours" },
    { v: "h36", label: "About 36 hours" },
    { v: "h48", label: "About 48 hours" },
    { v: "h72", label: "About 72 hours" },
    { v: "over_72", label: "More than 72 hours" },
  ],
}

const hfd_recoverable_pct: Question = {
  id: 'hfd_recoverable_pct', section: 'backups', type: 'choice', label: "In that case, what share of the network could be restored from backup?",
  choices: [
    { v: "p0", label: "0%" },
    { v: "p10", label: "10%" },
    { v: "p20", label: "20%" },
    { v: "p30", label: "30%" },
    { v: "p40", label: "40%" },
    { v: "p50", label: "50%" },
    { v: "p60", label: "60%" },
    { v: "p70", label: "70%" },
    { v: "p80", label: "80%" },
    { v: "p90", label: "90%" },
    { v: "p100", label: "100%" },
  ],
}

const hfd_redundancy_pct: Question = {
  id: 'hfd_redundancy_pct', section: 'backups', type: 'choice', label: "How much of your network has redundancy (a standby that can take over)?", help: "Redundancy means duplicate systems or connections that keep things running if one fails.",
  choices: [
    { v: "p10", label: "10%" },
    { v: "p20", label: "20%" },
    { v: "p30", label: "30%" },
    { v: "p40", label: "40%" },
    { v: "p50", label: "50%" },
    { v: "p60", label: "60%" },
    { v: "p70", label: "70%" },
    { v: "p80", label: "80%" },
    { v: "p90", label: "90%" },
    { v: "p100", label: "100%" },
  ],
}

const hfd_restore_hours: Question = {
  id: 'hfd_restore_hours', section: 'backups', type: 'choice', label: "About how many hours would it take to get business operations back after such an attack?",
  choices: [
    { v: "immediately", label: "Right away" },
    { v: "h2", label: "About 2 hours" },
    { v: "h4", label: "About 4 hours" },
    { v: "h8", label: "About 8 hours" },
    { v: "h12", label: "About 12 hours" },
    { v: "h18", label: "About 18 hours" },
    { v: "h24", label: "About 24 hours" },
    { v: "h36", label: "About 36 hours" },
    { v: "h48", label: "About 48 hours" },
    { v: "h72", label: "About 72 hours" },
    { v: "over_72", label: "More than 72 hours" },
  ],
}

const hfd_backup_procedure: Question = {
  id: 'hfd_backup_procedure', section: 'backups', type: 'choice', label: "Which best describes your backup procedure?", help: "Offline backups are disconnected from the network; air-gapped means fully isolated. Immutable backups cannot be changed or deleted for a set time. The form allows one answer.",
  choices: [
    { v: "encrypted", label: "Encrypted backups" },
    { v: "immutable", label: "Immutable backups (cannot be changed or deleted for a set time)" },
    { v: "offline", label: "Offline backups" },
    { v: "air_gapped", label: "Air-gapped backups (fully cut off from the network)" },
    { v: "cloud_mfa", label: "Cloud backups protected by MFA" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_backup_frequency: Question = {
  id: 'hfd_backup_frequency', section: 'backups', type: 'choice', label: "How often are critical systems and data backed up?",
  choices: [
    { v: "hourly", label: "Hourly" },
    { v: "daily", label: "Daily" },
    { v: "twice_weekly", label: "Twice a week" },
    { v: "weekly", label: "Weekly" },
    { v: "twice_monthly", label: "Twice a month" },
    { v: "monthly", label: "Monthly" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_backup_storage: Question = {
  id: 'hfd_backup_storage', section: 'backups', type: 'choice', label: "Which best describes where and how backups are stored?", help: "The form allows one answer.",
  choices: [
    { v: "encrypted", label: "Encrypted backups" },
    { v: "immutable", label: "Immutable backups (cannot be changed or deleted for a set time)" },
    { v: "offline", label: "Offline backups" },
    { v: "air_gapped", label: "Air-gapped backups (fully cut off from the network)" },
    { v: "cloud_mfa", label: "Cloud backups protected by MFA" },
    { v: "none", label: "None of these" },
  ],
}

const hfd_failover_test: Question = {
  id: 'hfd_failover_test', section: 'backups', type: 'choice', label: "How often is switching over to standby systems and recovering tested?", help: "Fail-over is moving work to standby systems when the main ones fail.",
  choices: [
    { v: "no_procedure", label: "There is no recovery procedure" },
    { v: "weekly", label: "Weekly" },
    { v: "monthly", label: "Monthly" },
    { v: "quarterly", label: "Quarterly" },
    { v: "annually", label: "Once a year" },
    { v: "never", label: "Never tested" },
  ],
}

const hfd_dr_readiness: Question = {
  id: 'hfd_dr_readiness', section: 'backups', type: 'choice', label: "How far along is your disaster recovery planning?",
  choices: [
    { v: "none", label: "No disaster recovery plan" },
    { v: "developed", label: "A plan has been written" },
    { v: "tested", label: "The plan has been tested" },
    { v: "tested_improving", label: "The plan is tested and kept improving" },
  ],
}

const hfd_rsa_comments: Question = {
  id: 'hfd_rsa_comments', section: 'coverage', type: 'textarea',
  label: 'Anything to add or clarify about your ransomware protection or recovery (Hartford supplement)',
  help: 'Free text for the comments box at the end of the Hartford ransomware supplement, for example details behind any answer above.',
}

export const hartford_cc_ransomware: FormMap = {
  id: 'hartford_cc_ransomware',
  carrier: "The Hartford",
  title: "CyberChoice Supplemental Ransomware Application",
  formNumber: "20-GS-1070836",
  edition: "11/2021",
  kind: 'supplemental_ransomware',
  sourceUrl: "https://hig-res.cloudinary.com/image/upload/ransomware_supplemental_application.pdf",
  recognize: {
    sha256: ['288a9e05a830bc121126cff802f030ba03f8dcc370881a1d2f071fd9c484287e'],
    fieldSignature: ["Combo Box 1", "Combo Box 4", "Combo Box 7", "Combo Box 10", "Combo Box 13", "Combo Box 16", "Combo Box 21", "Combo Box 19"],
  },
  fillable: true,
  totalFields: 31,
  coverageNote: 'Signature and date are left for you.',
  fills: [
    select('Combo Box 1', 'hfd_email_filtering', { none: "1. No email filtering is deployed", spam: "2. Spam content filtering", malicious_code: "3. Malicious code scanning", both: "4. Both 2 & 3" }),
    select('Combo Box 2', 'hfd_suspect_email_handling', { quarantine: "1. Quarantined", sandbox: "2. Tested in a sandbox environment", user_alert: "3. End-user is alerted ", several: "4. Several of the above", none: "5. None of the above" }),
    select('Combo Box 3', 'hfd_email_auth', { none: "1. No authentication protocol is deployed", spf: "2. SPF", dkim: "3. DKIM", dmarc: "4. DMARC", spf_dkim: "5. SPF & DKIM" }),
    select('Combo Box 4', 'hfd_web_filtering', { none: "1. No web-filtering is deployed", network: "2. Network-based web filtering", host: "3. Host-based web filtering", dns: "4. DNS-based web filtering" }),
    select('Combo Box 5', 'hfd_remote_access_type', { none: "1. No remote access enabled", rdp: "2. RDP", vpn: "3. VPN", vdi: "4. VDI", vnc: "5. VNC", remote_admin_software: "6. Remote Administration Software" }),
    select('Combo Box 6', 'hfd_remote_access_auth', { password: "1. User ID and password", strong_password: "2. User ID and strong password", sms_mfa: "3. SMS based MFA", app_mfa: "4. Device or app based MFA", no_remote_access: "5. No remote access enabled" }),
    select('Combo Box 7', 'hfd_rdp_protection', { disabled: "1. RDP is completely disabled ", not_internet_exposed: "2. RDP is not exposed over the internet", mfa: "3. RDP requires MFA", behind_firewall: "4. RDP is behind a firewall", rdp_gateway: "5. RDP Gateway is deployed", nla: "6. Network Level Authentication is enabled", ip_allowlist: "7. IP whitelisting", none: "8. None of the above", see_comments: "9. See comments box" }),
    select('Combo Box 8', 'hfd_o365_addons', { not_used: "1. Office 365 is not used", atp: "2. Office 365 ATP is enabled", mfa: "3. Office 365 MFA is enabled", atp_and_mfa: "4. Both ATP and MFA enabled", neither: "5. Neither ATP and MFA enabled" }),
    select('Combo Box 9', 'hfd_phishing_training', { monthly: "1. Monthly", quarterly: "2. Quarterly", annually: "3. Annually", none: "4. None of the above" }),
    select('Combo Box 10', 'hfd_network_access_control', { open: "1. All users and systems can access the entire network", unknown_apps_blocked: "2. Read-write-modify privileges blocked for unknown applications", least_privilege: "3. Principle of least privilege ", segregation: "4. Logical or physical network segregation", two_and_three: "5. 2 and 3", two_three_four: "6. 2, 3 and 4" }),
    select('Combo Box 11', 'hfd_privileged_access_control', { password: "1. User ID and password", strong_password: "2. User ID and strong password", sms_mfa: "3. SMS based MFA", app_mfa: "4. Device or app based MFA", pam: "5. Privileged Access Management application", everyone_privileged: "6. All users have privileged access" }),
    select('Combo Box 12', 'hfd_edr_product', { bitdefender: "1. Bitdefender Gravityzone Ultra", carbon_black: "2. Carbon Black EDR", check_point: "3. Check Point Sandblast Agent", cisco_amp: "4. Cisco AMP for endpoints", crowdstrike: "5. CrowdStrike Falcon", cybereason: "6. Cybereason Defense Platform", cylance: "7. CylanceProtect", cynet: "8. Cynet360", f_secure: "9. F-Secure Rapid Decection & Response", kaspersky: "10. Kaspersky KATA", malwarebytes: "11. Malwarebytes Endpoint & Response", mcafee: "12. McAfee MVision", defender: "13. Microsoft Defender ATP", cortex_xdr: "14. Palo Alto Cortex XDR", panda: "15. Panda Adaptive Defense 360", red_canary: "16. Red Canary EDR", sentinelone: "17. SentinelOne", sophos: "18. Sophos Intercept X Advanced with EDR", symantec: "19. Symantec EDR", trend_micro: "20. Trend Micro MDR", other: "21. Another EDR solution is deployed", none: "22. No EDR solution is deployed" }),
    select('Combo Box 13', 'hfd_unsupported_systems', { none: "1. No unsupported or retired system or application", unsupported_os: "2. Unsupported operating system", segregated_unsupported_os: "3. Segregated unsupported operating system", unsupported_security_app: "4. Unsupported security application", unsupported_web_app: "5. Unsupported web application" }),
    select('Combo Box 14', 'hfd_open_ports', { closed: "1. All unnecessary ports are shut", continuous_scans: "2. Continuous scans for open port vulnerabilities", quarterly_scans: "3. Quarterly scans for open port vulnerabilities", annual_scans: "4. Annual scans for open port vulnerabilities", none: "5. None of the above" }),
    select('Combo Box 15', 'hfd_msp_access', { no_msp: "1. MSPs are not used", assessed: "2. Security assessment of MSPs", mfa: "3. MFA is required for MSP access", allowlisting: "4. Application whitelisting", several: "5. Several of the above", none: "6. None of the above" }),
    select('Combo Box 16', 'hfd_patching', { none: "1. No patching", ad_hoc: "2. Ad hoc patching", procedure: "3. Patch management procedure is in place", critical_15_days: "4. Critical patches installed within 15 days of release", automated: "5. Fully automated patching" }),
    select('Combo Box 17', 'hfd_monitoring', { none: "1. No monitoring or logging", mssp: "2. Managed security service provider", soc: "3. Inhouse SOC", soc_siem: "4. Inhouse SOC using SIEM", soc_siem_uba: "5. Inhouse SOC using SIEM and UBA" }),
    select('Combo Box 18', 'hfd_impact_time', { immediately: "Immediately", h2: "2 hours", h4: "4 hours", h8: "8 hours", h12: "12 hours", h18: "18 hours", h24: "24 hours ", h36: "36 hours", h48: "48 hours ", h72: "72 hours", over_72: "More than 72 hours" }),
    select('Combo Box 19', 'hfd_recoverable_pct', { p0: "0% ", p10: "10% ", p20: "20%", p30: "30%", p40: "40%", p50: "50%", p60: "60%", p70: "70%", p80: "80%", p90: "90%", p100: "100%" }),
    select('Combo Box 20', 'hfd_redundancy_pct', { p10: "10%", p20: "20%", p30: "30%", p40: "40%", p50: "50%", p60: "60%", p70: "70%", p80: "80%", p90: "90%", p100: "100%" }),
    select('Combo Box 21', 'hfd_restore_hours', { immediately: "Immediately", h2: "2 hours", h4: "4 hours", h8: "8 hours", h12: "12 hours", h18: "18 hours", h24: "24 hours ", h36: "36 hours", h48: "48 hours ", h72: "72 hours", over_72: "More than 72 hours" }),
    select('Combo Box 22', 'hfd_backup_procedure', { encrypted: "1. Encrypted backup", immutable: "2. Immutable backup", offline: "3. Offline backup", air_gapped: "4. Air-gapped backup", cloud_mfa: "5. Cloud backup with MFA", none: "6. None of the above" }),
    select('Combo Box 23', 'hfd_backup_frequency', { hourly: "1. Hourly ", daily: "2. Daily", twice_weekly: "3. Twice weekly", weekly: "4. Weekly", twice_monthly: "5. Twice monthly", monthly: "6. Monthly", none: "7. None of the above" }),
    select('Combo Box 24', 'hfd_backup_storage', { encrypted: "1. Encrypted backup", immutable: "2. Immutable backup", offline: "3. Offline backup", air_gapped: "4. Air-gapped backup", cloud_mfa: "5. Cloud backup with MFA", none: "6. None of the above" }),
    select('Combo Box 25', 'hfd_failover_test', { no_procedure: "1. No recovery procedure is in place", weekly: "2. Weekly", monthly: "3. Monthly", quarterly: "4. Quarterly", annually: "5. Annually", never: "6. Never" }),
    select('Combo Box 26', 'hfd_dr_readiness', { none: "1. No disaster recovery plan is in place", developed: "2. Disaster recovery plan has been developed", tested: "3. Disaster recovery plan has been tested", tested_improving: "4. Disaster recovery plan tested and continuously improving" }),
    text('r2-4', 'hfd_rsa_comments'),
    text('r2-6', 'signer_name'),
    text('r2-7', 'signer_title'),
    text('r2-9', 'broker_contact'),
  ],
  sheet: [
    s('1.1', 'hfd_email_filtering'), s('1.2', 'hfd_suspect_email_handling'), s('1.3', 'hfd_email_auth'),
    s('1.4', 'hfd_web_filtering'), s('1.5', 'hfd_remote_access_type'), s('1.6', 'hfd_remote_access_auth'),
    s('1.7', 'hfd_rdp_protection'), s('1.8', 'hfd_o365_addons'), s('1.9', 'hfd_phishing_training'),
    s('1.10', 'hfd_network_access_control'), s('1.11', 'hfd_privileged_access_control'), s('1.12', 'hfd_edr_product'),
    s('1.13', 'hfd_unsupported_systems'), s('1.14', 'hfd_open_ports'), s('1.15', 'hfd_msp_access'),
    s('1.16', 'hfd_patching'), s('1.17', 'hfd_monitoring'),
    s('2a', 'hfd_impact_time'), s('2b', 'hfd_recoverable_pct'), s('2c', 'hfd_redundancy_pct'), s('2d', 'hfd_restore_hours'),
    s('2.5', 'hfd_backup_procedure'), s('2.6', 'hfd_backup_frequency'), s('2.7', 'hfd_backup_storage'),
    s('2.8', 'hfd_failover_test'), s('2.9', 'hfd_dr_readiness'),
    s('3', 'hfd_rsa_comments'),
    s('Signature', 'signer_name', 'Insured'), s('Signature', 'signer_title'),
    s('Agent/Broker', 'broker_contact'),
  ],
  extraQuestions: [
    hfd_email_filtering, hfd_suspect_email_handling, hfd_email_auth, hfd_web_filtering, hfd_remote_access_type, hfd_remote_access_auth, hfd_rdp_protection, hfd_o365_addons, hfd_phishing_training, hfd_network_access_control, hfd_privileged_access_control, hfd_edr_product, hfd_unsupported_systems, hfd_open_ports, hfd_msp_access, hfd_patching, hfd_monitoring, hfd_impact_time, hfd_recoverable_pct, hfd_redundancy_pct, hfd_restore_hours, hfd_backup_procedure, hfd_backup_frequency, hfd_backup_storage, hfd_failover_test, hfd_dr_readiness, hfd_rsa_comments,
  ],
}
