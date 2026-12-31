# Daily page task — runbook

**Nothing is published by this task.** It prepares ONE page a day as a pull request.
Leandro sees the finished page on the preview link, in Mission Control → Páginas, and
approves it or asks for changes there. Merging the pull request is what publishes.

If you were told to publish directly (`create-blog-post.mjs --publish`, a push to `main`,
or running `daily-blog-post.yml`), stop: that flow ended on 2026-12-31.

## Steps

1. **Topic.** Use the next topic of the month's list Leandro approved in Mission Control.
   No approved list, or two pages already waiting for him: stop and say so.
2. **Check for overlap.** Read `published-log.md` and the live sitemap. If a page already
   targets the same search, improve that page instead of adding a new one.
3. **Research.** Use web search for every factual claim and keep the sources for the pull
   request. Never invent a rate, statistic, lender name, competitor price or review.
4. **Make the page**, on a branch `pagina/<slug>`:
   - **Blog post:** write `drafts/<slug>.json` per `BLOG-FRAMEWORK.md`, with
     `"publish_on_merge": true`. Render the cover (`covers/README.md`), save it as
     `public/blog-images/<slug>.png` and set `featured_image_url` to `/blog-images/<slug>.png`.
     Where the framework and `scripts/blog-rules.mjs` disagree, the script wins: no CTA block,
     no inline styles, no `<h1>` in `content` (the page adds them).
   - **Comparison, alternative, lead magnet, tool, guide or local page:** a React page with
     its own `<SEOHead>`, added to `src/App.tsx` and to `STATIC_ROUTES` in `prerender.js`.
     Comparisons state the date the competitor's facts were checked and link to the source.
     A lead magnet uses the site's existing form; the file must exist before approval.
5. **Check:** `node scripts/check-drafts.mjs` and `npm run build`.
6. **Open the pull request** to `main` and wait for `https://deploy-preview-<N>--truenorthbusinessloan.netlify.app/<path>/`
   to open with the new page. Look at it on a phone and a desktop width.
7. **Send it for approval** with the Mission Control `pagina-card` operation
   (mission-control repo, `paginas/README.md`).

## Changes requested
Work on the same branch and pull request, so the link stays the same. Then send the card
again with the new commit and one line saying what changed.

## Guardrails
- One page per run. Never merge your own pull request.
- Financial content: evergreen, factual, non-advisory. Cite sources for any hard number.
- If a step fails, stop and report. Never send a half-built page for approval.
