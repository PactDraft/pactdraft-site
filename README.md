# PactDraft site (pactdraft.com)

Eleventy + Tailwind, deployed to GitHub Pages by `.github/workflows/deploy.yml`. This repo holds code and articles only; images live in the `pactdraft-cdn` repo.

## One file controls the brand
`src/_data/site.json`: name, domain, address, email, founder, author byline, image hosts, footer links, `indexable`.
Change it there and every page, feed, sitemap and schema follows. Logos are in `src/assets/icons/`.

## Hidden until launch
`"indexable": false` adds `noindex` to every page and `Disallow: /` to robots.txt. Set it to `true` on launch day.

## Articles
See `docs/n8n-post-format.md`. File name = URL slug = image folder name.

## Images
n8n uploads ONE image per article to the CDN repo (`pactdraft-cdn`). That repo builds the feature and card versions itself (see its README); the site just points to `/image/<slug>.<ext>`, `/image/feature/...` and `/image/card/...`. `src/_data/site.json` -> `"images": {"variants": false}` uses the original everywhere.

## Ads
Ads: Google AdSense. Ids and on/off switches are in `src/_data/site.json` (`ads`, `analytics`, `consent`).

## More
`docs/LAUNCH-CHECKLIST.md`, `docs/GITHUB-RENAME-REMINDER.md`, `CHANGELOG.md`.
