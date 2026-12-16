# Site data schema (`public/data/carriers.json`, `public/data/checklist.json`)

These two files are **generated**. Do not edit them by hand.

```
site/data-src/providers.json   <- edit this (hand-curated from research/carriers.json)
research/forms.json            <- which public application forms exist
research/question_bank.json    <- which forms ask which questions
        |
        |  npm run data   (site/scripts/build-data.mjs)
        v
site/public/data/carriers.json
site/public/data/checklist.json
        |
        |  npm test       (site/test/data.test.mjs checks the rules below)
```

The build script refuses to write anything if a source URL in `providers.json` does not
appear somewhere in `research/`. That stops a fact being given a source nobody researched.

## Rules the data must follow

These come from DECISIONS.md and are checked by `npm test`.

1. **Every fact has a source and a date.** A fact is either `null` (nothing published / not
   found) or an object with at least one source id in `src`, an `as_of` date and a `confidence`.
2. **No prices on providers (D-7).** No key named price, premium, cost, rate or quote anywhere
   inside a provider, and no price-like text ("premium", "per month", "/yr", "starting at").
   Market-level figures live only in `market_reports`.
3. **No recommendations (D-6).** No "best", "top pick", "recommended", stars, ranks.
   Providers are stored in alphabetical order.
4. **Referral slots stay empty (D-2).** Every provider has `referral_url`, normally `null`.
   If one is ever set it must be `https://` and come with a `referral_disclosure`, and the site
   must label it as a paid link.
5. **Unverified facts are marked.** `confidence: "low"` is shown on the site as "unverified".
   A low-confidence *provider* (`record_confidence: "low"`) is shown with a "limited information"
   badge. Facts the research itself called unverified, single-source or conflicting were either
   dropped or kept with `confidence: "low"` and an explanation in `detail`.

## `carriers.json`

```ts
{
  schema_version: 1,
  last_reviewed: "YYYY-MM-DD",
  labels: { types, how_to_buy, coverage_values, confidence },  // display text for enums
  coverages: [{ key, label, description }],                    // the 9 coverage chips, in order
  dropped: [{ name, reason }],                                 // research rows left out, and why
  providers: Provider[],
  market_reports: MarketReport[]
}
```

### Provider

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable slug, e.g. `at-bay`. |
| `name` | string | Display name. Sort key. |
| `full_name` | string | Legal / longer name. |
| `record_confidence` | `high` \| `medium` \| `low` | How much the research found overall. Default confidence for its facts. |
| `as_of` | date | When the research was done. |
| `note` | string \| null | A caveat about the whole record (shown on the detail panel). |
| `referral_url` | string \| null | Always `null` for now (D-2). Renders nothing when null. |
| `referral_disclosure` | string \| null | Required if `referral_url` is set. |
| `sources` | `{ id, url, label, kind }[]` | `kind` is `web` or `form` (a public application PDF). |
| `forms` | `{ form_id, title, form_number, edition, kind, url, source_id, apply_href }[]` | Public application forms from `research/forms.json`. `apply_href` is `apply.html#<form_id>`. |
| `facts` | object | See below. |

### Fact

```ts
type Fact<T> = null | {
  value: T | null,      // null inside a fact = "unclear", and detail says why (e.g. sources conflict)
  detail: string | null,
  src: string[],        // ids from provider.sources
  as_of: "YYYY-MM-DD",
  confidence: "high" | "medium" | "low"
}
```

The research recorded sources per provider, not per fact. Where the research notes tied a fact
to a page ("per the Corvus page", "May 2024 sell sheet") `src` points at that page. Otherwise
`src` lists the provider's sources that the fact plausibly came from.

| Fact key | Value type | Shown as |
|---|---|---|
| `types` | `("carrier" \| "mga" \| "broker")[]` | Type column, type filter |
| `paper` | string | "Insurer on the policy" |
| `am_best` | string, e.g. `"A-"` | AM Best rating (only when a source gave one) |
| `how_to_buy` | `"online" \| "agent_broker" \| "both" \| "partner"` | How to buy column + filter |
| `revenue_max_usd` | number \| `"no_cap"` | Largest business served; `"no_cap"` = any size. Revenue filter |
| `limit_max_usd` | number | Largest policy limit mentioned. Limit filter |
| `products` | string[] | Product names |
| `coverages` | `{ [coverageKey]: Fact<"yes" \| "optional" \| "no"> }` | Chips. `null` = not published |
| `other_coverages` | string[] | Other coverages the source lists |
| `exclusions` | string | Notable exclusions / industries not written |
| `security_requirements` | string | Only requirements the provider publishes |
| `services` | string | Included services (scanning, incident response, training) |
| `retentions` | string | Retention / deductible structure (no prices) |
| `corporate` | string | Ownership and recent corporate changes |
| `application_topics` | string[] | Generated: checklist topics their public forms ask about |

Coverage keys: `breach_response`, `business_interruption`, `ransomware`,
`ftf_social_engineering`, `regulatory`, `pci`, `media`, `contingent_bi`, `bricking`.

`"yes"` means the provider's material lists it. `"optional"` means it is offered by
endorsement. `"no"` is used only when the source explicitly excludes it. Anything else is `null`
and shows as "Not published": it does **not** mean the policy lacks it.

### MarketReport

`{ id, publisher, title, period, as_of, figures: [{label, value}], caveat, sources: [{url, label}] }`.
Market-level only, shown in the "What published reports say about cost" section.

## `checklist.json`

```ts
{
  schema_version: 1,
  as_of: "YYYY-MM-DD",
  sources_reviewed: number,      // organisations whose public forms were reviewed
  forms_reviewed: number,
  sources: string[],
  note: string,
  items: [{ key, label, description, count, asked_by: string[], fields: string[] }],
  forms: [{ id, source, title, form_number, edition, url }]
}
```

`count` is how many of `sources_reviewed` ask about the topic on at least one form. `fields`
lists the `research/question_bank.json` field ids grouped under the topic.
