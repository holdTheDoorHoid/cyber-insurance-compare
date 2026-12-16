// Questions and small fill builders shared by the two At-Bay forms (AB-CYB-APP and AB-CYB-RSA).
// Both forms import the SAME objects so registry.ts merges each extra once.
import type { AnswerValue, Choice, Fill, Question } from '../types'
import { QUESTIONS } from '../questions'

const c = (pairs: Array<[string, string]>): Choice[] => pairs.map(([v, label]) => ({ v, label }))
const arr = (v: AnswerValue | undefined): string[] => (v == null ? [] : Array.isArray(v) ? v : v.trim() ? [v] : [])
const str = (v: AnswerValue | undefined): string => (v == null || Array.isArray(v) ? '' : v.trim())

// ------------------------------------------------------------------ VPN
export const atbay_vpn_hosting: Question = {
  id: 'atbay_vpn_hosting', section: 'access', type: 'choice',
  label: 'Where does your VPN run?',
  help: 'A cloud (SaaS) VPN is run by the vendor on the internet; an on-premises VPN runs on equipment in your own office or data centre.',
  showIf: { q: 'remote_access_methods', has: 'vpn' },
  choices: c([['cloud', 'Only as a cloud service'], ['on_prem', 'Only on our own equipment (on-premises)'], ['hybrid', 'Some of each']]),
}

export const atbay_vpn_vendors: Question = {
  id: 'atbay_vpn_vendors', section: 'access', type: 'multi',
  label: 'Which VPN products do you use?',
  showIf: { q: 'remote_access_methods', has: 'vpn' },
  choices: c([
    ['barracuda_ssl', 'Barracuda SSL VPN'], ['check_point', 'Check Point firewall / VPN'], ['cisco_asa', 'Cisco ASA SSL VPN'],
    ['citrix_ssl', 'Citrix SSL VPN'], ['connectwise', 'ConnectWise VPN'], ['cyberoam', 'Cyberoam VPN'], ['fortinet', 'Fortinet VPN'],
    ['netmotion', 'NetMotion Mobility VPN'], ['openvpn', 'OpenVPN'], ['palo_alto_globalprotect', 'Palo Alto GlobalProtect'],
    ['pulse_ivanti_juniper', 'Pulse Connect / Ivanti / Juniper VPN'], ['rdweb', 'RDWeb / Remote Web Access'],
    ['sonicwall', 'SonicWall VPN'], ['sophos_cyberoam', 'Sophos Cyberoam appliance'], ['sophos_ssl', 'Sophos SSL VPN'],
    ['watchguard', 'WatchGuard VPN'], ['zyxel_ssl', 'Zyxel SSL VPN'], ['other', 'Other'],
  ]),
}

export const atbay_vpn_other: Question = {
  id: 'atbay_vpn_other', section: 'access', type: 'text',
  label: 'Other VPN product (vendor, make and model)',
  showIf: { q: 'atbay_vpn_vendors', has: 'other' },
}

/** Text field: the VPN products picked (labels) plus the "other" details. */
export const vpnDetails = (f: string): Fill => ({
  kind: 'compute', f, qs: ['atbay_vpn_vendors', 'atbay_vpn_other'], out: 'text',
  fn: get => {
    const picked = arr(get('atbay_vpn_vendors')).filter(v => v !== 'other')
      .map(v => atbay_vpn_vendors.choices!.find(x => x.v === v)?.label ?? v)
    const other = str(get('atbay_vpn_other'))
    const s = [...picked, other].filter(Boolean).join(', ')
    return s || null
  },
})

// ------------------------------------------------------------------ Endpoint (EDR) products
const edrQ = QUESTIONS.find(q => q.id === 'edr_vendor')!
const edrLabel = (v: string) => edrQ.choices!.find(x => x.v === v)?.label ?? v

/**
 * The "Other" box of an endpoint-product list plus its details line: ticked when the visitor
 * picked any product the form does not print (`listed` = our edr_vendor values that have their
 * own box on this form). The details line names those products and any "other" text.
 */
export const edrOther = (fBox: string, fText: string, listed: string[]): Fill[] => [
  {
    kind: 'compute', f: fBox, qs: ['edr_vendor'], out: 'state',
    fn: get => {
      const v = arr(get('edr_vendor'))
      if (!v.length) return null
      return v.some(x => !listed.includes(x)) ? 'Yes' : 'Off'
    },
  },
  {
    kind: 'compute', f: fText, qs: ['edr_vendor', 'edr_other'], out: 'text',
    fn: get => {
      const v = arr(get('edr_vendor'))
      const names = v.filter(x => !listed.includes(x) && x !== 'other').map(edrLabel)
      if (v.includes('other') && str(get('edr_other'))) names.push(str(get('edr_other')))
      const s = names.join(', ')
      return s || null
    },
  },
]
