# Toolblip TODO

## In Progress

### GSC Recovery (CRITICAL - Google not indexing site)
- [x] Run full GSC analysis (done - 11/1694 pages indexed, 0 clicks)
- [x] Research root cause (done - templated FAQ content flagged as scaled content abuse)
- [x] Fix app/sitemap.ts - use real per-tool dates instead of new Date()
- [x] Fix redirect() to permanentRedirect() for 308 redirects (committed 41f295d2)
- [ ] Manually request indexing for 10 pages with impressions via GSC UI
- [ ] Confirm NEXT_PUBLIC_APP_URL is set in Railway prod env
- [ ] Replace templated FAQ block with real per-tool FAQs (763 tools - CRITICAL)
- [ ] Ship existing blog post (2026-08-04-resize-image)
- [ ] Internal linking pass - tool pages link to blog posts
- [ ] Monitor indexing improvements after fixes

### Directory Submissions (this week)
- [ ] BetaList
- [ ] Crunchbase
- [ ] LinkedIn
- [ ] Pinterest
- [ ] Dev.to
- [ ] Gumroad, Imgur, Flickr
- [ ] Hacker News (Show HN)
- [ ] SaaSHub, AlternativeTo, Uneed
- [ ] Alternative Me, Privacy Tools, TinyLaunch
- [ ] SideProjectors, Tiny Startup, PeerPush
- [ ] TrustMRR, Indie Page
- [ ] SourceForge: Manual account creation required (email verification)

### Backlinks (this week)
- [ ] Medium (DR 94) - needs human signup
- [ ] Substack (DR 94) - needs human signup
- [ ] Pixabay (DR 92) - needs human signup
- [ ] Cross-post blog posts to Medium/Substack with canonical links

### Product Hunt Launch Prep
- [ ] Prepare Product Hunt page
- [ ] Create launch assets (screenshots, logo, tagline)
- [ ] Schedule launch (Tuesday-Thursday)
- [ ] Chrome Web Store extension ($5, DR 99)

---

## Waiting

### GSC URL Submission (daily quota)
- [x] Fix all 790 tool descriptions (DONE)
- [x] Submit 115 URLs to Google (DONE)
- [ ] Submit remaining 680+ URLs (daily quota resets)

---

## Completed

### API Health ✅
- [x] Endpoint works at api.toolblip.com/api/health (not /health)
- [x] All API endpoints verified working

### GSC Research ✅
- [x] Ran full GSC comprehensive analysis
- [x] Identified root cause: templated FAQ content = scaled content abuse
- [x] Found 4 technical issues (sitemap lastmod, redirects, noindex, env var)
- [x] Created recovery plan at docs/gsc-recovery-plan.md
- [x] Fixed sitemap lastmod (41f295d2)
- [x] Fixed redirects to 308 permanent (41f295d2)

### Tool Content Quality ✅
- [x] Generate unique descriptions for all 790 tools
- [x] Add code examples (2 per tool)
- [x] Add key features (4 per tool)
- [x] Create collapsible "More about {toolName}" section
- [x] Deploy to production
- [x] All 790 tools have genuinely unique content (0 template text)

### Tool UI/UX Enhancements ✅
- [x] A through E groups enhanced with tb-v2 design
- [x] Fake stubs replaced with real implementations
- [x] ~80+ tools enhanced with professional UX
- [ ] Remaining ~1,600 tools still basic (continuous improvement)
