/**
 * The blog element standard, in one place. Used by check-blog-content.mjs
 * (published posts) and check-drafts.mjs (posts waiting in a pull request), so
 * a draft cannot pass review and then fail the check once it is live.
 */
const isText = (v) => typeof v === 'string' && v.trim() !== '';

export function checkPost(p) {
  const errors = [];
  const warnings = [];
  const c = String(p.content || '');
  const at = (msg) => `${p.slug}: ${msg}`;

  // --- hard rules: these are regressions, and each has bitten this project ---
  if (!isText(p.title)) errors.push(at('missing title'));
  if (!isText(c)) errors.push(at('missing content'));
  if (!isText(p.excerpt)) errors.push(at('missing excerpt (used on /blog cards and as meta fallback)'));
  if (!isText(p.meta_description)) errors.push(at('empty meta_description'));
  if (!Number.isInteger(p.reading_time) || p.reading_time <= 0) {
    errors.push(at(`reading_time is ${JSON.stringify(p.reading_time)}, expected a positive integer`));
  }
  // BlogPost.tsx renders its own CTA and its own <h1>; duplicates in content
  // produced two stacked CTA banners and two H1s on the page.
  if (/tn-cta|cta-button/i.test(c)) errors.push(at('contains a CTA block — the page already renders one'));
  if (/<h1[\s>]/i.test(c)) errors.push(at('contains an <h1> — the page already renders the title as H1'));
  // Inline styles fight the left-alignment rules and bypass the element standard.
  if (/\sstyle\s*=/i.test(c)) errors.push(at('inline style attributes — use the tn-* classes'));
  if (/<table/i.test(c) && !/tn-table-wrap/.test(c)) errors.push(at('a <table> is not wrapped in tn-table-wrap (overflows on mobile)'));

  // --- soft rules: worth seeing, not worth blocking ---
  if (isText(p.meta_title) && p.meta_title.length > 60) {
    warnings.push(at(`meta_title is ${p.meta_title.length} chars (Google truncates near 60)`));
  }
  if (isText(p.meta_description) && p.meta_description.length > 160) {
    warnings.push(at(`meta_description is ${p.meta_description.length} chars`));
  }
  if (/united states|north america/i.test(c)) {
    warnings.push(at('mentions the US / North America — intentional only where the regulation itself is American'));
  }
  if (!/class="tn-/.test(c)) warnings.push(at('uses none of the tn-* visual elements'));
  return { errors, warnings };
}
