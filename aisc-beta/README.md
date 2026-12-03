# AISC website: beta preview

A clickable preview of the proposed new site for Auckland Indian Sports Club.
Fixtures, results, ladders and fees are **sample data** (see `lib/data.ts`).
In the full build they come from the PlayHQ API and the Sanity CMS.

## Run locally
    npm install
    npm run dev        # http://localhost:3000

## Deploy to Netlify
Option A (repo): in Netlify choose "Import from Git", pick this repo and branch.
The root `netlify.toml` sets base `aisc-beta`, command `npm run build`, publish `out`.

Option B (no Git): run `npm run build` and drag the `out` folder onto
https://app.netlify.com/drop

Forms (contact, sponsor enquiry) use Netlify Forms and appear under
Site > Forms after the first deploy.
