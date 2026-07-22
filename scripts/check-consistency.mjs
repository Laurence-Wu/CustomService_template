#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashContent } from './lib/duplicate-check.mjs';
import { findMissingHeaders } from './lib/headers-check.mjs';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const PROJECTS = ['templates/restaurant', 'templates/appointment-service', 'portfolio'];

// Files that are deliberately duplicated (not imported from a shared package — see README.md)
// and must be edited identically across all three projects.
const FROZEN_FILES = ['src/config/common.schema.ts', 'src/lib/format.ts'];

let failed = false;

console.log('Checking frozen duplicated files match (normalized SHA-256) across projects...\n');

for (const relFile of FROZEN_FILES) {
  const entries = PROJECTS.map((project) => {
    const fullPath = join(repoRoot, project, relFile);
    const content = readFileSync(fullPath, 'utf8');
    return { project, fullPath, hash: hashContent(content) };
  });

  const baseline = entries[0];
  const mismatches = entries.slice(1).filter((entry) => entry.hash !== baseline.hash);

  if (mismatches.length > 0) {
    failed = true;
    console.error(`DRIFT in "${relFile}":`);
    console.error(`  baseline: ${baseline.project} (${baseline.fullPath})`);
    for (const mismatch of mismatches) {
      console.error(`  MISMATCH: ${mismatch.project} (${mismatch.fullPath})`);
    }
    console.error('');
  } else {
    console.log(`OK  ${relFile} — identical across ${PROJECTS.length} projects.`);
  }
}

console.log('\nChecking each project\'s public/_headers has the required security header names...\n');

for (const project of PROJECTS) {
  const headersPath = join(repoRoot, project, 'public/_headers');
  const content = readFileSync(headersPath, 'utf8');
  const missing = findMissingHeaders(content);
  if (missing.length > 0) {
    failed = true;
    console.error(`MISSING in ${project}/public/_headers: ${missing.join(', ')}`);
  } else {
    console.log(`OK  ${project}/public/_headers — all required header names present.`);
  }
}

if (failed) {
  console.error(
    '\nFrozen files are intentionally duplicated (not a shared package) across templates/restaurant, ' +
      'templates/appointment-service, and portfolio — see README.md. Edit all three together, or ' +
      'revert the unintended change. Required security headers must be present in every project\'s ' +
      'public/_headers even though their CSP values legitimately differ.',
  );
  process.exit(1);
}

console.log('\nAll consistency checks passed.');
