#!/usr/bin/env node
/**
 * Publishes the posts that were approved by merging their pull request.
 * Runs from .github/workflows/publish-approved.yml, on main only.
 *
 * For each draft with "publish_on_merge": true: upsert it as published (with
 * create-blog-post.mjs, which also updates the sitemap), log it, and set the
 * flag to false so it can never be published twice.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { pendingDrafts } from './pending-drafts.mjs';

for (const { file, slug, meta_keywords } of pendingDrafts()) {
  const path = `drafts/${file}`;
  execFileSync('node', ['scripts/create-blog-post.mjs', path, '--publish'], { stdio: 'inherit' });
  const raw = readFileSync(path, 'utf8');
  writeFileSync(path, raw.replace(/("publish_on_merge"\s*:\s*)true/, '$1false'));
  const today = new Date().toISOString().slice(0, 10);
  appendFileSync('blog-framework/published-log.md', `${today} | ${slug} | ${meta_keywords?.[0] || '-'} | published\n`);
}
