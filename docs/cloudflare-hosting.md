# Website hosting on Cloudflare

The website (`web/`, Astro, fully static) runs on **Cloudflare Workers with static assets**. Vercel is kept, unchanged, as the rollback target. Moved on 2026-12-17.

## How it is put together

| Part | Where |
|---|---|
| Config | `web/wrangler.jsonc` (Worker `muzmesh-creative`, assets from `web/dist`) |
| `/studio` single-page app + `noindex` | `web/worker/index.js` (the only code that runs; everything else is served straight from the edge) |
| Redirects, cache headers, HSTS | `web/public/_redirects`, `web/public/_headers` |
| Domains | `muzmeshcreative.com` and `www.muzmeshcreative.com` are Worker custom domains. DNS is on Cloudflare (registrar stays GoDaddy). |
| Preview URL | `https://muzmesh-creative.muzamilawan811.workers.dev` |
| Analytics | Google Analytics (`PUBLIC_GA_ID`). The Vercel Analytics tag only renders on Vercel. Cloudflare Web Analytics is optional: set `PUBLIC_CF_ANALYTICS_TOKEN`. |

Vercel ignores `wrangler.jsonc`, `_headers` and `_redirects`, so the same commit still builds there.

## Build and deploy (GitHub -> Cloudflare)

Cloudflare Workers Builds, Cloudflare dashboard -> Workers & Pages -> `muzmesh-creative` -> Settings -> Builds.

- Repository: `muzamildev123/Muzmesh-Creative`, production branch `main`
- Root directory: `web`
- Build command: `npm run build` (runs `astro check`, `astro build`, the lab check, then builds the Studio from `../studio`)
- Deploy command: `npx wrangler deploy`
- Non-production branches: build with `npx wrangler versions upload` to get a preview URL per branch
- Node: the `.nvmrc` files (22+, Astro 7 needs >= 22.22)

Build variables (Settings -> Builds -> Variables). None are secrets except the optional read token:

| Variable | Value |
|---|---|
| `SANITY_PROJECT_ID`, `SANITY_STUDIO_PROJECT_ID` | `gly807qe` |
| `SANITY_DATASET`, `SANITY_STUDIO_DATASET` | `production` |
| `PUBLIC_GA_ID` | the GA4 ID already on the live site |
| `PUBLIC_BOOKING_URL` | the Cal.com link already on the live site |
| `SANITY_API_READ_TOKEN` | only if the dataset is ever made private (store as a secret) |

A failed build never replaces the live version.

## Sanity publishing -> rebuild

Content comes from Sanity at build time, so publishing must trigger a build.

1. Cloudflare: Builds -> Deploy hooks -> create one named `sanity-publish` for branch `main`. Copy the URL (it is a secret).
2. Sanity: sanity.io/manage -> project -> API -> Webhooks -> Create. Name `cloudflare-rebuild`, URL = the deploy hook, dataset `production`, trigger on create/update/delete, filter `_type in ["homePage","caseStudy"]` (the document types in `studio/schemaTypes`; add new ones as they appear), method POST, no payload needed.
3. Publish a test change and confirm a build starts under Deployments.

## Day-to-day

- Merge a PR into `main` -> Cloudflare builds and deploys.
- Publish in Sanity -> the webhook rebuilds.
- Logs: Workers & Pages -> `muzmesh-creative` -> Deployments / Observability.

## DNS and email

- Authoritative nameservers: Cloudflare (`coby` and `paige`). DNSSEC is off.
- Preserved from GoDaddy unchanged: SPF `v=spf1 include:secureserver.net -all`, DMARC `p=quarantine` reporting to GoDaddy, and the `_autodiscover._tcp` SRV.
- **There was never an MX record or DKIM key**, at GoDaddy or now. `hello@muzmeshcreative.com` is published on the site but has no mailbox behind it, so mail sent to it bounces. The usual fix is Cloudflare Email Routing (free): forward `hello@` to a real inbox. It adds MX records and needs SPF to include `_spf.mx.cloudflare.net`.
- Any service that sends as `@muzmeshcreative.com` (Resend for lead replies) needs its own DKIM and SPF records first. The current SPF ends in `-all`, so unlisted senders are rejected.

## Rollback to Vercel

The Vercel project is still there, and still builds from `main`.

1. Cloudflare -> DNS (or Workers & Pages -> `muzmesh-creative` -> Settings -> Domains & Routes): remove the two custom domains.
2. Create `A muzmeshcreative.com -> 216.198.79.1` and `CNAME www -> 8e2907ec5f997b5f.vercel-dns-017.com`. Use "DNS only" (grey cloud) so Vercel issues its own certificate.
3. Check both URLs. DNS changes take effect in minutes (TTL auto).

Leave the Vercel project, its domains and environment variables in place until the Cloudflare site has run cleanly for a few weeks.

## Known differences from Vercel

- Trailing-slash and `.html` redirects return 307 instead of 308.
- `www` serves the site (like Vercel did) and `<link rel="canonical">` points to the apex. A Cloudflare Redirect Rule `www -> apex` (301) would make that a real redirect.
- Vercel Analytics history stops at the move.
