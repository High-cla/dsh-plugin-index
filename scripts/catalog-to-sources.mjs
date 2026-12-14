#!/usr/bin/env node

import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const CATALOG_URL = 'https://api.dsh-plugin.org/plugins.zh.json'

function repositoryUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  let text = value.trim()
  if (/^[\w.-]+\/[\w.-]+$/u.test(text)) text = `https://github.com/${text}`
  else if (/^github\.com\//iu.test(text)) text = `https://${text}`

  let url
  try {
    url = new URL(text)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '' || url.search !== '' || url.hash !== '') return null
  url.pathname = url.pathname.replace(/\/+$/u, '').replace(/\.git$/iu, '')
  if (url.pathname.split('/').filter(Boolean).length < 2) return null
  return url.href
}

export function sourceListFromCatalog(items) {
  if (!Array.isArray(items)) throw new TypeError('Catalog response must be an array')

  const sources = new Set()
  for (const item of items) {
    if (item === null || typeof item !== 'object' || item.wi === false || item.mi === true) continue

    const source = item.r
    const npmPackage = source !== null && typeof source === 'object' ? source.npmPackage : undefined
    if (typeof npmPackage === 'string' && npmPackage.trim() !== '') {
      sources.add(npmPackage.trim())
      continue
    }

    const repo = typeof source === 'string'
      ? source
      : source !== null && typeof source === 'object' ? source.repo : undefined
    const url = repositoryUrl(repo)
    if (url !== null) sources.add(url)
  }

  return [...sources].join('\n') + '\n'
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outputPath = process.argv[2]
  if (outputPath === undefined) throw new Error('Usage: catalog-to-sources.mjs <output-file>')

  const response = await fetch(CATALOG_URL, { signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`Catalog request failed: HTTP ${response.status}`)
  const sources = sourceListFromCatalog(await response.json())
  if (sources.trim() === '') throw new Error('Catalog produced no installable sources')
  await writeFile(outputPath, sources, 'utf8')
}
