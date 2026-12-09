# Lovenesters website (draft)

A plain HTML/CSS/JS static site. No build step, no framework: open `index.html` in a browser or upload the folder to any static host.

## Files
- `index.html` – all page content (hero, latest videos, states, about, follow links, contact, footer)
- `styles.css` – design (lake teal, goldenrod, cherry red; Lilita One + Nunito from Google Fonts)
- `script.js` – state cards, click-to-play YouTube player, contact form handling
- `map.html` + `map.js` – the interactive adventure map (pins, state filters, place panel, list)
- `partners.html` + `partners.js` – "Work with us" page for restaurants, attractions, resorts and tourism boards, with an inquiry form (set `FORM_ENDPOINT` in partners.js too). Jeff and Debbye should confirm the promises on it (reply time, filming time, disclosure policy)
- `season.js` + `events.js` – the home page's "Right now" picks change with the season (holiday, winter, spring, summer, fall) and rotate weekly; preview another season with `index.html#season-summer`. `events.js` also holds the yearly events for `events.html` and the "Coming up" strip. Event timing is "usually…" text: have Jeff and Debbye confirm it, and add events there
- `plan.html` + `plan.js` – the "Plan a Lovenesters-approved adventure" trip builder. Visitors pick a start city (or their location), trip length, interests, or search a word, and get 1–5 stops from `places.js` ordered as a route, with episodes, websites and a Google Maps route link. Start cities, interest labels and trip lengths are lists at the top of `plan.js`
- `places.js` – the places on the map and in the planner. **Generated** by `data/build_places.py`; edit that instead. Add a trip by copying a block and setting lat/lng, videos and website
- `basemap.json` – pre-drawn Midwest/Great Lakes outlines (from Natural Earth and US Census data via us-atlas, world-atlas and @geo-maps/earth-lakes-10m)
- `vendor/` – d3-array and d3-geo, used only to place the pins

## Before going live
1. **Photos and logo:** swap the placeholder "Photo of Jeff and Debbye goes here" box and the nest-heart logo for real assets from the channel.
2. **Social links:** Instagram and Facebook are linked; the merch card is still a placeholder.
3. **Email:** lovenestersadventures@gmail.com is on the contact section.
4. **Contact form:** create a free form at formspree.io (or Netlify Forms) and paste its URL into `FORM_ENDPOINT` in `script.js`.
5. **Copy:** have Jeff and Debbye review the About text and the state blurbs.

## Adventure map
120 places and every video from the channel's Videos tab (pasted 2026-12-09). 48 videos that aren't tied to one spot (road trips, round-ups, events whose location isn't in the title) are listed under "Road trips, round-ups and more videos" on the map page.

**To add or change places:** edit the table in `data/build_places.py`, add new videos to `data/videos.txt` (`id|title`), then run `python3 data/build_places.py`. It rewrites `places.js` and lists any videos that are not pinned yet.
Locations are town-level, picked from video titles; websites are only filled in where the official site was certain. Jeff and Debbye should review both, especially for the unpinned videos and businesses named in their descriptions.
Note: `map.html` loads `basemap.json` with fetch(), so open it through a web server (or the live host), not by double-clicking the file.

## Latest videos
The player loads the channel's uploads playlist (`UU` + channel id), so it always shows the newest videos with no maintenance. In the Claude preview, YouTube embeds are blocked, so the play button opens the channel instead; on a real domain it plays inline.

## Deploying (free options)
- **GitHub Pages:** push this folder to a repo, Settings → Pages → deploy from branch.
- **Netlify / Cloudflare Pages:** drag-and-drop the folder, then point their domain's DNS at it.
