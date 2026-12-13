import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const registry = read('../data/works.json');
const crosswalk = read('../data/hre/work-crosswalk.json');
test('HRE preserves legacy work identities and catalog targets', () => {
  assert.equal(crosswalk.protocol, 'hre/0.1');
  assert.match(crosswalk.source_id, /^sha256:[0-9a-f]{64}$/);
  assert.equal(crosswalk.works.length, 11);
  assert.equal(new Set(crosswalk.works.map(w => w.id)).size, 11);
  assert.equal(new Set(crosswalk.works.map(w => w.catalog_id)).size, 11);
  assert.equal(new Set(crosswalk.works.map(w => w.member)).size, 11);
  for (const row of crosswalk.works) {
    const hits = registry.filter(w => w.id === row.id);
    assert.equal(hits.length, 1, row.id);
    assert.equal(hits[0].title, row.title);
    assert.equal(hits[0].volume, row.volume);
    assert.match(row.member, /^index_split_\d+\.html$/);
  }
});
test('HRE cross-repo links remain draft and refer to existing work IDs', () => {
  for (const link of crosswalk.decision_links) {
    assert.ok(crosswalk.works.some(w => w.id === link.work_id));
    assert.equal(link.status, 'draft_link_only');
    assert.match(link.commit, /^[0-9a-f]{40}$/);
    assert.match(link.decision_id, /^D-\d{4}-\d{3}$/);
  }
});
