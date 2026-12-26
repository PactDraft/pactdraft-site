// One self-contained JSON-LD <script> per type on every page. Every value comes from src/_data.
function iso(v) { var d = v ? new Date(v) : null; return d && !isNaN(d.getTime()) ? d.toISOString() : undefined; }
function text(html) {
  return String(html || "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}
function scripts(ctx, s, categories, imageUrl) {
  var base = s.url, home = base + "/", url = base + (ctx.url || "/"), lang = s.language || "en";
  var abs = function (p) { return /^https?:/.test(p) ? p : base + p; };
  var ORG = home + "#organization", NEWSORG = home + "#newsmediaorganization", SITE = home + "#website", FOUNDER = base + "/about/#founder";
  var authorUrl = base + "/author/" + s.author.slug + "/", TEAM = authorUrl + "#team";
  var repo = s.openSource || {};
  var same = Object.keys(s.social || {}).map(function (k) { return s.social[k]; }).concat([repo.org]).filter(function (v) { return /^https?:/.test(v || ""); });
  var logo = { "@type": "ImageObject", url: abs(s.logo), contentUrl: abs(s.logo), width: s.logoFileWidth, height: s.logoFileHeight, caption: s.name };
  var publisher = { "@type": "NewsMediaOrganization", "@id": NEWSORG, name: s.name, url: home, logo: logo };
  var contact = { "@type": "ContactPoint", contactType: "editorial", email: s.email, url: base + "/contact/", availableLanguage: lang };
  var founder = { "@type": "Person", "@id": FOUNDER, name: s.founder.name, jobTitle: s.founder.title, url: base + "/about/", worksFor: { "@type": "Organization", "@id": ORG, name: s.name, url: home } };
  var address = { "@type": "PostalAddress", addressLocality: s.address.locality, addressRegion: s.address.region, postalCode: s.address.postalCode, addressCountry: s.address.countryCode };
  var team = { "@type": "Organization", "@id": TEAM, name: s.author.name, url: authorUrl };
  var out = [];
  var org = { name: s.name, url: home, logo: logo, description: s.description, email: s.email, sameAs: same.length ? same : undefined, contactPoint: contact, address: address, founder: founder };
  out.push(Object.assign({ "@type": "Organization", "@id": ORG }, org));
  out.push(Object.assign({ "@type": "NewsMediaOrganization", "@id": NEWSORG }, org, { publishingPrinciples: base + "/editorial-policy/", correctionsPolicy: base + "/corrections/" }));
  out.push({ "@type": "WebSite", "@id": SITE, name: s.name, url: home, description: s.description, inLanguage: lang, publisher: publisher,
    potentialAction: { "@type": "SearchAction", target: base + "/search/?q={search_term_string}", "query-input": "required name=search_term_string" } });
  var nav = categories || [];
  out.push({ "@type": "SiteNavigationElement", "@id": home + "#navigation", name: nav.map(function (c) { return c.label; }), url: nav.map(function (c) { return base + "/category/" + c.slug + "/"; }) });
  out.push(founder);

  var title = ctx.title || (s.name + " — " + s.tagline), desc = ctx.description || s.description;
  var isPost = ctx.kind === "post";
  var keywords = ctx.keywords || [ctx.title, s.name].concat(nav.map(function (c) { return c.label; })).filter(Boolean).join(", ");
  var sized = imageUrl && /\.(jpe?g|png|webp)$/i.test(imageUrl);
  var img = imageUrl
    ? { "@type": "ImageObject", "@id": url + "#primaryimage", url: imageUrl, contentUrl: imageUrl, width: sized ? s.imageWidth : undefined, height: sized ? s.imageHeight : undefined, caption: ctx.imageAlt || title }
    : { "@type": "ImageObject", "@id": url + "#primaryimage", url: abs(s.ogImage), contentUrl: abs(s.ogImage), width: s.ogImageWidth, height: s.ogImageHeight, caption: s.name + " — " + s.tagline };
  out.push(img);

  var type = ctx.kind === "author" ? "ProfilePage" : ctx.kind === "category" || ctx.url === "/all-posts/" || ctx.url === "/all-categories/" ? "CollectionPage"
    : ctx.url === "/about/" ? "AboutPage" : ctx.url === "/contact/" ? "ContactPage" : "WebPage";
  var page = { "@type": type, "@id": url + "#webpage", url: url, name: title, description: desc, keywords: keywords, inLanguage: lang,
    isPartOf: { "@type": "WebSite", "@id": SITE, name: s.name, url: home }, publisher: publisher, primaryImageOfPage: img,
    datePublished: isPost ? iso(ctx.date) : undefined, dateModified: iso(ctx.updated || ctx.date),
    speakable: { "@type": "SpeakableSpecification", cssSelector: isPost ? ["h1", ".speakable"] : ["h1"] } };
  var editor = isPost && s.editorial.humanReview && ctx.reviewed !== false
    ? { "@type": "Person", name: s.editorial.reviewer, url: base + "/about/" } : undefined;
  if (editor) page.reviewedBy = editor;
  if (ctx.kind === "author") page.mainEntity = Object.assign({}, team, { description: s.author.bio, parentOrganization: { "@type": "Organization", "@id": ORG, name: s.name, url: home } });
  out.push(page);

  if (ctx.url !== "/") {
    var crumbs = [{ name: "Home", item: home }];
    if (isPost && ctx.categorySlug) crumbs.push({ name: ctx.categoryLabel, item: base + "/category/" + ctx.categorySlug + "/" });
    crumbs.push({ name: title, item: url });
    out.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: crumbs.map(function (c, i) { return { "@type": "ListItem", position: i + 1, name: c.name, item: c.item }; }) });
  }
  if (isPost) {
    var body = text(ctx.content);
    out.push({ "@type": "NewsArticle", "@id": url + "#article", mainEntityOfPage: { "@type": "WebPage", "@id": url }, url: url,
      headline: String(title).slice(0, 110), description: desc, image: img, thumbnailUrl: imageUrl || undefined,
      datePublished: iso(ctx.date), dateModified: iso(ctx.updated || ctx.date),
      author: team, editor: editor, publisher: publisher, articleSection: ctx.categoryLabel || undefined, keywords: keywords, inLanguage: lang,
      articleBody: body, wordCount: body ? body.split(" ").length : undefined, isAccessibleForFree: true });
    // FAQPage: the publisher workflow already writes it inside the article body; add it here only if missing.
    var html = String(ctx.content || "");
    if (html.indexOf("FAQPage") < 0) {
      var part = html.split(/<h2[^>]*>\s*(?:Frequently Asked Questions|FAQs?)\s*<\/h2>/i)[1];
      if (part) {
        part = part.split(/<h2/i)[0];
        var qa = [], re = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi, m;
        while ((m = re.exec(part))) qa.push({ "@type": "Question", name: text(m[1]), acceptedAnswer: { "@type": "Answer", text: text(m[2]) } });
        if (qa.length) out.push({ "@type": "FAQPage", "@id": url + "#faq", mainEntity: qa });
      }
    }
  }
  // Validators merge a nested object that has the same @id into its parent, so the separate block disappears.
  // Keep @id on the top-level blocks only; nested copies carry their own data without it.
  function strip(v, top) {
    if (Array.isArray(v)) return v.map(function (x) { return strip(x, false); });
    if (!v || typeof v !== "object") return v;
    var o = {};
    Object.keys(v).forEach(function (k) {
      if (k === "@id" && !top && !(v["@type"] === "WebPage" && v["@id"] === url)) return;
      o[k] = strip(v[k], false);
    });
    return o;
  }
  out.splice(1, 0, Object.assign({}, logo, { "@id": home + "#logo" }));
  out = out.map(function (n) { return strip(n, true); });
  return out.map(function (node) {
    return '<script type="application/ld+json">' + JSON.stringify(Object.assign({ "@context": "https://schema.org" }, node)).replace(/</g, "\\u003c") + '</script>';
  }).join("\n");
}
module.exports = scripts;
