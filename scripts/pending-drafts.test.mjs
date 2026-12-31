import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isPreviewBuild, mergeDrafts, pendingDrafts, previewPosts, toPreviewPost } from './pending-drafts.mjs';
import { checkPost } from './blog-rules.mjs';

test('drafts are only visible on pull request previews', () => {
  assert.equal(isPreviewBuild({ CONTEXT: 'deploy-preview' }), true);
  for (const CONTEXT of ['production', 'branch-deploy', undefined]) assert.equal(isPreviewBuild({ CONTEXT }), false);
});
test('only flagged drafts are pending', () => {
  const dir = mkdtempSync(join(tmpdir(), 'drafts-'));
  const put = (f, o) => writeFileSync(join(dir, f), JSON.stringify(o));
  put('old.json', { slug: 'old', status: 'draft' });
  put('done.json', { slug: 'done', publish_on_merge: false });
  put('new.json', { slug: 'new', publish_on_merge: true });
  put('new.cover.json', { slug: 'new', publish_on_merge: true });
  assert.deepEqual(pendingDrafts(dir).map((p) => p.file), ['new.json']);
  assert.deepEqual(previewPosts({ CONTEXT: 'deploy-preview' }, dir).map((p) => p.id), ['preview-new']);
  assert.deepEqual(previewPosts({ CONTEXT: 'production' }, dir), []);
});
test('a draft replaces the published version of the same post', () => {
  const d = toPreviewPost({ file: 'a.json', slug: 'a', title: 'New', publish_on_merge: true });
  assert.deepEqual(mergeDrafts([{ slug: 'a', title: 'Old' }, { slug: 'b' }], [d]).map((p) => p.title), ['New', undefined]);
  assert.ok(!('publish_on_merge' in d) && !('file' in d));
});
test('hard rules', () => {
  const ok = { slug: 'a', title: 't', content: '<p>x</p>', excerpt: 'e', meta_description: 'm', reading_time: 3 };
  assert.deepEqual(checkPost(ok).errors, []);
  assert.equal(checkPost({ ...ok, content: '<h1>x</h1><p style="a">y</p>' }).errors.length, 2);
});
