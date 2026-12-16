// Small builders that keep the per-form mapping files short and readable.
import type { Cond, Fill, SheetItem, TextFmt } from '../types'

/** Text field <- one answer. */
export const text = (f: string, q: string, fmt?: TextFmt): Fill => ({ kind: 'text', f, q, ...(fmt ? { fmt } : {}) })

/** Text field <- several answers joined. */
export const join = (f: string, parts: Array<string | { q: string; fmt?: TextFmt }>, sep = ', '): Fill => ({ kind: 'join', f, parts, sep })

/** "City, ST 12345" in one text field. */
export const cityStateZip = (f: string): Fill => ({
  kind: 'compute', f, qs: ['address_city', 'address_state', 'address_zip'], out: 'text',
  fn: get => {
    const city = String(get('address_city') ?? '').trim()
    const st = String(get('address_state') ?? '').trim()
    const zip = String(get('address_zip') ?? '').trim()
    const s = [city, [st, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    return s || null
  },
})

/** Full one-line address. */
export const fullAddress = (f: string): Fill => ({
  kind: 'compute', f, qs: ['address_street', 'address_city', 'address_state', 'address_zip'], out: 'text',
  fn: get => {
    const street = String(get('address_street') ?? '').trim()
    const city = String(get('address_city') ?? '').trim()
    const st = String(get('address_state') ?? '').trim()
    const zip = String(get('address_zip') ?? '').trim()
    const s = [street, city, [st, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    return s || null
  },
})

/**
 * One checkbox/radio field whose widgets carry different on-states for Yes / No / N/A.
 * `states` maps our answer values to the PDF's state names (read them from
 * research/pdf-fields/<file>.json -> onValues). Answers with no state (e.g. 'na' on a form without
 * an N/A box) clear the field.
 */
export const yn = (f: string, q: string, states: Partial<Record<'yes' | 'no' | 'na' | 'unknown', string>> = { yes: 'Yes', no: 'No' }): Fill =>
  ({ kind: 'state', f, q, map: states as Record<string, string> })

/** Same as `yn` for fields that also have an "N/A" widget. */
export const ynna = (f: string, q: string): Fill => yn(f, q, { yes: 'Yes', no: 'No', na: 'N/A' })

/** Separate Yes and No checkbox fields for one question. */
export const ynPair = (fYes: string, fNo: string, q: string, onYes = 'Yes', onNo = 'Yes'): Fill[] => [
  { kind: 'check', f: fYes, q, when: { eq: 'yes' }, on: onYes },
  { kind: 'check', f: fNo, q, when: { eq: 'no' }, on: onNo },
]

/** Single checkbox ticked when the condition holds. */
export const check = (f: string, q: string, when: Cond | string, on = 'Yes'): Fill =>
  ({ kind: 'check', f, q, when: typeof when === 'string' ? { eq: when } : when, on })

/** Radio/checkbox state chosen by rules (first match wins). */
export const state = (f: string, q: string, rules: Array<[Cond, string]>): Fill => ({ kind: 'state', f, q, rules })

/** Dropdown chosen from the answer via a value map. */
export const select = (f: string, q: string, map?: Record<string, string>, fmt?: TextFmt): Fill =>
  ({ kind: 'select', f, q, ...(map ? { map } : {}), ...(fmt ? { fmt } : {}) })

/** Answer-sheet line. */
export const s = (n: string, q: string, note?: string): SheetItem => ({ n, q, ...(note ? { note } : {}) })
/** Answer-sheet line for one option of a multi question shown as yes/no. */
export const sHas = (n: string, q: string, has: string, note?: string): SheetItem => ({ n, q, has, ...(note ? { note } : {}) })
