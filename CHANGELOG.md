# Changelog

## v1.8.0 - 29 Dec 2026
- Web push on pactdraft.com (Firebase project pactdraft-push): opt-in card, "News alerts" in the footer, settings in `site.json` `push`.
- Social profile links added (schema sameAs) and Mastodon `rel=me`.

## v1.7.1 - 26 Dec 2026
- AdSense code is in the page head; ad requests stay paused until the cookie choice allows them.

## v1.7.0 - 26 Dec 2026
- "Reviewed by {reviewer}" on every article (`editorial` in site.json; a post with `reviewed: false` hides it), also in schema (`editor`, `reviewedBy`).
- Editorial Policy, About and Open Source pages describe the review before publication.
- Categories and sub-categories without articles are hidden from menus and lists.

## v1.6.0 - 25 Dec 2026
Site
- Reading bar is full at the end of the article; "Was this post helpful?" removed.
- Date with time in the visitor's time zone (UTC without JavaScript).
- MGID removed. AdSense, GA4 (G-4HQ6DKLKP7), Clarity and the cookie banner are set in `src/_data/site.json`.
- Pasted tracking snippets no longer break the consent script.
- One JSON-LD block per schema type on every page where it applies.
- Canada and Australia categories with sub-categories; all categories visible (empty ones are noindex).
- Open Source page, MIT licence for code, content rights reserved.
- Policy pages updated; new tagline; sitemap listed in robots.txt.
CDN
- Main images are published at 1280x720.
n8n
- Main v12 and Publish v2: Canada and Australia switched on.
Content
- Kept 12 articles; removed the rest with their images. Fixed cut-off lines in some kept articles and removed "Read more"-style endings from excerpts.

## v1.5.2 - full logo (with .com) everywhere
- Header, footer and the Organization / publisher schema logo now use `logo-full.png` (dark: `logo-full-dark.png`) instead of the shorter `logo-header` wordmark. Only `site.json` changed (`logoHeader`, `logoHeaderDark`, `logoSchema`, `logoWidth` 146, `logoHeight` 32).
Suggested commit message: `change: use the full PactDraft.com logo in header, footer and schema`

## v1.5.1 - fix "Dependency Cycle Found" in the build
- `src/_posts/_posts.11tydata.js`: formulas now read only raw front matter. Before, categorySlug <-> subCategorySlug, excerpt <-> description, and imageId / permalink reading their own names could stop the build as soon as the first article existed.
- `excerpt` and `description` are plain front matter; base.njk uses `description or excerpt or site.description`.
- n8n example: the subcategory now belongs to the category.
Suggested commit message: `fix: no computed key reads another computed key (dependency cycles)`

## v1.5.0 - www address, CDN makes the three images
- Site address is now https://www.pactdraft.com (`domain`, `url`, MGID hosts).
- One upload per article. The CDN repo builds `image/feature/` and `image/card/` itself; this site only links to them. `images.variants` switches it off.
- Removed the site-side thumbnail script and its workflow steps.
- Grievance Officer wording stays at 24 hours.
Suggested commit message: `feat: www canonical address, feature/card images from the CDN build`

## v1.4.0 - one image per article, optional build-time thumbnails
- n8n uploads one image per article. Switch `images.thumbs` in `site.json`: false = that one file everywhere; true = the build also makes small cards (480x270) and the featured picture (800x450) on the main site (`scripts/make_thumbs.py`, cached by the workflow, failures are never fatal).
- Removed the separate feature/card upload idea and the per-variant extension fields.
Suggested commit message: `feat: single image per article with optional build-time thumbnails`

## v1.3.0 - the file extension is whatever you upload
- `image: c1/<slug>.<ext>` carries the real extension (webp, jpg, png, avif). The hero, social preview and Discover image use that original file; the home featured card and all small cards use their own files from `image/feature/` and `image/card/` (same extension unless `imageFeatureExt` / `imageCardExt` say otherwise).
- `og:image:type` follows the extension. Shared helper in `lib/image.js`.
Suggested commit message: `feat: per-article image extension, card and feature files follow it`

## v1.2.0 - three images per article
- Hero (original) `image/<slug>.webp`, home featured card `image/feature/<slug>.webp`, small cards `image/card/<slug>.webp`. Missing feature/card files fall back to the hero.
- The browser connects early to the image host(s) of each page (max 2) and the main image of the page is preloaded (article hero; home featured card).
Suggested commit message: `feat: hero, feature and card images with automatic preconnect and preload`

## v1.1.0 - one image per article, real domain
- Images are served exactly as uploaded: `https://cdn.pactdraft.com/image/<slug>.webp` (no 480/800/1280 variants, no og.jpg). Slug is checked in this repo by n8n.
- Image settings in `site.json`: `imageExt`, `imageWidth`, `imageHeight`.
- `domain`, `url` and image host now point to pactdraft.com / cdn.pactdraft.com. `indexable` is still false and MGID is still off.
Suggested commit message: `change: single image per article from cdn.pactdraft.com/image/<slug>.webp, real domain config`

## v1.0.1 - build fix
- Config file renamed `.eleventy.js` -> `eleventy.config.js` (a phone upload had turned the dot-file into ". eleventy.js", so Eleventy ignored it and looked for `_includes` in the wrong place).
- Workflow and npm scripts call `eleventy --config=eleventy.config.js`.
- About page title no longer shows template braces.
Suggested commit message: `fix: config file without leading dot so the build finds src/_includes`

## v1.0.0 - PactDraft rebrand (first release of this repo)
- One brand file: `src/_data/site.json` (name, domain, address, email, founder, author, image hosts, footer links, indexing switch).
- Article URLs `/article/<slug>/`, no dates. Images from the CDN repo: `cdn.pactdraft.com/img/<slug>/`.
- New logos with dark variants, icons, manifest and default social image.
- Trust pages: About, Contact, Editorial, Corrections, Advertise, Privacy, Cookies, Terms, Copyright, Grievance Officer, author page.
- Discover and SEO: NewsArticle JSON-LD with full publish time, news sitemap, robots switch, llms.txt, preload of the hero image.
- Ads: MGID off until the domain change; loads only after consent (Europe/UK) and first interaction or 5 s; fixed "filled" detection so dark panel and margins apply.
- Removed: old archive, fake newsletter and alert widgets, old-brand ad verification tags.
Suggested commit message: `feat: PactDraft rebrand with CDN images, trust pages and discover-ready metadata`
