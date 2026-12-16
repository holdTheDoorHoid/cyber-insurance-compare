// Validates public/data/carriers.json and checklist.json against the rules in
// src/compare/SCHEMA.md. Run with `npm test` (uses Node's built-in test runner).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data')
const data = JSON.parse(readFileSync(join(dataDir, 'carriers.json'), 'utf8'))
const checklist = JSON.parse(readFileSync(join(dataDir, 'checklist.json'), 'utf8'))

const ISO = /^\d{4}-\d{2}-\d{2}$/
const CONF = ['high', 'medium', 'low']
const FACT_KEYS = ['types', 'paper', 'am_best', 'how_to_buy', 'revenue_max_usd', 'limit_max_usd', 'products',
  'coverages', 'other_coverages', 'exclusions', 'security_requirements', 'services', 'retentions', 'corporate',
  'application_topics']
const COV_KEYS = ['breach_response', 'business_interruption', 'ransomware', 'ftf_social_engineering', 'regulatory',
  'pci', 'media', 'contingent_bi', 'bricking']

// D-7: nothing price-like on a provider. D-6: no steering words.
const PRICE_WORDS = ['price', 'prices', 'pricing', 'premium', 'premiums', 'cost', 'costs', 'rate', 'rates', 'quote', 'quotes']
const isPriceKey = (k) => k.toLowerCase().split(/[_-]/).some((w) => PRICE_WORDS.includes(w))
const PRICE_TEXT = /premium|per month|per year|\/mo\b|\/yr\b|\bstarting at\b|\bfrom \$\d+ ?(a|per)\b/i
const STEER_TEXT = /\b(best|top pick|recommend\w*|our pick|winner|ranked|#1|number one|stars?)\b/i

function* walk(node, path = '') {
  if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) yield* walk(node[i], `${path}[${i}]`) }
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) { yield [path ? `${path}.${k}` : k, k, v]; yield* walk(v, path ? `${path}.${k}` : k) }
}

function checkFact(p, where, fact) {
  if (fact === null) return
  assert.equal(typeof fact, 'object', `${where} must be an object or null`)
  assert.ok(Array.isArray(fact.src) && fact.src.length > 0, `${where} has no source`)
  const ids = new Set(p.sources.map((s) => s.id))
  for (const s of fact.src) assert.ok(ids.has(s), `${where} cites unknown source "${s}"`)
  assert.match(fact.as_of, ISO, `${where} as_of`)
  assert.ok(CONF.includes(fact.confidence), `${where} confidence`)
  assert.ok('value' in fact && 'detail' in fact, `${where} needs value and detail`)
  if (fact.value === null) assert.ok(fact.detail, `${where}: a null value needs a detail explaining why`)
}

test('top level', () => {
  assert.equal(data.schema_version, 1)
  assert.match(data.last_reviewed, ISO)
  assert.ok(data.providers.length > 10)
  assert.deepEqual(data.coverages.map((c) => c.key), COV_KEYS)
})

test('providers are alphabetical with unique ids', () => {
  const names = data.providers.map((p) => p.name)
  const sorted = [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  assert.deepEqual(names, sorted)
  assert.equal(new Set(data.providers.map((p) => p.id)).size, data.providers.length)
})

for (const p of data.providers) {
  test(`provider ${p.id}`, () => {
    assert.ok(p.name && p.full_name)
    assert.match(p.as_of, ISO)
    assert.ok(CONF.includes(p.record_confidence))
    assert.ok(p.sources.length > 0, 'needs sources')
    for (const s of p.sources) {
      assert.match(s.url, /^https:\/\//i, `source ${s.id} must be https`)
      assert.ok(s.label, `source ${s.id} needs a label`)
    }
    // D-2: referral slot exists, empty unless disclosed
    assert.ok('referral_url' in p)
    if (p.referral_url !== null) {
      assert.match(p.referral_url, /^https:\/\//)
      assert.ok(p.referral_disclosure, 'a referral link needs a disclosure')
    }
    for (const key of Object.keys(p.facts)) assert.ok(FACT_KEYS.includes(key), `unknown fact ${key}`)
    for (const [key, fact] of Object.entries(p.facts)) {
      if (key === 'coverages') {
        assert.deepEqual(Object.keys(fact), COV_KEYS)
        for (const [ck, cf] of Object.entries(fact)) {
          checkFact(p, `coverages.${ck}`, cf)
          if (cf) assert.ok(['yes', 'optional', 'no'].includes(cf.value), `coverage ${ck} value`)
        }
      } else checkFact(p, key, fact)
    }
    for (const f of p.forms) {
      assert.match(f.url, /^https:\/\//)
      assert.ok(p.sources.some((s) => s.id === f.source_id && s.url === f.url), 'form must be listed as a source')
    }
    for (const [path, key, value] of walk(p)) {
      assert.ok(!isPriceKey(key), `price-like key at ${path}`)
      if (typeof value === 'string' && !path.startsWith('sources') && !path.startsWith('forms')) {
        assert.ok(!PRICE_TEXT.test(value), `price-like text at ${path}: ${value}`)
        assert.ok(!STEER_TEXT.test(value.replace(/AM Best/g, '')), `recommendation-like text at ${path}: ${value}`)
      }
    }
    if (typeof p.facts.revenue_max_usd?.value === 'string') assert.equal(p.facts.revenue_max_usd.value, 'no_cap')
  })
}

test('market reports carry sources, dates and caveats', () => {
  assert.ok(data.market_reports.length > 0 && data.market_reports.length <= 6)
  for (const r of data.market_reports) {
    assert.match(r.as_of, ISO)
    assert.ok(r.caveat, `${r.id} needs a caveat`)
    assert.ok(r.sources.length > 0)
    for (const s of r.sources) assert.match(s.url, /^https:\/\//)
  }
})

test('checklist counts are consistent', () => {
  assert.ok(checklist.sources_reviewed > 0)
  for (const item of checklist.items) {
    assert.equal(item.count, item.asked_by.length)
    assert.ok(item.count <= checklist.sources_reviewed)
  }
  for (const f of checklist.forms) assert.match(f.url, /^https:\/\//)
})
