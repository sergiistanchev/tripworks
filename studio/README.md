# TripWorks Studio page · motion and app screens

`tripworks-studio.js` runs on the Webflow page `/studio`. Webflow holds the structure (Client-First classes); the script adds:

| Section | Hook | What it does |
|---|---|---|
| Hero headline | `[data-tw-type="a|b|c"]` | Types and deletes each phrase |
| Hero | `[data-tw-chat]` + `[data-tw-hero-app]` | Types the prompt, sends it, replies, builds the Boarding app, then stops |
| Ask | `[data-tw-ask]`, `[data-tw-ask-tab]`, `[data-tw-ask-card]` | Tabs over a 3D card stack, auto-advances every 6 s |
| Get | `[data-tw-get]`, `[data-tw-stack]`, `[data-tw-outcome]` | Endless stack of the five apps, synced to the outcome cards |
| How it's built | `[data-tw-tour]` and its `-tab`, `-title`, `-prev`, `-next`, `-play`, `-stage` | Plays by default; hotspots 1–4 with tooltips, then the next app |
| FAQ | `[data-tw-faq-item]`, `[data-tw-faq-q]` with `faq1_*` classes | Accordion, one open at a time |

Icons fill any empty `[data-tw-icon="spark|send|prev|next|pause|play|plus"]`.
It pauses off screen and in background tabs; with reduced motion it shows still frames.

Load it from a Code Embed at the end of the page, pinned to a commit:

```html
<script src="https://cdn.jsdelivr.net/gh/sergiistanchev/tripworks@COMMIT/studio/tripworks-studio.js" defer></script>
```
