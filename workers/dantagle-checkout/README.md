# Dantagle checkout · Flow + Cloudflare
One Worker, currently product MISIÓN only. The price is set on the server: CLP 19,900.
Never add keys to GitHub. No secrets are included in the source.

## Configure existing Worker
1. Cloudflare > Workers & Pages > dantagle-checkout. In Settings > Variables and Secrets use type Secret for FLOW_API_KEY and FLOW_SECRET_KEY.
2. Create a free D1 database called dantagle-orders (keep sandbox and production DBs separate). In Worker Bindings, bind the DB as `DB`. The schema initializes on first API request. Create a distinct production DB before switching modes.
3. Copy the contents of index.mjs into the Worker code editor, or use the Git integration with the project's root directory `workers/dantagle-checkout` and deploy command `npx wrangler deploy`. For Git deployment, replace the commented D1 example in wrangler.toml with the actual database ID before deploy, so the dashboard binding is not removed. Preserve manually configured variables/secrets. The Worker has a scheduled daily retention cleanup; if using dashboard-only deploy, set Cron Triggers to `17 5 * * *`.
4. Settings > Domains & Routes > Add > Route: `dantagle.cl/api/checkout/*` (zone dantagle.cl, requires Cloudflare proxied DNS). Do not change the existing root site's hosting or DNS just to test this.
5. Add Text variables FLOW_MODE=sandbox and CHECKOUT_ENABLED=false. ONLY use sandbox credentials in sandbox; production credentials work only in production. GET https://dantagle.cl/api/checkout/v1/config must return enabled:false, amount:19900. To test, set CHECKOUT_ENABLED=true in sandbox only. A legitimate sandbox payment should yield a test gift after Flow confirms the order.
6. Confirm the actual account environment through Flow, verify the complete checkout, finalize merchant identity/support/refund/privacy and hosting arrangements before enabling real transactions. Switch to production with a separate D1 database and production keys, keeping CHECKOUT_ENABLED=false until authorized to launch.

## APIs
- GET /api/checkout/v1/config
- POST /api/checkout/v1/orders: email, gift, receipt (random 32-byte token), consent
- POST /api/checkout/v1/status: receipt
- POST /api/checkout/v1/gift: giftId
- POST /api/checkout/v1/confirmation and /return: Flow form token
The Worker never treats a browser redirect as proof of payment; it checks signed getStatus plus order, currency, amount and Flow order. Newly created orders are idempotent per receipt. Uncertain create operations require manual reconciliation in Flow and are not retried automatically. Paid gift links last 365 days. Keep the recovery code private. No gift email delivery is configured; the buyer receives the share link in the browser. The daily cleanup removes personal content from expired orders and unpaid orders older than 30 days. Verify actual deployment and cron before promising retention.

## Tests
Run `node --test workers/dantagle-checkout/test.mjs` from repo root (Node 24). Tests use local SQLite and mocked Flow; no actual money moves.
