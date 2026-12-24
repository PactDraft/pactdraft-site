# Launch checklist (in this order)

1. The site address is `https://www.pactdraft.com` (`src/_data/site.json` -> `domain`, `url`). Images: `cdn.pactdraft.com` (`imageHosts.c1`). Delete the three `test-article-*.md` files before launch.
2. GitHub: create the site repo (public) and the image repo `pactdraft-cdn` (public). Pages source = GitHub Actions in both. Custom domains: `www.pactdraft.com` (site) and `cdn.pactdraft.com` (images).
3. DNS: `www` CNAME -> `<github-user>.github.io`; the apex `pactdraft.com` keeps the 4 GitHub A records (GitHub then sends `pactdraft.com` to `www`); `cdn` CNAME -> `<github-user>.github.io`, DNS only (grey cloud).
4. Publish about 30 articles while the site is still hidden (`"indexable": false`).
5. Open the site on a phone: dark mode, search, every page in the footer, 404 page.
6. AdSense: add the site in AdSense, verify with the meta tag or ads.txt, then publish the Europe message in Privacy & messaging and set `ads.googleCmp` to `true` in `src/_data/site.json`.
7. Check `ads.txt` on the live domain.
8. `"indexable"` is already true (pages can be indexed) but `"announceSitemap": false` keeps the sitemap out of robots.txt, so nothing is pushed to Google yet. When you are happy: set `"announceSitemap": true`, deploy, then add the site in Google Search Console (Domain property) and send `sitemap.xml` and `sitemap-news.xml`.
9. Google Publisher Center (Google News) and Bing Webmaster Tools.
10. Confirm `editorial.humanReview` and `editorial.aiAssisted` in `site.json` say what is true. The Editorial Policy page reads them.
