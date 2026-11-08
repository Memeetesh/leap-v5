# LEAP registration site

- **Live site:** https://leap-c4c.cringycollege.workers.dev (Cloudflare, files in `public/`)
- **Registrations sheet:** https://docs.google.com/spreadsheets/d/18gM27G3tRqIzhmapyRf54lUUUqpjl8g3n90mYKRvCWw/edit (owned by cringycollege@gmail.com)
- **Apps Script:** `sheet/`, linked to the Sheet with clasp (`sheet/.clasp.json`)

## Updating
- **Site:** edit `public/index.html`, then run `npx wrangler deploy` from this folder.
- **Script:** edit `sheet/apps-script.gs`, then run this from `sheet/`:
  ```
  npx @google/clasp push
  npx @google/clasp update-deployment AKfycbzBXi9MW46Pt5xpQGa6T-MGnrLAjjCFobR5PaEMyzrmND9kOnpQdGpNnTAq63Y4-sC3
  ```
  Updating that deployment keeps the web app URL that the site uses.

## Local preview
`cd public && python3 -m http.server` → http://localhost:8000. This sends real registrations to the Sheet.
To test without saving anything, set `SCRIPT_URL = ''` in `public/index.html` (demo mode).
