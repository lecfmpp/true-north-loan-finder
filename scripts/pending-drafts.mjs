/**
 * Posts waiting for approval.
 *
 * A post is written as drafts/<slug>.json with "publish_on_merge": true, in its
 * own pull request. That flag has two effects and no others:
 *   - the pull request's deploy preview shows the post as a finished page;
 *   - merging the pull request publishes it (publish-approved.yml), which then
 *     sets the flag to false.
 * Older files in drafts/ carry no flag and are ignored.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DRAFTS = fileURLToPath(new URL('../drafts/', import.meta.url));

/** Netlify sets CONTEXT: "production" on main, "deploy-preview" on pull requests. */
export const isPreviewBuild = (env = process.env) => env.CONTEXT === 'deploy-preview';

export function pendingDrafts(dir = DRAFTS) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.cover.json'))
    .sort()
    .map((file) => ({ file, ...JSON.parse(readFileSync(join(dir, file), 'utf8')) }))
    .filter((p) => p.publish_on_merge === true);
}

/** Shape a draft like a blog_posts row, so the site renders it unchanged. */
export function toPreviewPost(p, now = new Date()) {
  const { file, publish_on_merge, ...post } = p;
  const at = now.toISOString();
  return { ...post, id: `preview-${post.slug}`, author: post.author || 'Leandro Campos', tags: post.tags || [], created_at: at, updated_at: at };
}

/** Drafts first; a draft replaces the published version of the same post. */
export const mergeDrafts = (rows, drafts) => [...drafts, ...rows.filter((r) => !drafts.some((d) => d.slug === r.slug))];

/** What this build may show: the pending posts on a preview, nothing in production. */
export const previewPosts = (env, dir) => (isPreviewBuild(env) ? pendingDrafts(dir).map((p) => toPreviewPost(p)) : []);
