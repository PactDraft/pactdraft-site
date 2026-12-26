---
layout: page.njk
title: "Editorial Policy"
permalink: "/editorial-policy/"
description: "How {name} chooses, writes, checks and corrects its articles."
updated: 2026-12-26
---
This policy explains how {{ site.name }} decides what to publish and the standards we hold ourselves to.

## How our articles are produced
Articles are published by the [{{ site.author.name }}](/author/{{ site.author.slug }}/). {% if site.editorial.humanReview %}Every article is drafted with AI tools and then reviewed by {{ site.editorial.reviewer }} before it is published. The review covers checking facts against the sources, checking names, numbers and dates, and editing the text. An article that is not approved is not published. If you still find a mistake, tell us.{% else %}Articles are researched, written and published by an automated, AI-assisted process. They are not reviewed by a human editor before publication. AI can make mistakes. Check important facts against the sources linked in each article, and tell us when something is wrong.{% endif %}

## Our standards
- **Sources.** Every article ends with a list of the sources it relies on. We attribute claims and do not invent quotes, people or documents.
- **Accuracy.** Our aim is that headlines match the article and that uncertain or developing facts are described that way.
- **Fairness.** We describe contested topics from the main sides and keep news separate from opinion.
- **Updates.** When we add important new information we update the article and show the update date.
- **Corrections.** Mistakes are corrected openly. See our [Corrections Policy](/corrections/).

## Images
{% if site.editorial.illustrativeImages %}Images on {{ site.name }} are illustrative. Many are created with AI tools or are stock-style illustrations, and they should not be read as photographs of the actual event unless an article says so.{% else %}Images are credited where required.{% endif %}

## Advertising
Advertising is separate from editorial decisions. Third-party ads are not written by our editorial team and do not influence our coverage. See [Advertise](/advertise/).

## Independence
We do not accept payment to publish or change news coverage.

## Contact
Questions about this policy: [{{ site.email }}](mailto:{{ site.email }}).

## Open source
The code that builds this website is public. See [Open Source](/open-source/).
