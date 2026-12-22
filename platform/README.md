# TripWorks Platform page (/platform)

Loaded by a Code Embed on the Platform page, pinned to a commit:
`<script defer src="https://cdn.jsdelivr.net/gh/sergiistanchev/tripworks@<COMMIT>/platform/tripworks-platform.js"></script>`

Webflow holds the structure and look (`platform2_*` classes, `Component - feature row`). This folder holds:
- `assets/` photos, imported into Webflow Assets from their jsDelivr URLs.
- `ui/` product UI drawn as SVG (hero dashboard and the front cards on each feature visual), shown with `<img>` in Code Embeds.
- `tripworks-platform.js` motion:
  - `[data-tw-parallax]` > `[data-tw-parallax-img]` slow inner parallax on the photo, `[data-tw-parallax-front]` faster drift on the front UI card.
  - `[data-tw-faq-item]` / `[data-tw-faq-q]` / `.faq1_answer` accordion, one open at a time.
