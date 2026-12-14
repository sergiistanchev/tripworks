# TripWorks homepage hero · motion loop

The animated part of the homepage hero: the card stack, the Studio chat, the caption and the tabs. The headline, intro text and buttons stay as native Webflow elements, so search engines read them.

## Files

| File | Size | What it is |
|---|---|---|
| `tripworks-hero.js` | 268 KB (≈85 KB compressed) | Everything: markup, styles, timing, and the three Storefront photos built in |
| `embed.html` | — | The snippet in the Webflow Code Embed |
| `demo.html` | — | Local test page: open it to see the hero running |

Fonts are not bundled: the hero uses the site's own PP Radio Grotesk (`Ppradiogrotesk`), already installed in Webflow.

## Hosting

Served straight from this repo by jsDelivr:

`https://cdn.jsdelivr.net/gh/sergiistanchev/tripworks@main/hero/tripworks-hero.js`

jsDelivr can cache `@main` for up to 12 hours. Once you're happy, pin the embed to a commit hash instead of `@main` (as `animations.js` is on the page), and bump the hash when you change the hero. To refresh `@main` sooner, open `https://purge.jsdelivr.net/gh/sergiistanchev/tripworks@main/hero/tripworks-hero.js`.

## Webflow

On `home-27` the old hero slider and its four tab pills are hidden (not deleted), and a Code Embed named "Motion hero embed" sits in the slider's place with the snippet from `embed.html`. To go back, hide the embed and unhide "OLD hero slider (hidden)" and the tabs.

The embed reserves 560 px until the script loads, so the page doesn't jump; the script then sets the exact height for the current width.

## How it behaves

- **Loop:** 5 screens × 9 s = 45 s. Each screen: the prompt is typed, sent and shown as a blue bubble; the AI replies; the stack steps back and a new card rises and builds; a cursor uses the screen; it holds while the next prompt is typed.
- **Tabs:** clicking a tab jumps to the start of that screen and keeps looping from there.
- **Sizing:** the stage is laid out at 1360 × 760 and scaled to the width of the embed. Above 760 px the chat keeps its real size, pinned over the stack's right corner. Below 760 px it moves under the stack.
- **Performance:** the hero pauses completely when it's scrolled off screen or the browser tab is in the background. Everything runs on one clock, so the layers never drift apart.
- **Reduced motion:** visitors who have turned motion off in their system settings see the Boarding screen fully built, without animation. The tabs still switch screens.

## Controlling it from other code

```js
const hero = document.getElementById('tw-hero').twHero;
hero.show(2);   // jump to screen 3 (Revenue); screens count from 0
hero.pause();
hero.play();
```

## Changing it

The hero was designed on the Claude canvas "TripWorks homepage · Motion hero" and exported to this file. For copy, timing or new screens, change it there and export again, rather than editing `tripworks-hero.js` by hand.
