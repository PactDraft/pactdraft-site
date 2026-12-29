// PactDraft - Eleventy config (file name has no leading dot on purpose: some upload tools break dot-files). Brand, URLs, address and image hosts all come from src/_data/site.json.
const site = require("./src/_data/site.json");

const lib = require("./lib/image.js");
const schema = require("./lib/schema.js");
// The CDN repo makes the feature and card versions itself from the one uploaded image:
//   image/feature/<slug>.<ext> (home featured card), image/card/<slug>.<ext> (every small card).
// site.json -> images.variants: false = use the original file everywhere.
const variantsOn = !!(site.images && site.images.variants);
function variantUrl(kind, id) {
  if (!id) return "";
  return variantsOn ? lib.url(lib.derive(id, kind)) : lib.url(id);
}
// Files are served exactly as uploaded, with the extension you gave them (see lib/image.js):
//   hero (article page, social preview, Discover)  <host>/image/<slug>.<ext>
//   feature (big home card)                        <host>/image/feature/<slug>.<ext>
//   card (every small card)                        <host>/image/card/<slug>.<ext>
function imgSrc(id) { return lib.url(id); }   // hero; a width argument is ignored
function imgSet() { return ""; }              // there is no srcset any more
function imgOg(id) { return lib.url(id); }    // social preview = the hero file
// Hosts that serve the images of a page (ids or posts), at most n, so the browser can connect early.
function imgHosts(list, n) {
  var out = [];
  (list || []).forEach(function (it) {
    var id = typeof it === "string" ? it : (it && it.data && it.data.imageId);
    if (!id) return;
    var h = lib.host(id);
    if (h && out.indexOf(h) < 0) out.push(h);
  });
  return out.slice(0, n || 2);
}
function leadSlug(id) { return lib.slugOf(id); }

// Removes the first block of an article body when it is only the featured image again.
function dedupeLead(html, id) {
  if (!html || !id) return html;
  var slug = leadSlug(id);
  if (!slug) return html;
  var m = /^\s*<(div|p)\b[^>]*>[\s\S]*?<\/\1>/i.exec(html);
  if (!m) return html;
  var blk = m[0];
  if (blk.indexOf("<img") < 0 || blk.indexOf(slug) < 0) return html;
  if (blk.replace(/<[^>]+>/g, "").trim().length > 40) return html;
  return html.slice(m[0].length).replace(/^\s+/, "");
}

function isoOf(v) {
  var d = v ? new Date(v) : null;
  return d && !isNaN(d.getTime()) ? d.toISOString() : undefined;
}

// Real publish date of a collection item (front-matter date, which may carry a time and timezone).
function realDate(item) {
  var raw = item && item.data && item.data.date;
  if (raw) {
    var d = new Date(raw);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date(item && item.date);
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");

  // All published posts: src/_posts/*.md (n8n adds one file per article), oldest first.
  // Templates call "| reverse" for newest first. Files with "draft: true" are left out.
  eleventyConfig.addCollection("posts", function (collectionApi) {
    return collectionApi.getFilteredByGlob("src/_posts/*.md")
      .filter(function (item) { return !item.data.draft; })
      .sort(function (a, b) { return realDate(a) - realDate(b); });
  });

  eleventyConfig.addFilter("imgSrc", function (id, w) { return imgSrc(id, w); });
  eleventyConfig.addFilter("imgSet", function (id) { return imgSet(id); });
  eleventyConfig.addFilter("imgOg", function (id) { return imgOg(id); });
  eleventyConfig.addFilter("imgHero", function (id) { return lib.url(id); });
  eleventyConfig.addFilter("imgFeature", function (id) { return variantUrl("feature", id); });
  eleventyConfig.addFilter("imgCard", function (id) { return variantUrl("card", id); });
  eleventyConfig.addFilter("imgFile", function (id) { return lib.url(id); });
  eleventyConfig.addFilter("imgMime", function (id) { return lib.mime(id); });
  eleventyConfig.addFilter("imgHosts", function (list, n) { return imgHosts(list, n); });
  eleventyConfig.addFilter("dedupeLead", function (html, id) { return dedupeLead(html, id); });
  // Settings for consent.js. Only the ids are kept, so a whole pasted snippet cannot break the page.
  eleventyConfig.addFilter("pdConfig", function (s) {
    var a = s.analytics || {}, ads = s.ads || {};
    var pick = function (v, re) { var m = String(v || "").match(re); return m ? m[1] || m[0] : ""; };
    return JSON.stringify({ gtm: pick(a.gtm || a.ga4, /GTM-[A-Z0-9]+/), ga4: pick(a.ga4, /\bG-[A-Z0-9]{4,}/),
      clarity: pick(a.clarity, /clarity\.ms\/tag\/([a-z0-9]{6,})/) || pick(a.clarity, /["']script["']\s*,\s*["']([a-z0-9]{6,})["']/) || pick(a.clarity, /^\s*([a-z0-9]{6,})\s*$/),
      adsClient: ads.client || "", adsOn: !!ads.enabled, googleCmp: !!ads.googleCmp, banner: (s.consent || {}).banner || "all" }).replace(/</g, "\\u003c");
  });
  eleventyConfig.addFilter("pushConfig", function (s) {
    var p = s.push || {};
    return JSON.stringify({ name: s.name, sdk: p.sdk, firebase: p.firebase, vapidKey: p.vapidKey, registerUrl: p.registerUrl, cooldownDays: p.cooldownDays }).replace(/</g, "\\u003c");
  });
  eleventyConfig.addPassthroughCopy({ "src/firebase-messaging-sw.js": "firebase-messaging-sw.js" });
  eleventyConfig.addFilter("schema", function (ctx, s, cats) { return schema(ctx, s, cats, ctx.imageId ? imgOg(ctx.imageId) : ""); });
  // Categories that have at least one article (empty ones stay out of menus, sitemap and search).
  eleventyConfig.addFilter("withPosts", function (cats, posts, key) {
    return (cats || []).filter(function (c) { return (posts || []).some(function (p) { return p.data[key || "categorySlug"] === c.slug; }); });
  });

  eleventyConfig.addFilter("postDate", function (item) { return realDate(item); });
  eleventyConfig.addFilter("utcDate", function (dateObj) { return new Date(dateObj).toUTCString(); });
  // Text shown without JavaScript (UTC). localtime.js replaces it with the visitor's own time.
  eleventyConfig.addFilter("dateDisplay", function (dateObj) {
    var d = dateObj ? new Date(dateObj) : null;
    if (!d || isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) + ", " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";
  });
  eleventyConfig.addFilter("isoDate", function (dateObj) {
    var s = isoOf(dateObj); return s ? s.split("T")[0] : "";
  });
  eleventyConfig.addFilter("isoDateTime", function (dateObj) { return isoOf(dateObj) || ""; });
  eleventyConfig.addFilter("recent", function (posts, hours) {
    var cut = Date.now() - (hours || 48) * 3600 * 1000;
    return (posts || []).filter(function (p) { return realDate(p).getTime() >= cut; });
  });
  eleventyConfig.addFilter("readingTime", function (content) {
    var text = (content || "").toString().replace(/<[^>]+>/g, " ");
    var words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  });
  eleventyConfig.addFilter("limit", function (arr, n) { return (arr || []).slice(0, n); });
  eleventyConfig.addFilter("plus1", function (n) { return (n || 0) + 1; });

  eleventyConfig.addGlobalData("allSubCategories", function () {
    const categories = require("./src/_data/categories.json");
    const flat = [];
    for (const main of categories) {
      for (const sub of main.subs) {
        flat.push({ mainSlug: main.slug, mainLabel: main.label, subSlug: sub.slug, subLabel: sub.label });
      }
    }
    return flat;
  });

  eleventyConfig.addFilter("whereMainCategory", function (posts, slug) {
    return (posts || []).filter(function (p) { return p.data.categorySlug === slug; });
  });
  eleventyConfig.addFilter("whereSubCategory", function (posts, slug) {
    return (posts || []).filter(function (p) { return p.data.subCategorySlug === slug; });
  });
  eleventyConfig.addFilter("whereCategory", function (posts, slug) {
    return (posts || []).filter(function (p) {
      return p.data.categorySlug === slug || p.data.subCategorySlug === slug || (p.data.categories || []).indexOf(slug) !== -1;
    });
  });

  eleventyConfig.addShortcode("year", function () { return new Date().getFullYear().toString(); });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"],
  };
};
