// tools/test-hash-target.mjs
// Unit tests for lib/hash-target.ts

import assert from 'node:assert/strict';
import {
  TECHNICAL_DETAILS_SECTION_IDS,
  extractHashId,
  shouldOpenPanelForHash,
} from '../lib/hash-target.ts';

console.log('Running Hash Target (lib/hash-target.ts) Test Suite...');

// 1. extractHashId
assert.equal(extractHashId(''), '');
assert.equal(extractHashId('#'), '');
assert.equal(extractHashId('#ai-usage'), 'ai-usage');
assert.equal(extractHashId('ai-usage'), 'ai-usage');
assert.equal(extractHashId(' #earth-engine-export '), 'earth-engine-export');

// 2. All documented technical detail anchors should open the panel
const expectedOpenHashes = [
  '#technical-details',
  '#radar-fundamentals',
  '#physical-mechanisms',
  '#accessibility',
  '#ai-usage',
  '#what-we-do-not-do',
  '#earth-engine-export',
];

for (const hash of expectedOpenHashes) {
  assert.equal(
    shouldOpenPanelForHash(hash, TECHNICAL_DETAILS_SECTION_IDS),
    true,
    `Expected ${hash} to open technical details panel`
  );
}

// 3. Unrelated or empty hashes must NOT open the panel
const unrelatedHashes = ['', '#', '#top', '#unknown-section', '#how-it-works'];
for (const hash of unrelatedHashes) {
  assert.equal(
    shouldOpenPanelForHash(hash, TECHNICAL_DETAILS_SECTION_IDS),
    false,
    `Expected ${hash} NOT to open technical details panel`
  );
}

console.log('✓ All hash target extraction and panel-open assertions passed!');
