// Types for public/data/carriers.json. See SCHEMA.md in this folder.

export type Confidence = 'high' | 'medium' | 'low'
export type ProviderType = 'carrier' | 'mga' | 'broker'
export type HowToBuy = 'online' | 'agent_broker' | 'both' | 'partner'
export type CoverageValue = 'yes' | 'optional' | 'no'
export type CoverageKey =
  | 'breach_response' | 'business_interruption' | 'ransomware' | 'ftf_social_engineering'
  | 'regulatory' | 'pci' | 'media' | 'contingent_bi' | 'bricking'

export interface FactOf<T> {
  value: T | null
  detail: string | null
  src: string[]
  as_of: string
  confidence: Confidence
}
export type Fact<T> = FactOf<T> | null

export interface Source { id: string; url: string; label: string; kind: 'web' | 'form' }

export interface FormRef {
  form_id: string; title: string; form_number: string; edition: string; kind: string
  url: string; source_id: string; apply_href: string
}

export interface Facts {
  types?: Fact<ProviderType[]>
  paper?: Fact<string>
  am_best?: Fact<string>
  how_to_buy?: Fact<HowToBuy>
  revenue_max_usd?: Fact<number | 'no_cap'>
  limit_max_usd?: Fact<number>
  products?: Fact<string[]>
  coverages: Record<CoverageKey, Fact<CoverageValue>>
  other_coverages?: Fact<string[]>
  exclusions?: Fact<string>
  security_requirements?: Fact<string>
  services?: Fact<string>
  retentions?: Fact<string>
  corporate?: Fact<string>
  application_topics?: Fact<string[]>
}

export interface Provider {
  id: string
  name: string
  full_name: string
  record_confidence: Confidence
  as_of: string
  note: string | null
  referral_url: string | null
  referral_disclosure: string | null
  sources: Source[]
  forms: FormRef[]
  facts: Facts
}

export interface MarketReport {
  id: string; publisher: string; title: string; period: string; as_of: string
  figures: { label: string; value: string }[]
  caveat: string
  sources: { url: string; label: string }[]
}

export interface Dataset {
  schema_version: number
  last_reviewed: string
  labels: {
    types: Record<ProviderType, string>
    how_to_buy: Record<HowToBuy, string>
    coverage_values: Record<CoverageValue, string>
    confidence: Record<Confidence, string>
  }
  coverages: { key: CoverageKey; label: string; description: string }[]
  dropped: { name: string; reason: string }[]
  providers: Provider[]
  market_reports: MarketReport[]
}
