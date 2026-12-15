# TripWorks CRM page (/crm)

Loaded by a Code Embed on the CRM page, pinned to a commit:
`<script defer src="https://cdn.jsdelivr.net/gh/sergiistanchev/tripworks@<COMMIT>/crm/tripworks-crm.js"></script>`

Hooks (Webflow holds the structure, this file adds motion and illustrations):
- `[data-tw-ring]` hero ring: 9 tool icons on a progress circle, name + 2 stats in the centre. 3.6 s per tool, the blue arc grows over the lap and fades/resets at the end. Click an icon to jump. Hover pauses.
- `[data-tw-flow]` > `[data-tw-flow-card]` with `.crm-flow_progress-bar` and `[data-tw-flow-ui]`: on scroll-in each graphic plays in turn while its top line fills; static after card 4.
- `[data-tw-tools]` with `[data-tw-tool-tab]` and `[data-tw-tool-card]` (+ `[data-tw-tool-ui]`): endless one-step stack, 5.6 s per tool, progress fill inside the active tab. Hover pauses.
- `[data-tw-faq-item]` / `[data-tw-faq-q]` / `.faq1_answer`: accordion, one open at a time.
- `[data-tw-icon="plus|check|loop"]`, `[data-tw-tool-icon="<Tool name>"]`: icons filled in when empty.
