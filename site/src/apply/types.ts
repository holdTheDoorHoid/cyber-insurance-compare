// Shared types for the "Answer once" page.
//
// Vocabulary:
//   Question  - one thing we ask the visitor, in our own plain words (questions.ts, plus
//               form-specific extras declared inside a form's mapping file).
//   Answers   - what the visitor typed, keyed by question id. Lives only in this browser.
//   FormMap   - how one carrier form's PDF fields (and printed question numbers) relate to
//               our question ids (forms/*.ts).
//   Fill      - one rule saying how to put an answer into one PDF field.

export type SectionId =
  | 'basics' | 'data' | 'access' | 'devices' | 'backups' | 'people' | 'vendors' | 'history' | 'coverage'

export type AnswerType =
  | 'text'        // one line
  | 'textarea'    // several lines
  | 'yesno'       // Yes / No
  | 'yesno_na'    // Yes / No / Not applicable
  | 'yesno_unknown' // Yes / No / Don't know
  | 'choice'      // pick one of `choices`
  | 'multi'       // pick any of `choices`
  | 'number'      // whole number (counts)
  | 'currency'    // US dollars, whole dollars
  | 'percent'     // 0-100
  | 'date'        // YYYY-MM-DD (from <input type=date>)
  | 'year'        // four digits
  | 'email'
  | 'tel'
  | 'state'       // US state / territory code

export interface Choice { v: string; label: string }

/** Condition on one answer. Used for conditional questions and for checkbox rules. */
export type Cond =
  | { eq: string }                       // answer === value (for multi: array includes value)
  | { in: string[] }                     // answer is one of (for multi: any selected)
  | { has: string }                      // multi answer includes value
  | { range: [number | null, number | null] } // numeric answer within [min, max] (inclusive; null = open)
  | { answered: true }                   // any non-empty answer

export interface Question {
  id: string
  section: SectionId
  /** Plain-language question, our own words. */
  label: string
  /** Neutral explanation of terms. Never says what to answer (D-6). */
  help?: string
  type: AnswerType
  choices?: Choice[]
  /** Only ask when another answer matches. */
  showIf?: { q: string } & Cond
  placeholder?: string
}

export type AnswerValue = string | string[]
export type Answers = Record<string, AnswerValue | undefined>

/** How to turn an answer into text for a text field. */
export type TextFmt =
  | 'text'      // as typed
  | 'currency'  // 1250000 -> "1,250,000" (the form usually prints its own "$")
  | 'currency$' // 1250000 -> "$1,250,000"
  | 'number'    // 12000 -> "12,000"
  | 'int'       // 12000 -> "12000"
  | 'percent'   // 40 -> "40"
  | 'percent%'  // 40 -> "40%"
  | 'date'      // 2027-01-15 -> "01/15/2027"
  | 'year'      // 2027-01-15 or 1998 -> "1998"
  | 'yesno'     // yes -> "Yes", no -> "No", na -> "N/A", unknown -> "Unknown"
  | 'label'     // choice value(s) -> their label(s), joined with ", "

export type Fill =
  /** Text field (or dropdown with free text) gets one answer, formatted. */
  | { kind: 'text'; f: string; q: string; fmt?: TextFmt; prefix?: string; suffix?: string; when?: { q: string } & Cond }
  /** Text field gets several answers joined (e.g. "City, ST 12345"). Empty parts are skipped. */
  | { kind: 'join'; f: string; parts: Array<string | { q: string; fmt?: TextFmt }>; sep: string }
  /** Checkbox or radio field: choose the export ("on") state name from the answer.
   *  `map` is answer value -> state name; `rules` are tried in order (first match wins).
   *  If the answer matches nothing the field is set to Off. Unanswered: field untouched. */
  | { kind: 'state'; f: string; q: string; map?: Record<string, string>; rules?: Array<[Cond, string]> }
  /** Single checkbox: ticked when the condition holds, cleared when answered and it does not. */
  | { kind: 'check'; f: string; q: string; when: Cond; on?: string }
  /** Dropdown / list box: choose an option by answer (map) or rules; `fmt` passes text through. */
  | { kind: 'select'; f: string; q: string; map?: Record<string, string>; rules?: Array<[Cond, string]>; fmt?: TextFmt }
  /** Escape hatch for a field that depends on several answers (e.g. "weekly AND offline").
   *  `qs` must list every question `fn` reads. Return null to leave the field untouched.
   *  `out` says what the returned string is: text, a checkbox/radio state ('Off' to clear),
   *  or a dropdown option. */
  | { kind: 'compute'; f: string; qs: string[]; out: 'text' | 'state' | 'select'; fn: (get: (id: string) => AnswerValue | undefined) => string | null }

/** One line on the printable answer sheet: the form's own question number -> our question(s). */
export interface SheetItem {
  /** The number/label printed on the carrier form, e.g. "1a", "7(c)", "Header". */
  n: string
  q: string
  /** For a multi question shown as a yes/no line (e.g. "crypto?"): yes when this value is selected. */
  has?: string
  /** Extra words to show next to the line, our own (e.g. "over $25,000"). */
  note?: string
}

export interface Recognition {
  /** SHA-256 (hex) of known copies of the official PDF. */
  sha256: string[]
  /** Distinctive AcroForm field names. A dropped PDF that has at least `minMatch` (default 80%)
   *  of these is treated as this form even if its hash differs (e.g. a re-saved copy). */
  fieldSignature: string[]
  minMatch?: number
}

export interface FormMap {
  id: string
  carrier: string
  title: string
  formNumber: string
  edition: string
  kind: 'new_business' | 'renewal' | 'supplemental_mfa' | 'supplemental_ransomware' | 'supplemental_other'
  /** Where the visitor downloads the official PDF. Rendered as a plain <a href>; never fetched. */
  sourceUrl: string
  recognize: Recognition
  /** false = the PDF has no fillable fields (or cannot be edited); answer sheet only. */
  fillable: boolean
  /** Shown to the visitor when not fillable, in plain words. */
  notFillableReason?: string
  /** Number of fillable fields in the PDF (text, checkbox, radio, dropdown; not buttons or
   *  signature boxes), from research/pdf-fields. */
  totalFields: number
  /** Honest note about what we do not fill, shown in the UI. */
  coverageNote?: string
  fills: Fill[]
  sheet: SheetItem[]
  /** Questions only this form (or this carrier's forms) asks. Merged into the question set. */
  extraQuestions?: Question[]
}
