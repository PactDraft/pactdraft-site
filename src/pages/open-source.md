---
layout: page.njk
title: "Open Source"
permalink: "/open-source/"
description: "The {name} website code is open source. See how the site is built and how its articles are made."
updated: 2026-12-26
---
The code that builds {{ site.name }} is public, so anyone can read it and check how this website works.

- [All our repositories]({{ site.openSource.org }})
- [Website code]({{ site.openSource.site }})
- [Image delivery code]({{ site.openSource.images }})

## Licence
The website code and build scripts are released under the {{ site.openSource.codeLicense }} Licence. You may use, change and share that code if you keep the copyright and licence notice.

Articles, images, the {{ site.name }} name and logo are **not** covered by the code licence. All rights to them are reserved.

## How articles are made
{% if site.editorial.humanReview %}Every article is drafted with AI tools and then reviewed by {{ site.editorial.reviewer }} before it is published. The review covers checking facts against the sources, checking names, numbers and dates, and editing the text. An article that is not approved is not published.{% else %}Articles are researched, written and published by an automated, AI-assisted process, without review by a human editor before publication.{% endif %} Each article lists its sources. Read the [Editorial Policy](/editorial-policy/).

## Found a problem?
Tell us through [Corrections](/corrections/) or open an issue on [GitHub]({{ site.openSource.site }}/issues).
