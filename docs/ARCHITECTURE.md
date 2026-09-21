# ForkSuite Technical Architecture

## Repository Structure

```text
ForkSuite/
├── sales-website/   Customer-facing Next.js restaurant website
├── admin-website/   Restaurant owner Next.js management website
├── backend/         Shared Node.js API, MongoDB models, validation, and seed tools
├── docs/            Product, requirements, and engineering documentation
└── package.json
```

## Application Boundaries

### Sales Website

- Renders the public restaurant website in German and English.
- Owns browser UI state such as the current cart.
- Calls the backend API and validates its response before rendering operational data.
- Never imports MongoDB, database models, or database credentials.

### Admin Website

- Runs as an independent application and deployment from the sales website.
- Owns the restaurant owner dashboard, order operations, menu management, content, and settings UI.
- Calls protected admin endpoints on the shared backend; it never connects directly to MongoDB.
- A failure in this frontend does not take down the customer-facing sales website.

### Admin Authentication

- The admin website acts as a same-origin boundary between the browser and the shared backend.
- Owner passwords are hashed with bcrypt and are never returned by the API.
- Successful login creates a high-entropy opaque session token. MongoDB stores only its SHA-256 hash.
- The browser receives the raw token in an `HttpOnly`, `SameSite=Strict` cookie; production cookies also require HTTPS.
- Sessions expire after 12 hours, or 30 days only when the owner selects “Remember me”. MongoDB removes expired sessions through a TTL index.
- Login attempts are rate-limited. Logout deletes the database session and clears the browser cookie.
- Protected admin layouts validate the session with the backend before rendering.

### Backend

- Owns MongoDB connectivity and all database models.
- Exposes versioned HTTP endpoints under `/api/v1`.
- Returns minimal public DTOs instead of raw database documents.
- Owns order creation and server-side price calculation.
- Will own authentication, delivery-radius validation, and online payment orchestration.

## Implemented API Endpoints

### `GET /health`

Returns backend service health without exposing database credentials.

### `GET /api/v1/menu`

Returns the active public categories and products as a minimal storefront DTO.

### `POST /api/v1/orders`

Accepts customer, fulfilment, product identifiers, quantities, notes, and legal acceptance. It does not accept browser-calculated prices. The backend reloads every product from MongoDB, calculates cents-based totals, applies the restaurant delivery fee and minimum, creates an immutable order snapshot, and auto-accepts the order.

Version 1 currently accepts cash payment only. The endpoint is rate-limited to ten attempts per minute per client.

Successful responses contain the public order number, status, server-calculated totals, and a one-time tracking token. Only the token hash is stored in MongoDB.

### `POST /api/v1/orders/:orderNumber/tracking`

Accepts the high-entropy tracking token in the request body and hashes it before lookup. A valid order number without the matching token returns the same `404` response as an unknown order. The endpoint is rate-limited and returns only the public status timeline, fulfilment type, item snapshots, and totals. Customer contact details and delivery address are never included.

The customer-facing URL stores the raw token in the browser fragment (`#token=...`). URL fragments are not sent in the page request, keeping the token out of normal server access logs. The browser exchanges it directly with the tracking endpoint after the page loads.

### `GET /api/v1/admin/orders`

Requires a valid Restaurant Owner session. Returns the latest orders as an admin-only DTO containing customer contact data, fulfilment details, immutable item snapshots, server-calculated totals, status history, and the currently allowed workflow transitions. The endpoint supports bounded search, status filtering, and a maximum result limit of 100.

### `GET /api/v1/admin/dashboard`

Requires a valid Restaurant Owner session. MongoDB aggregates today’s orders, non-cancelled revenue, active/completed fulfilment, unique customers, current-month totals, average order value, seven-day chart data, and the latest active orders. Calendar boundaries and chart grouping use `RESTAURANT_TIME_ZONE` rather than the server machine’s timezone; the reusable template defaults to `Europe/Berlin`.

### `PATCH /api/v1/admin/orders/:orderNumber/status`

Requires a valid Restaurant Owner session. Updates an order only through a server-enforced transition compatible with its fulfilment type. Delivery and pickup workflows cannot use each other’s states, terminal orders cannot be reopened, and concurrent changes return a conflict instead of silently overwriting data. Every successful change appends a timestamped status-history record.

### Admin Menu Endpoints

`GET /api/v1/admin/menu` returns all categories and products, including hidden and unavailable records. Protected create/update endpoints under `/api/v1/admin/menu/categories` and `/api/v1/admin/menu/products` validate bilingual fields, integer-cent prices, category relationships, unique immutable slugs, display order, dietary labels, visibility, and availability. Version 1 uses reversible active/inactive flags rather than hard deletion so historical order snapshots and stable storefront identifiers remain safe.

The public `GET /api/v1/menu` continues to return only active categories and products. As a result, an owner’s saved menu changes flow to the sales website without giving either frontend direct database access.

### Product Options

`PATCH /api/v1/admin/menu/products/:id/options` replaces the managed size and extra collections after validating unique stable keys, German/English names, non-negative integer-cent price deltas, limits, and active flags. Existing keys cannot be removed or renamed; they are deactivated instead, protecting open carts and historical references.

The public menu returns only active options. The customer selects at most one size and any number of extras, the cart shows the configured option names and estimated price, and checkout submits only option keys. The backend reloads the current product, rejects inactive or unknown keys, calculates every price delta itself, and stores localized immutable option snapshots on the order.

### Admin Customers

`GET /api/v1/admin/customers` requires a valid Restaurant Owner session and aggregates guest orders by normalized email address. It returns bounded customer summaries plus total customers, returning customers, order count, non-cancelled spend, and average customer value. Search is limited to name, email, and phone.

`GET /api/v1/admin/customers/:customerRef` returns the selected guest's contact details and latest 50 order summaries. The URL uses an opaque MongoDB order identifier rather than placing personal data such as an email address in the path.

Version 1 does not create customer accounts or store customer passwords. Customer Management is an operational view derived from guest checkout records; customer registration and sign-in remain Version 2 scope.

### News Ticker Content

`GET /api/v1/admin/content/news-ticker` and its protected create/update endpoints let the Restaurant Owner manage multiple German/English announcements. Every entry supports draft or published status, active/inactive visibility, an optional internal or HTTPS link, optional publication start/end timestamps, validated six-digit background/text colours, and numeric display order. The DTO includes the last update time and a snapshot of the responsible administrator.

The backend rejects unsafe URL protocols, malformed colours, invalid MongoDB identifiers, empty updates, and publication windows whose end is not after their start. Content is deactivated instead of hard-deleted so it can be restored safely.

`GET /api/v1/content/news-ticker` is public and returns only active, published messages inside their publication window. English content falls back to German. The sales website rotates multiple messages every six seconds, respects reduced-motion preferences, localizes internal links, and treats the ticker as optional content so a ticker API failure cannot take menu or checkout pages offline.

The idempotent demo seed creates one published bilingual announcement only when it does not already exist. Later seed runs do not overwrite edits made by the Restaurant Owner.

### Header and Navigation Content

`GET/PATCH /api/v1/admin/content/header` manages the storefront display name, optional logo URL, location label, bilingual Order Now button, language-switcher visibility, and phone-shortcut visibility. Protected navigation create/update endpoints manage stable keys, German/English labels, safe destinations, display order, active state, and separate desktop/mobile visibility. Every save records the responsible administrator and update time.

Navigation destinations accept locale-neutral internal paths, page anchors, or HTTP/HTTPS URLs. Executable and protocol-relative URLs are rejected. Existing stable keys are immutable and duplicate keys return a conflict. Content is deactivated rather than hard-deleted.

The seeded `menu` navigation entry is a required ordering route. The backend prevents changing its destination away from `/menu` or deactivating it; UI disabling is only an additional convenience and is not the security boundary. Cart and checkout routes remain owned by application code and cannot be removed through content settings.

`GET /api/v1/content/header` returns only active navigation entries with English-to-German fallback and the configured restaurant phone number. The sales website localizes neutral internal links for German or English, separates desktop/mobile visibility, safely opens external links, and keeps Cart available independently of editable navigation. If optional header content cannot be loaded, a built-in ordering-safe header preserves access to Menu and Cart.

The idempotent seed creates the master header configuration only when missing, so subsequent seed runs do not overwrite Restaurant Owner changes.

### Homepage Slider Content

`GET /api/v1/admin/content/slider` returns the global enable state and all homepage slides, including drafts and inactive/expired entries. Protected settings, create, and update endpoints manage German/English titles, subtitles and button labels; safe button destinations; optional desktop/mobile image URLs; left/center/right text position; overlay darkness; display order; draft/published status; active visibility; and optional publication windows. Every settings or slide save records the responsible administrator and update time.

The backend accepts only HTTP/HTTPS image URLs and safe internal, anchor, or HTTP/HTTPS button links. Overlay values are bounded to 0–90 percent, schedules must end after they start, and a button destination cannot exist without its required German label (or vice versa). Slides are deactivated rather than hard-deleted.

`GET /api/v1/content/slider` returns the global enable switch plus only active, published slides inside their publication window. English copy falls back to German and a missing mobile image falls back to the desktop image. The homepage rotates multiple slides every seven seconds, provides manual controls, respects reduced-motion preferences, localizes neutral internal links, and safely opens external links.

When the slider is disabled, has no live slides, or cannot be loaded, the original ordering-safe static hero remains available. A slide without image URLs uses the template brand gradient, making image hosting optional during initial setup.

The idempotent seed creates one editable published bilingual demo slide and enables the slider only when its records are missing; later seed runs do not overwrite Restaurant Owner changes.

### About Us Content

About Us uses an explicit versioned-content workflow rather than writing form edits directly to the public website. `GET /api/v1/admin/content/about` returns the editable draft, current published snapshot, publication metadata, unpublished-change state, and up to ten previous published revisions. `PATCH /api/v1/admin/content/about/draft` validates and saves the working copy. `POST /api/v1/admin/content/about/publish` atomically archives the previous publication and promotes the saved draft. Unchanged drafts cannot create duplicate revisions. A protected revision endpoint restores an earlier snapshot into the draft for review; restoration never changes the public website until it is published.

The content payload includes German/English eyebrow, heading and formatted multi-line description; optional main/secondary HTTP(S) images; bilingual image alt text; up to six bilingual highlights/facts; image-left/image-right layout; and section visibility. German is required and English falls back to German. When an image URL is configured, accessible German alt text is required. Unsafe media protocols are rejected.

`GET /api/v1/content/about` returns only the published snapshot. The bilingual homepage renders the configured layout, images, descriptions and highlights; hiding a published section removes it from the page. If the optional content API is unavailable, an ordering-safe built-in About section preserves the public page instead of failing the restaurant website.

Every draft save and publication records the responsible administrator. Publications record a separate publisher identity, so editing and publishing audit events are not conflated. The idempotent seed creates both initial draft and published snapshots only when the About document is missing and never overwrites later owner edits.

### Order Section Content

The homepage ordering call-to-action follows the same explicit draft and publication model as About Us. `GET /api/v1/admin/content/order-section` returns the editable draft, published snapshot, audit metadata, unpublished-change state, revision history, and a read-only view of the current fulfilment configuration. Protected draft, publish, and revision-restore endpoints keep incomplete edits away from the public website. Publishing archives up to ten prior snapshots, while restoration only changes the draft until the owner publishes it.

The presentation payload contains bilingual heading, supporting text, button label, delivery label and pickup label; an optional HTTP(S) background image; a validated six-digit background colour; and section visibility. German copy is required and English falls back to German. The customer button always targets the locale-specific Menu route, so editable content cannot break the ordering journey.

Delivery availability, radius, flat fee, minimum order and pickup availability are operational settings owned by the Restaurant record, not duplicated in content. The admin preview shows them read-only, and `GET /api/v1/content/order-section` combines the published presentation with the live operational values. The storefront only renders enabled fulfilment modes and formats prices from integer cents in EUR.

The storefront applies a contrast-aware foreground when only a colour is configured and a dark overlay when an image is configured. A validated built-in fallback keeps the ordering call-to-action functional if the optional content API is unavailable. The idempotent seed creates the initial draft and published Order Section only when the singleton document is absent, preserving later Restaurant Owner edits.

### Gallery Content

Gallery Management uses the same protected draft, intentional publish, and revision-restore workflow as the other versioned homepage sections. The admin DTO contains the saved draft, current publication, audit identities and timestamps, unpublished-change state, and up to ten earlier publication snapshots. Restoring a revision only replaces the draft; the public website changes only after a separate publish action.

The gallery payload includes bilingual eyebrow, heading and optional description, section visibility, and up to twelve ordered images. Each image has a stable unique key, an HTTP(S) source URL, required German alt text, optional English alt text and bilingual captions, a numeric display order, and an active state. English accessibility text and captions fall back to German. Invalid protocols, duplicate keys, missing German alt text, excess items and invalid revision references are rejected by the backend.

`GET /api/v1/content/gallery` returns only the published section and only active images, sorted by display order. The storefront renders them in a responsive mosaic with semantic figures and accessible image roles. If the optional API fails or the publication contains no active images, the gallery stays hidden without affecting Menu, Cart or Checkout.

Version 1 accepts already-hosted image URLs. Binary upload, transformation and media-library storage require a separate object-storage integration and remain outside this slice. The idempotent development seed creates three editable demonstration images only when the Gallery singleton is absent and never overwrites later owner changes.

### Testimonials Content

Testimonials Management is a versioned homepage content singleton with protected draft, publish and revision-restore endpoints. The owner can edit bilingual section copy and up to twelve guest testimonials. Each testimonial has a stable unique key, customer name, bilingual customer detail and quote, optional HTTP(S) avatar, integer rating from one to five, display order, and active state. German section copy and quotes are required; English falls back to German.

Publishing archives the previous snapshot and retains the latest ten revisions. Restoring an earlier publication only places it in the draft, so public content cannot change accidentally. Every save and publication records the responsible administrator and timestamps. The backend rejects unsafe avatar protocols, duplicate keys, invalid ratings, excess items and invalid revision identifiers.

`GET /api/v1/content/testimonials` exposes only the published snapshot and active testimonials sorted by display order. The storefront renders accessible rating labels, quotes and avatar fallbacks in a responsive card layout. If the optional API is unavailable, the built-in fallback hides the section without affecting restaurant ordering. The idempotent seed creates three editable demonstration testimonials only when the singleton is missing.

### Contact, Opening Hours and Location

Contact information is operational restaurant data rather than independently versioned marketing content. `GET/PATCH /api/v1/admin/contact-settings` lets the authenticated Restaurant Owner manage the public email, phone, postal address, map coordinates, bilingual section heading and description, section/map visibility, map zoom, and the complete seven-day opening schedule. Saving updates the live Restaurant record immediately, and the UI labels this action **Save & Publish** to make that consequence explicit. The responsible administrator and update timestamp are retained.

Version 1 supports one opening interval per weekday. Closed days use an explicit state, and overnight intervals such as `18:00–02:00` are valid. Server validation requires all seven unique weekdays, valid 24-hour times on open days, paired latitude/longitude values within geographic bounds, a two-letter country code, valid optional email, required postal address, and German content with English fallback.

`GET /api/v1/contact` returns a minimal public DTO. The homepage renders bilingual contact copy, clickable email/phone actions, weekly hours, a coordinate-based map when enabled, and an external map link. The global footer reads the same DTO instead of duplicating restaurant contact values in frontend configuration. If coordinates are unavailable, the contact section provides a usable address fallback.

No message-submission form is exposed until a transactional email provider, abuse protection, consent copy, delivery-state handling and retention rules are configured. Version 1 therefore uses dependable `mailto:` and `tel:` contact actions rather than displaying a form that could silently lose customer enquiries. The development seed adds hours, content defaults and Berlin coordinates only when those fields are absent.

### General Restaurant Settings

`GET/PATCH /api/v1/admin/general-settings` manages the Restaurant record as the source of truth for restaurant name, logo, bilingual tagline, enabled/default languages, theme colours, global online-ordering state, delivery/pickup availability, delivery radius, flat fee, minimum delivery order, and ASAP/scheduled fulfilment. The restaurant slug and EUR currency are protected read-only identifiers. German must remain enabled, the selected default must be enabled, and active online ordering requires at least one fulfilment method and one timing method.

Operational settings publish immediately through an explicit **Save & Publish** action and record the responsible owner. The backend stores prices in integer cents, validates delivery bounds and six-digit theme colours, and continues to calculate authoritative checkout prices. Automatic order acceptance remains enabled under the approved Version 1 workflow and cannot be disabled from the UI.

`GET /api/v1/restaurant-settings` provides a minimal public DTO. The storefront root redirects to the configured default language, disabled languages return the normal not-found state, and the language switcher hides when only German is active. Cart and Checkout use the live delivery fee, delivery minimum and enabled fulfilment/timing methods instead of frontend constants. Online-ordering pause disables checkout while leaving the Menu browsable. The backend independently enforces every switch when an order is submitted.

Restaurant identity is synchronized with Header & Navigation so the public header has one name/logo source. Page metadata, footer tagline, public contact identity and core theme CSS tokens also consume the Restaurant settings. Cash remains the only enabled Version 1 payment method. Card, PayPal and automatic printer controls are intentionally read-only until their secure provider integrations exist.

### Administrator Users

`GET /api/v1/admin/users` returns the authenticated restaurant's administrator list with Primary Owner, account status, invitation status, MFA status, last-login, creation date and active-session counts. Existing single-owner installations are safely migrated by assigning the oldest active owner as Primary Owner when no primary marker exists. A partial unique index prevents multiple Primary Owners.

`PATCH /api/v1/admin/users/:userId/status` activates or deactivates another owner. The backend—not the UI—blocks self-deactivation and deactivation of the final active Primary Owner. Deactivation immediately revokes every session belonging to that account. `POST /api/v1/admin/users/:userId/revoke-sessions` supports explicit all-device sign-out and reports when the current administrator revoked their own session.

The admin Users page displays live owner and session state and requires confirmation before security-sensitive actions. Secure email invitations, password-recovery delivery, authenticator-app MFA and security notifications remain disabled until the required transactional email, secret-protection and audit infrastructure is implemented; the interface does not simulate these controls.

## Local Ports

- Sales website: `http://localhost:3000`
- Admin website: `http://localhost:3001`
- Backend: `http://127.0.0.1:4000`
- Backend health check: `http://127.0.0.1:4000/health`

## Commands

Run these commands from the ForkSuite root:

```bash
npm run dev
npm run lint
npm run build
npm run db:seed
npm run admin:create-owner
```

`npm run dev` starts all three applications. `npm run db:seed` is idempotent and can be run again without creating duplicate demo records.

To create or replace the single Version 1 restaurant owner, set `ADMIN_OWNER_EMAIL`, `ADMIN_OWNER_NAME`, and a unique 12+ character `ADMIN_OWNER_PASSWORD` in `backend/.env.local`, then run `npm run admin:create-owner`. Re-running the command updates the password and revokes all existing admin sessions.

## Environment Ownership

- `backend/.env.local` contains MongoDB and other backend-only secrets.
- `sales-website/.env.local` contains customer website server configuration, never database credentials.
- `admin-website/.env.local` contains admin website server configuration, never database credentials.
- Real `.env.local` files are ignored by Git; only `.env.example` files are committed.
