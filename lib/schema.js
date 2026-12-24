// One linked JSON-LD graph per page. Every value comes from src/_data.
function iso(v) { var d = v ? new Date(v) : null; return d && !isNaN(d.getTime()) ? d.toISOString() : undefined; }
function text(html) {
  return String(html || "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}
function graph(ctx, s, categories, imageUrl) {
  var base = s.url, home = base + "/", url = base + (ctx.url || "/"), lang = s.language || "en";
  var abs = function (p) { return /^https?:/.test(p) ? p : base + p; };
  var ORG = home + "#organization", SITE = home + "#website", FOUNDER = base + "/about/#founder";
  var authorUrl = base + "/author/" + s.author.slug + "/", TEAM = authorUrl + "#team";
  var same = Object.keys(s.social || {}).map(function (k) { return s.social[k]; }).filter(function (v) { return /^https?:/.test(v || ""); });
  var logo = { "@type": "ImageObject", "@id": home + "#logo", url: abs(s.logo), contentUrl: abs(s.logo), width: s.logoFileWidth, height: s.logoFileHeight, caption: s.name };
  var out = [];
  out.push({ "@type": ["NewsMediaOrganization", "Organization"], "@id": ORG, name: s.name, url: home, logo: logo, description: s.description,
    email: s.email, founder: { "@id": FOUNDER }, sameAs: same.length ? same : undefined,
    address: { "@type": "PostalAddress", addressLocality: s.address.locality, addressRegion: s.address.region, postalCode: s.address.postalCode, addressCountry: s.address.countryCode },
    contactPoint: { "@type": "ContactPoint", contactType: "editorial", email: s.email, availableLanguage: lang },
    publishingPrinciples: base + "/editorial-policy/", correctionsPolicy: base + "/corrections/" });
  out.push({ "@type": "Person", "@id": FOUNDER, name: s.founder.name, jobTitle: s.founder.title, url: base + "/about/", worksFor: { "@id": ORG } });
  out.push({ "@type": "WebSite", "@id": SITE, name: s.name, url: home, description: s.description, inLanguage: lang, publisher: { "@id": ORG },
    potentialAction: { "@type": "SearchAction", target: base + "/search/?q={search_term_string}", "query-input": "required name=search_term_string" } });
  (categories || []).forEach(function (c) {
    out.push({ "@type": "SiteNavigationElement", "@id": home + "#nav-" + c.slug, name: c.label, url: base + "/category/" + c.slug + "/" });
  });

  var title = ctx.title || (s.name + " — " + s.tagline), desc = ctx.description || s.description;
  var page = { "@type": ctx.kind === "author" ? "ProfilePage" : "WebPage", "@id": url + "#webpage", url: url, name: title, description: desc,
    keywords: ctx.keywords || undefined, inLanguage: lang, isPartOf: { "@id": SITE }, dateModified: iso(ctx.updated || ctx.date) };
  var crumbs = [{ name: "Home", item: home }];
  if (ctx.kind === "post") {
    if (ctx.categorySlug) crumbs.push({ name: ctx.categoryLabel, item: base + "/category/" + ctx.categorySlug + "/" });
    crumbs.push({ name: ctx.title, item: url });
  } else if (ctx.url !== "/") crumbs.push({ name: title, item: url });
  if (crumbs.length > 1) {
    page.breadcrumb = { "@id": url + "#breadcrumb" };
    out.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: crumbs.map(function (c, i) { return { "@type": "ListItem", position: i + 1, name: c.name, item: c.item }; }) });
  }
  if (ctx.kind === "author") {
    page.mainEntity = { "@id": TEAM };
    out.push({ "@type": "Organization", "@id": TEAM, name: s.author.name, url: authorUrl, description: s.author.bio, parentOrganization: { "@id": ORG } });
  }
  if (ctx.kind === "post") {
    var img;
    if (imageUrl) {
      var sized = /\.(jpe?g|png|webp)$/i.test(imageUrl);   // the CDN build makes these exactly imageWidth x imageHeight
      img = { "@type": "ImageObject", "@id": url + "#primaryimage", url: imageUrl, contentUrl: imageUrl,
        width: sized ? s.imageWidth : undefined, height: sized ? s.imageHeight : undefined, caption: ctx.imageAlt || ctx.title };
      out.push(img);
      page.primaryImageOfPage = { "@id": img["@id"] };
    }
    page.datePublished = iso(ctx.date);
    page.speakable = { "@type": "SpeakableSpecification", cssSelector: ["h1", ".speakable"] };
    var body = text(ctx.content);
    out.push({ "@type": "NewsArticle", "@id": url + "#article", isPartOf: { "@id": page["@id"] }, mainEntityOfPage: { "@id": page["@id"] },
      headline: String(ctx.title || "").slice(0, 110), description: desc, image: img ? { "@id": img["@id"] } : undefined,
      thumbnailUrl: imageUrl || undefined, datePublished: iso(ctx.date), dateModified: iso(ctx.updated || ctx.date),
      author: { "@type": "Organization", "@id": TEAM, name: s.author.name, url: authorUrl }, publisher: { "@id": ORG },
      articleSection: ctx.categoryLabel || undefined, keywords: ctx.keywords || undefined, inLanguage: lang,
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
  out.push(page);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": out }).replace(/</g, "\\u003c");
}
module.exports = graph;
