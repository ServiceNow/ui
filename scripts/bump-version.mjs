#!/usr/bin/env node
/**
 * Bump the version across every workspace package that ships in lockstep.
 *
 *     pnpm bump 0.1.0
 *
 * Touches:
 *   - root package.json (workspace root)
 *   - packages/core, packages/react, packages/glide  (publishable)
 *   - playground                                      (private — kept aligned)
 *
 * Skips examples/ — that's a consumer of the library, not part of it.
 *
 * After running, do `pnpm install` once to refresh the lockfile so
 * `workspace:*` references resolve to the new versions.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const TARGETS = [
    'package.json',
    'packages/core/package.json',
    'packages/react/package.json',
    'packages/glide/package.json',
    'playground/package.json',
]

const newVersion = process.argv[2]
if (!newVersion) {
    console.error('Usage: pnpm bump <version>')
    console.error('   e.g. pnpm bump 0.1.0')
    process.exit(1)
}

if (!/^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?(?:\+[A-Za-z0-9.-]+)?$/.test(newVersion)) {
    console.error(`'${newVersion}' is not a valid semver string (e.g. 0.1.0, 1.2.3-rc.1).`)
    process.exit(1)
}

let changed = 0
for (const relPath of TARGETS) {
    const abs = resolve(root, relPath)
    const pkg = JSON.parse(readFileSync(abs, 'utf8'))
    const previous = pkg.version
    if (previous === newVersion) {
        console.log(`= ${relPath} already at ${newVersion}`)
        continue
    }
    pkg.version = newVersion
    writeFileSync(abs, JSON.stringify(pkg, null, 2) + '\n')
    console.log(`✓ ${relPath}  ${previous} → ${newVersion}`)
    changed++
}

if (changed === 0) {
    console.log('\nNo files changed.')
} else {
    console.log(`\n${changed} file${changed === 1 ? '' : 's'} updated.`)
    console.log('Run `pnpm install` to refresh the lockfile.')
}
