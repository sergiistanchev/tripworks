# TripWorks compare pages (/compare/<slug>)

CMS template page "Compares Template". All copy lives in the **Compares** collection; the feature table rows live in **Compare Rows** (multi-reference `comparison-rows` on each Compare).

Loaded by a Code Embed on the template, pinned to a commit:
`<script defer src="https://cdn.jsdelivr.net/gh/sergiistanchev/tripworks@<COMMIT>/compare/tripworks-compare.js"></script>`

What it does:
- One collection list (rows sorted by `order`) sits in the Growth tools slot. Each row carries a hidden `[data-tw-group]` bound to the row's Group option; the script moves rows into `[data-slot-list="growth|build|integration"]`. Order numbers: Growth 1–99, Build and AI 101–199, Integration 201–299, so the list reads in order even before the script runs.
- `[data-tw-status]` / legend pills: class `is-built|is-partial|is-partners|is-none` from the bound text, plus an icon.
- `[data-tw-competitor-label]`: competitor name (mobile row labels). CTA subheading gets the competitor name.
- `[data-tw-icon="spark"]`: TripWorks spark icon.
- `.compare-choose_rich` lists: check bullets and separators (white on the TripWorks card).
- FAQPage JSON-LD from `.compare-faq_item`.
