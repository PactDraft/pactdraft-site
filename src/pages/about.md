---
layout: page.njk
title: "About Us"
permalink: "/about/"
description: "About {name}: who runs it, how articles are made and how to reach us."
updated: 2026-12-26
---
{{ site.name }} is an independent news website that publishes clear, sourced updates and explainers on India, the United States, the United Kingdom, Canada, Australia, world affairs, technology, business, defense, and science and health.

## Why we exist
News is easier to trust when you can see where it came from. Every {{ site.name }} article ends with a list of the sources it relies on, so you can check the facts yourself.

## Who runs {{ site.name }}
{{ site.name }} was founded by **{{ site.founder.name }}**, {{ site.founder.title }}, and is published from {{ site.address.oneLine }}. Articles appear under the byline [{{ site.author.name }}](/author/{{ site.author.slug }}/).

## How we work
{% if site.editorial.humanReview %}Every article is drafted with AI tools and then reviewed by {{ site.editorial.reviewer }} before it is published. The review covers checking facts against the sources, checking names, numbers and dates, and editing the text. An article that is not approved is not published. {% else %}Articles are researched, written and published by an automated, AI-assisted process. They are not reviewed by a human editor before publication. Please check important facts against the linked sources. {% endif %}You can read the full details in our [Editorial Policy](/editorial-policy/). If we get something wrong, we fix it and say so: see our [Corrections Policy](/corrections/).

## What we cover
{% for cat in categories | withPosts(collections.posts) %}- [{{ cat.label }}](/category/{{ cat.slug }}/)
{% endfor %}
## Contact
Email: [{{ site.email }}](mailto:{{ site.email }}). Address: {{ site.address.oneLine }}. More on the [Contact page](/contact/).

## Open source
The code that builds this website is public. See [Open Source](/open-source/).
