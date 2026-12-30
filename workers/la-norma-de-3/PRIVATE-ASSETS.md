# Private D1 alternative to R2: isolated, no upload route by default

This module is a fallback if a scoped Cloudflare token cannot create or bind R2.
It does **not** deploy, store the real course yet, or turn on payment. D1 is
better here than publishing files by URL, but R2 is preferable for traffic
because D1 reads and serializes the media blocks. Check account and workload
limits before enabling a paid plan or promising capacity.

## Prepare the buyer edition

- Make a dedicated directory with only files referenced by the buyer UI. Do not
  put the owner's complete offline ZIP in it. Create
  `guias/La-Norma-de-3-Materiales.zip` containing only PDF/CSV/TXT handouts. Do not include
  downloadable MP4 or audio; remove corresponding UI links. Leaving controls with
  `controlsList="nodownload"` is UI guidance, not DRM.
- New dedicated D1 binding `COURSE_ASSETS`, independent of payment ledger
  `ORDERS` and test fixtures. Apply `private-assets.sql` there.
- `python3 private-assets-pack.py BUYER_DIRECTORY /secure/nonpublic/import.sql RELEASE_ID`.
  The output is mode 0600 and contains original private course bytes. Never commit
  it, upload it as Actions output, paste it into logs, or mail it.
- Import through authorized **Cloudflare D1 import** or `wrangler d1 execute`
  on an authorized machine. Use a uniquely named release; do not replace a live
  release. Verify import, then configure release ID and computed manifest SHA
  in the Worker. Old releases remain replaceable without changing URLs.
- Adapter setup: `LESSONS: privateAssets(env.COURSE_ASSETS, env.COURSE_RELEASE, env.COURSE_MANIFEST_SHA)`.
  Call it from the course Worker only after the paid-session check (for all
  video/audio, guides, text, fonts, ZIP and partial/range requests). Update the
  buyer core ZIP constant and button copy to “Descargar guías y plantillas”.
  Keep configured public CDN cache disabled for this route. Keep audio/video
  and resources staging private even while checkout is disabled.

## If a temporary upload bridge is indispensable

Prefer the official authenticated import. If a trusted operator has no direct
transfer path, use an **isolated administrative Worker**, not the buyer Worker
or an upload on the landing page. Whitelist a single unpublished release,
exact manifest and known file digests. Store only the SHA-256 of a privately
generated random 32-byte bearer, put a short expiry on its authorization,
and accept it only in an Authorization header over HTTPS. Limit request size,
part count and requests; require exact length/hash for each part; insert into
the immutable unique (release,key,part) once; validate and approve completeness
before marking the release readable. Bind that Worker only to the dedicated
asset DB and do not give it Flow credentials, buyer data or order bindings.
Disable access aliases and request logging, do not expose an authenticated
download route, and remove the Worker/route after the upload; verify that the
issuer's route is gone and the files remain readable only to a verified paid
session. Do not put keys in action args, URLs or public source; if there is no
verified secure transport, stop at staging rather than publishing the bytes.

## Verification before real sales

- `node --test private-assets.test.mjs` runs local SQLite fixtures, verifies
  ranges across 48KiB boundaries, exact bytes streamed, incomplete or wrong
  versions denied, corrupt storage causes stream failure, and video ZIPs banned.
- Test buyer URL, direct media GET/HEAD and Range, guide and ZIP routes without a
  session, with an unconfirmed/revoked session, and with a confirmed sandbox
  entitlement. Expect denial in all but the authenticated paid case. No public
  Workers alias or Pages fallback shall serve any private bytes. Verify 206
  seek and 416 malformed range through actual load balancer; don't test using the
  public checkout with a real card.
- Reinforce server-side payment-state verification, rate-limit recovery and
  order/session actions, require strong random credentials, keep HTTPOnly/safe
  cookies, consider expiring session/re-authenticated playback and entitlements
  separately. Rate-limit media using the already authorized buyer identity
  and allow normal segmented range playback. Guard accounts against credential
  sharing and provide legitimate recovery; nobody can promise an authorized user
  cannot capture a screen or extract bytes their browser received.
- Delete old releases only when no active Worker needs them; inspect billing
  quotas, logs and their retention. Avoid automated destructive cleanup or
  external sends. D1 streaming is a bounded-memory tradeoff, not anti-piracy DRM.

References: [Cloudflare D1 limits](https://developers.cloudflare.com/d1/platform/limits/),
[D1 binding](https://developers.cloudflare.com/d1/worker-api/),
[D1 import/export](https://developers.cloudflare.com/d1/best-practices/import-export-data/).

### Temporary importer contract

Generate the allowlist with
`python3 private-assets-pack.py BUYER_DIRECTORY /secure/manifest.json RELEASE_ID --manifest-only`.
Package its **exact string bytes** as input to `uploadWorker(manifestJSON)`
from `private-assets-upload.mjs`, standalone and never as a buyer-facing route.
The JSON is file and chunk hashes only, not the buyer files. The command
prints the two SHA values; the upload digest pins the entire allowlist and the
base digest selects the completed release.

Set `COURSE_UPLOAD_ENABLED=1` only for the temporary upload, with
`COURSE_UPLOAD_ORIGIN` (exact approved HTTPS host, no trailing slash),
`COURSE_UPLOAD_PREFIX` (separate administrative path with trailing slash),
`COURSE_UPLOAD_START` and `COURSE_UPLOAD_EXPIRES` (epoch seconds, duration at most
one hour), `COURSE_UPLOAD_BEARER_SHA256` (hash of a random base64url 32-byte
token as UTF-8, no newline), and `COURSE_UPLOAD_MANIFEST_SHA256` (exact sealed
JSON hash). Pagination and file names come from the exact allowlist order.
Use `Authorization: Bearer <token>` in an approved protected operator process;
do not put the raw bearer in GitHub, Cloudflare configuration, shell command
lines, URL parameters or logs. Disable public aliases/previews and framework
request logging. Only expose access through an approved restricted route.

1. `POST <prefix>init`, body empty. It stages only the known metadata.
2. `PUT <prefix>file/<index>/part/<index>`, body the indicated original raw
   bytes, zero-based indexes, 49,152 bytes per part except the last.
   Use exact `Content-Type: application/octet-stream`, no Content-Encoding.
   A retry for identical bytes is safe.
3. `POST <prefix>seal`, body empty. Incomplete releases stay unreadable.
   Sealed releases take no more uploads, even before expiry. Remove the
   dedicated importer route/Worker after successful sealing, and destroy the
   raw bearer. Only then test the separately configured checkout reader.

Run both suites with
`node --test private-assets.test.mjs private-assets-upload.test.mjs`.
The temporary Worker code and SQLite integration tests alone are not a
production validation or evidence that the protected course is online.
