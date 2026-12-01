# GSC Recovery Plan: Why Google Isn't Indexing Toolblip

Written 2026-08-04. Based on live GSC API queries, a read of the actual routing/sitemap/metadata code, and Google's own Search Central docs (linked inline).

## Diagnosis (what's actually true, verified, not guessed)

**Not the problem:**
- `robots.txt` is fully open (`Allow: /`), not blocking anything.
- No site-wide `noindex` header or meta tag (checked `next.config.mjs` headers and `app/layout.tsx`).
- Canonical tag, Open Graph tags, and Twitter Card meta are already correctly generated for every canonical tool page (`app/tools/[slug]/page.tsx:125-153`). Nothing to add here.
- FAQPage JSON-LD structured data is real and does render (`components/v2/FaqSection.tsx:8-16`).
- Per-tool body copy (`data/tool-content.ts`) is genuinely unique, not templated, across the ~800 tools that have it.
- The homepage itself IS indexed ("Submitted and indexed", last crawled 2026-08-02), so the pipeline works end to end. This is not a global crawling failure.

**The real problem, evidenced:**

1. **The FAQ block on ~95% of tool pages is templated boilerplate.** `lib/faq.ts` generates 8 FAQ entries per tool from fixed sentence templates with only `${tool.name}` swapped in ("Is the {name} free to use?", "Does the {name} work on mobile devices?", etc.), and only 37 of 800 tools (`OVERRIDES` in `lib/faq.ts`) have hand-written FAQs. This means roughly 763 pages ship near-identical FAQ text and near-identical FAQPage JSON-LD, differing by tool name only. Google named this exact pattern **"scaled content abuse"** as one of three new spam policies added in 2026 ([Spam Policies for Google Search](https://developers.google.com/search/docs/essentials/spam-policies)): "creating many pages where the content makes little or no sense... [or] provides little to no value to users, no matter how it's created." A brand-new domain with 800 pages that all share a templated content block is exactly the shape that policy is built to catch.

2. **Zero real backlinks / zero domain trust.** Per `docs/backlink-progress.json`, only 2 of 30 planned backlink sources are actually live (GitHub README, GitHub Pages), both low-signal link types. Per Google's own guidance: "The most common reason that a site is not indexed is because it's just too new" ([Crawl Budget Management for Large Sites](https://developers.google.com/search/docs/advanced/crawling/large-site-managing-crawl-budget)). With ~800 pages submitted at once and no external signal that the domain is legitimate, Google has no reason to prioritize crawling past the homepage.

3. **Sitemap `lastmod` is fake.** `app/sitemap.ts` sets `lastModified: new Date()` for every tool page and every static page, on every build. That means every single one of the 800 tool URLs reports the exact same "last modified" timestamp, refreshed every deploy, regardless of whether the underlying content actually changed. This is a weak-to-negative freshness signal, and it also matches what your earlier crawl showed (bulk-identical `<lastmod>` values across nearly all tool URLs).

4. **792 legacy/alias slugs 307-redirect instead of 308-redirect.** `app/tools/[slug]/page.tsx:157-158` resolves aliases via `TOOL_SLUG_ALIASES` (`data/tools.ts`, 792 entries) and `REDIRECTS` (`app/tools/[slug]/page.tsx:28`, ~90 entries) and sends them through `redirect()` from `next/navigation`, which defaults to a 307 (temporary) redirect on Next 16. A temporary redirect tells Google "this might change back," so it won't confidently fold any authority into the canonical URL. These aliases are correctly excluded from the sitemap already, so this isn't a crawl-budget issue, just a missed-signal one for any alias URL Google does discover (old backlinks, GSC-indexed legacy URLs, etc).

**Open discrepancies, not yet reconciled (flagging honestly rather than guessing):**
- Your stated 42 impressions/28 days vs. my direct GSC `searchanalytics().query()` pull, which summed to 88 across the 11 pages with any impressions. Likely a different date window; not investigated further since the conclusion (near-zero, 0 clicks) is the same either way.
- GSC's `sitemaps().list()` reports 927 URLs submitted; the live `sitemap.xml` and the current codebase (800 tools + 56 blog posts + 11 static = 867) don't match either number exactly. Sitemap counts drift with each deploy as tools/posts are added; not a sign of a technical bug, just don't treat either number as precise.

---

## Quick wins (today)

1. **Fix `app/sitemap.ts` `lastModified`.** Use each tool's real last-changed date if you track one, or at minimum stop regenerating `new Date()` on every build for pages that didn't change, hardcode a fixed date per tool (e.g. its creation date) so the sitemap stops looking like a mass every-24-hours regeneration. Same for blog posts (already correct, uses `post.date`) and static pages (fine to leave, they're low priority anyway).
2. **Switch `redirect()` to `permanentRedirect()`** in `app/tools/[slug]/page.tsx:1` (import) and `:158` (call site), so the ~880 alias slugs return 308 instead of 307. One-line-import + one-word change.
3. **Manually request indexing via GSC UI** (Search Console → URL Inspection → paste URL → Request Indexing) for the 10 real tool pages that already have impressions: `ai-twitter-generator`, `code-to-diagram-generator`, `color-picker-handy`, `css-to-scss`, `favicon-generator-new`, `jpg-to-tiff`, `mov-to-wav`, `regex-visual-builder`, `security-headers-generator`, `serp-preview-complete`. This is rate-limited (~10-12 URLs/day) and manual, there is no working general-purpose Indexing API for ordinary pages (Google restricts that API to JobPosting/BroadcastEvent markup), so don't waste time scripting around that.
4. **Confirm `NEXT_PUBLIC_APP_URL` is actually set to `https://toolblip.com` in the Railway production environment.** `app/layout.tsx:44` falls back to that value for `metadataBase`; if the env var is unset or wrong in prod, every relative OG image URL resolves against the wrong origin.
5. **Do not submit to any directory or create any public listing without a review pass.** See Directory Submission Targets below. Today's actionable step there is just picking which ones to actually do this week, not mass-submitting.

## Medium-term (this week)

1. **Replace the templated FAQ block.** Don't delete it (FAQPage structured data plus real Q&A is genuinely useful for both users and rich results). Instead, replace `templateFaqs()` in `lib/faq.ts` with real per-tool FAQs. You already have the pattern (37 tools in `OVERRIDES`); the fastest path is generating tool-specific FAQs the same way `data/tool-content.ts` descriptions were written (they're genuinely unique per tool, so that process clearly already exists) rather than the category-template fallback. Prioritize the ~763 template-only tools by whichever categories are largest first.
2. **Ship the 2026-08-04 blog post already written** (`src/content/blog/2026-08-04-resize-image-for-social-media-dimensions.md`) and keep the nightly SEO pipeline (`scripts/seo-pipeline.sh`) running. Original blog content with real internal tool links is a genuine quality signal that templated tool pages don't have, and it's already working infrastructure.
3. **Internal linking pass.** Every blog post should link to 2+ tools (already a stated rule in `scripts/generate-prompt.py`); make sure tool pages also link back to relevant blog posts. Check whether `RelatedBlogPosts` (imported in `app/tools/[slug]/page.tsx:12`) is actually populated for most tools or empty for most of them, since an empty related-content block on 800 pages is another version of finding #1.
4. **Start the "quick win tier" of `docs/backlink-opportunities.md`** that don't require new account signups: submit the existing GitHub Pages site and blog posts to Hacker News (Show HN), submit to SaaSHub, AlternativeTo, BetaList, Uneed, Alternative Me, PeerPush, TinyLaunch, Tiny Startup, SideProjectors, Indie Page. These are listed as "pending" (not blocked) in `docs/backlink-progress.json`. Do these as real, individually-reviewed submissions (accurate descriptions, real screenshots), not identical copy-pasted blurbs across all 11. Submitting near-identical boilerplate to a dozen directories in one day reproduces exactly the "scaled/low-value content" pattern that's already hurting indexing, just off-site instead of on-site.
5. **Unblock the account-gated backlink sources.** `docs/backlink-progress.json` lists Medium, Substack, Pixabay, and SourceForge as "blocked" purely because they need a real human-verified email signup. This needs you (or whoever owns the Toolblip email/social accounts), not another automated pass. 15 minutes of manual signup unlocks 4 DR90+ sources.

## Long-term (this month)

1. **Product Hunt launch.** Schedule this deliberately (Tuesday-Thursday, prepped assets, a real founder account with some history) rather than as a same-day drive-by. A weak/rushed PH launch is a one-time opportunity and the community penalizes anything that reads as low-effort.
2. **Re-crawl and re-evaluate after the FAQ fix ships and gets ~2-3 weeks of exposure.** Google's own docs put initial crawling at "a few days to a few weeks" for a new site (verify indexing progress via GSC's Page Indexing report weekly, not daily; nothing changes that fast).
3. **Chrome Web Store extension.** Wrap your single highest-traffic tool (based on the impression data, likely the color/regex/diagram tools) as a small Chrome extension linking back to the full site. $5 one-time fee, DR 99, and it's a genuinely different distribution channel, not just another backlink.
4. **Forbes / press pitch and TrustRadius reviews.** Both already flagged "High effort" / "blocked" in the existing backlink doc; realistic to start the outreach this month even if it lands next month.
5. **Reduce reliance on the alias-slug net.** 792 aliases plus ~90 more `REDIRECTS` entries (`data/tools.ts`, `app/tools/[slug]/page.tsx:28-123`) is a lot of surface area for search-variant slugs that were guessed at rather than earned from real query data. Once GSC data accumulates post-indexing, prune aliases that get zero real query traffic and keep the ones GSC confirms people actually search for (the existing "High-impression SEO aliases from GSC" comment block at `page.tsx:36` shows this is already the intended workflow; it just needs real data to run it on, which doesn't exist yet because nothing's indexed).

## Specific technical fixes (code-level, exact locations)

| # | File | Line(s) | Fix |
|---|------|---------|-----|
| 1 | `app/sitemap.ts` | `toolPages` map, `lastModified: new Date()` | Use a real per-tool date, not build time |
| 2 | `app/tools/[slug]/page.tsx` | `1` (import), `158` (call) | `redirect` → `permanentRedirect` from `next/navigation` |
| 3 | `lib/faq.ts` | `templateFaqs()`, ~145-192 | Replace boilerplate fallback with real per-tool FAQs for the 763 tools without an `OVERRIDES` entry |
| 4 | Railway prod env | `NEXT_PUBLIC_APP_URL` | Confirm it's set to `https://toolblip.com` (affects `metadataBase` in `app/layout.tsx:44`) |
| 5 | `app/tools/[slug]/page.tsx` | `RelatedBlogPosts` usage, line 12 area | Verify it's non-empty for most tools, not just the ones with a matching blog post |

Not a fix, just confirmed fine and worth not re-touching: canonical tags, OG tags, Twitter cards, FAQPage JSON-LD, robots.txt, and per-tool body copy are all already correct.

## Backlink strategy

Build on `docs/backlink-opportunities.md` and `docs/backlink-progress.json` rather than starting over. That list is already prioritized by Domain Rating and has real status tracking. Current state: 2/30 done, 19 pending (no blocker), 8 blocked (need manual account signup), 1 in progress.

Order of operations:
1. This week: clear the 19 "pending, no blocker" entries, written individually per platform, not templated.
2. This week: manually unblock Medium, Substack, Pixabay, SourceForge (just needs a human to do the signup once).
3. This month: Product Hunt (scheduled, not rushed), Chrome Web Store extension, TrustRadius reviews, Forbes/press pitch.
4. Ongoing: every new blog post is itself a backlink-shaped asset. Cross-post to Medium (canonical link back) and Substack once those are unblocked, per the existing plan in `docs/backlink-opportunities.md`.

Avoid: any bulk/automated directory-submission tool that spins up dozens of low-quality listings at once. Given the current diagnosis (scaled/templated content is a live risk factor), anything that looks like automated link building at scale right now is the wrong signal to send while you're trying to convince Google this domain isn't a content farm.

## Directory submission targets

Pulled directly from the existing prioritized list in `docs/backlink-opportunities.md`, status per `docs/backlink-progress.json`:

**Already live:** GitHub (README), GitHub Pages (toolblip.github.io)

**Do this week (pending, no signup blocker):** Gumroad, Pinterest, Imgur, Flickr, Hacker News (Show HN), SaaSHub, AlternativeTo, BetaList, Uneed, Alternative Me, Privacy Tools, TinyLaunch, SideProjectors, Tiny Startup, PeerPush, TrustMRR, Indie Page

**Needs a human to do the account signup once, then can be maintained:** Medium (DR 94), Substack (DR 94), Pixabay (DR 92), SourceForge (DR 92)

**This month, needs real prep:** Chrome Web Store ($5, DR 99), Product Hunt (DR 91, scheduled launch), Indie Hackers (DR 81, building-in-public post), TrustRadius (DR 84, needs real reviews), YourStory (DR 85, founder pitch)

**Longer-shot, high effort:** Forbes (DR 94, editorial pitch, needs a real news hook; "we fixed our own indexing crisis" could plausibly be that hook once this plan actually produces results)
