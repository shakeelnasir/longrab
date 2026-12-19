# Long Rabbit | Frontend handoff for Shakeel

Team preview v52, 18 December 2026
Source commit 7410b5806271e784ca27bd9240814ba9902f8775
Preview https://longrabbit-team-preview.featherysquirrel10.chatgpt.site/
Target https://longrabbit.com/

## Run locally

From this folder run `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8080/. The editable HTML, CSS, JavaScript, fonts, data and media in dist are the published frontend. No build or package install is needed.

## Deploy to staging

Serve the contents of dist at the domain root. Keep subdirectories, trailing-slash routes and index.html resolution. Avoid a catch-all rewrite to the homepage. If integrating with an existing app, preserve its working account, order, payment and API routes. Keep this README outside the web root. Test with sample data only.

## Before enabling real customer flows

- In app.js, replace the displayed demo sign-in code and sessionStorage account flag with server-verified authentication. The cart currently uses localStorage. Never rely on browser state for account access.
- app.js sets offline to true. Connect the API calls below and test success, validation, duplicate submissions and network errors before switching it off. This switch alone does not enable authentication or community signup.
- In join/signup.js, form.onsubmit currently creates a local referral link. Save the signup and consent on the server before showing confirmation. Verify referrals and the city list. Brand additions in brands/brands.js are browser-local.
- Replace sample parcel addresses with verified receiving details. Confirm WhatsApp routing, prices, shipping terms and the Eid cutoff with the team. Replace preview-only privacy and terms pages and remove demo notices once their underlying flows work.
- Update absolute preview URLs in HTML metadata to https://longrabbit.com before public release. Verify social previews, HTTPS, domain redirects and the production site's existing routes. Back up the current deployment and retain a rollback version.

## Existing JSON hooks in app.js

| POST route | Request | Expected success fields |
| --- | --- | --- |
| /api/quotes | Quote form fields, items, requestId | ok, reference |
| /api/parcels | Parcel form fields, key | ok, reference, address |
| /api/parcel-tracking | Tracking form fields, key | ok |

Return a JSON error message in the error field on failure. Validate ownership and inputs server-side. These are frontend hooks. No server, credentials or database are bundled.

## Final checks

Run `node check.mjs` with Node 18+ to check local references and JSON. Test the homepage at 390px and 768px, the attached ribbon shoes below 600px, desktop animation, About packing loop, pricing, shop, registration, WhatsApp and mobile navigation. Check both /about/ and /about.html when editing. Purge stale CSS and favicon caches after rollout.
