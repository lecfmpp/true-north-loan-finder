#!/usr/bin/env node
/** Checks every post awaiting approval. Exit 1 = it must not be sent for approval. */
import { existsSync } from 'node:fs';
import { checkPost } from './blog-rules.mjs';
import { pendingDrafts } from './pending-drafts.mjs';

const errors = [];
const warnings = [];
const drafts = pendingDrafts();
for (const p of drafts) {
  const r = checkPost(p);
  errors.push(...r.errors);
  warnings.push(...r.warnings);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug || '')) errors.push(`${p.file}: slug is not kebab-case`);
  if (p.file !== `${p.slug}.json`) errors.push(`${p.file}: file name must be ${p.slug}.json`);
  const img = p.featured_image_url;
  if (!img) errors.push(`${p.slug}: no cover (featured_image_url)`);
  // A cover committed with the post is visible on the preview before publishing.
  else if (img.startsWith('/') && !existsSync(new URL(`../public${img}`, import.meta.url))) errors.push(`${p.slug}: cover ${img} is not in public/`);
}
console.log(`Checked ${drafts.length} post(s) awaiting approval.`);
for (const w of warnings) console.log(`::warning::${w}`);
for (const e of errors) console.log(`::error::${e}`);
if (errors.length) process.exit(1);
