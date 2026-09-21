# Requirements Decision Log

| ID | Date | Decision | Status |
|---|---|---|---|
| REQ-001 | 2026-07-25 | Customer selects Delivery or Pickup during checkout after building the cart. | Approved |
| REQ-002 | 2026-07-25 | Delivery eligibility uses a configurable straight-line radius and one flat delivery fee. | Approved |
| REQ-003 | 2026-07-25 | Minimum order applies only to product subtotal for Delivery; Pickup has no minimum. | Approved |
| REQ-004 | 2026-07-25 | Version 1 supports ASAP and scheduled orders. | Approved |
| REQ-005 | 2026-07-25 | Time slots do not have automatic maximum-order capacity in Version 1. | Approved |
| REQ-006 | 2026-07-25 | Cash on Delivery, Cash on Pickup, Card, and PayPal are supported. | Approved |
| REQ-007 | 2026-07-25 | Refunds are full-only in Version 1; partial refunds are future scope. | Approved |
| REQ-008 | 2026-07-25 | Valid orders are accepted automatically. | Approved |
| REQ-009 | 2026-07-25 | Customer self-cancellation is not supported after automatic acceptance. | Approved |
| REQ-010 | 2026-07-25 | Automatic thermal-printer integration is deferred. | Approved |
| REQ-011 | 2026-07-25 | Email, dashboard, sound, and browser notifications are included; SMS and WhatsApp are excluded. | Approved |
| REQ-012 | 2026-07-25 | Delivery and Pickup checkout fields are defined; email and phone are required. | Approved |
| REQ-013 | 2026-07-25 | Prices are tax-inclusive and use configurable tax classes. | Approved |
| REQ-014 | 2026-07-25 | Order summary uses a simple Items, Fee, Discount, Tip, and Total format. | Approved |
| REQ-015 | 2026-07-25 | Version 1 includes configurable fixed and percentage promo codes. | Approved |
| REQ-016 | 2026-07-25 | Version 1 includes configurable customer tips. | Approved |
| REQ-017 | 2026-07-25 | Guest cart persists for 24 hours and is revalidated before checkout. | Approved |
| REQ-018 | 2026-07-25 | Guest tracking is available through secure email links and website lookup using order number plus email. | Approved |
| REQ-019 | 2026-07-28 | The Gastrofox Restaurant Admin demo is the approved reference for the admin panel's overall UI, sidebar structure, page grouping, and functional baseline. The implementation will use original production-ready code and configurable restaurant branding. | Approved |
| REQ-020 | 2026-07-28 | The Users page remains visible in Version 1 and manages Restaurant Owner administrator access; separate Manager and Staff permissions remain future scope. | Approved |
| REQ-021 | 2026-07-28 | The Restaurant Owner Dashboard includes live summary cards, current orders, automatic updates, new-order acknowledgement, operational actions, date-filtered statistics, and revenue/order charts. | Approved |
| REQ-022 | 2026-07-28 | In Version 1 Dashboard reporting, New Customers represents unique guest customers from order contact information and does not represent registered customer accounts. | Approved |
| REQ-023 | 2026-07-28 | The Orders page includes Current Orders and All Orders sections, comprehensive search and filters, complete order details, valid status actions, cancellation, full refunds, browser printing, email resend, internal notes, and audited history. | Approved |
| REQ-024 | 2026-07-28 | The Orders page updates in real time across active admin devices and supports CSV export of the filtered list without exposing sensitive payment credentials. | Approved |
| REQ-025 | 2026-07-28 | Menu Management includes categories, products, reusable option groups, extras, ingredients, allergens, images, tax classes, bilingual content, drafts, publication, reordering, duplication, and manual availability. | Approved |
| REQ-026 | 2026-07-28 | Version 1 does not include automatic ingredient-level inventory; sold-out products remain visible but cannot be added to the cart. | Approved |
| REQ-027 | 2026-07-28 | Menu entities referenced by historical orders are archived, and orders retain purchase-time snapshots so later menu or price changes cannot alter historical order records. | Approved |
| REQ-028 | 2026-07-28 | The Customers page groups guest orders by normalized email and provides customer summaries, search, filters, order history, statistics, internal notes, CSV export, and individual data export without creating customer accounts. | Approved |
| REQ-029 | 2026-07-28 | Customer privacy-supporting workflows include audited export, configurable retention, and anonymization or deletion of eligible personal data without altering required financial totals or historical purchase records. | Approved |
| REQ-030 | 2026-07-28 | Version 1 does not include bulk marketing email and does not treat guest customers as marketing subscribers without separately recorded consent. | Approved |
| REQ-031 | 2026-07-28 | Website content management includes News Ticker, Header and Navigation, Slider, About Us, Order Section, Gallery, Testimonials, and Contact using German/English content, visibility, ordering, media, preview, publishing, audit, and basic revision workflows. | Approved |
| REQ-032 | 2026-07-28 | Operational settings such as delivery rules and opening hours have one authoritative source in General Settings and are not independently duplicated in website content. | Approved |
| REQ-033 | 2026-07-28 | Version 1 supports a protected email-delivery contact form but does not require a permanent admin-panel message inbox or public testimonial submission. | Approved |
| REQ-034 | 2026-07-28 | Website content management includes safe isolated media handling and basic bilingual SEO controls. | Approved |
| REQ-035 | 2026-07-28 | General Settings uses one sidebar page with sections for restaurant identity, locale, ordering, Delivery, Pickup, opening hours, payments, taxes, notifications, languages, promo codes, tips, legal content, and safe change management. | Approved |
| REQ-036 | 2026-07-28 | If Delivery and Pickup are both disabled, online checkout is disabled automatically and the Restaurant Owner receives a visible warning. | Approved |
| REQ-037 | 2026-07-28 | Restaurant configuration secrets are encrypted, never redisplayed in full, excluded from settings export, and separated from ordinary content settings. | Approved |
| REQ-038 | 2026-07-28 | German and English are enabled in Version 1, German is the required default content language, and the architecture permits additional languages such as Bengali in a future version. | Approved |
| REQ-039 | 2026-07-28 | Version 1 supports multiple administrators with the same Restaurant Owner permission set, one protected Primary Owner, secure email invitations, activation controls, session revocation, and protection against removing the last active Primary Owner. | Approved |
| REQ-040 | 2026-07-28 | Administrator authentication includes secure password hashing, generic login and recovery responses, protected single-use password reset, automated-attack controls, security notifications, and audited security events. | Approved |
| REQ-041 | 2026-07-28 | Version 1 supports authenticator-app TOTP and backup codes, with an option for the Primary Owner to require MFA for all Restaurant Owner administrators; SMS-based MFA is not required. | Approved |
| REQ-042 | 2026-07-28 | Authentication uses server-managed, revocable, expiring sessions and secure HTTPS cookies; authentication secrets are not stored in URLs or browser local storage. | Approved |
| REQ-043 | 2026-07-28 | The Template Owner or developer has no hidden access to a restaurant deployment; restaurant support access must be explicitly granted and remains revocable. | Approved |
| REQ-044 | 2026-07-28 | All Restaurant Owner Admin Panel page-level requirements are approved and later changes require controlled scope-change documentation. | Approved |
| REQ-045 | 2026-07-28 | The platform adopts measurable performance targets based on Core Web Vitals and a five-second normal-operation target for accepted orders to appear in the administration dashboard. | Approved |
| REQ-046 | 2026-07-28 | The platform targets 99.9% monthly availability for controlled components and requires safe continuity behaviour during temporary internal or external service failure. | Approved |
| REQ-047 | 2026-07-28 | Reliability controls prevent duplicate orders and repeated payment processing, preserve immutable historical snapshots, and use authoritative server time with UTC storage. | Approved |
| REQ-048 | 2026-07-28 | OWASP ASVS 5.0 is the security-verification baseline, with applicable Level 2 controls mapped during architecture and security design. | Approved |
| REQ-049 | 2026-07-28 | Each restaurant deployment requires encrypted automated backups, at least 30 days of retention, a 15-minute RPO, a four-hour RTO, and quarterly restore testing. | Approved |
| REQ-050 | 2026-07-28 | The per-deployment scalability baseline is 200 concurrent public sessions, 20 order submissions per minute, and 10 simultaneous administration sessions without lost or duplicate orders. | Approved |
| REQ-051 | 2026-07-28 | Public, checkout, guest tracking, and critical administration workflows target WCAG 2.2 Level AA. | Approved |
| REQ-052 | 2026-07-28 | Release quality includes supported-browser, performance, load, accessibility, security, localization, backup-restore, critical-flow automation, and client acceptance verification. | Approved |
| REQ-053 | 2026-07-28 | Approved non-functional targets may only be relaxed through a documented exception with impact, risk, owner approval, and mitigation. | Approved |
| REQ-054 | 2026-07-28 | Delivery and promo minimum eligibility use the applicable tax-inclusive product subtotal before promo discount; percentage tips use the discounted tax-inclusive product total and exclude the Delivery fee. | Approved |
| REQ-055 | 2026-07-28 | Checkout calculations follow one authoritative server-side sequence and the stored result is reused consistently across payment, order, confirmation, tracking, administration, email, export, and printing. | Approved |
| REQ-056 | 2026-07-28 | Older MVP wording for manual Accept/Decline and generic order statuses is superseded and synchronized with automatic acceptance, operational acknowledgement, and the approved Delivery/Pickup lifecycle. | Approved |
| REQ-057 | 2026-07-28 | Valid scheduled orders are accepted, displayed, alerted, and operationally acknowledged immediately; they also appear in an Upcoming Scheduled Orders view. | Approved |
| REQ-058 | 2026-07-28 | A separate reminder occurs at the calculated preparation start time, but the system does not automatically move the order to Preparing. | Approved |
| REQ-059 | 2026-07-28 | Later opening-hour or scheduling-setting changes do not automatically cancel or reschedule an accepted order; operational conflicts use customer contact and the approved cancellation/refund workflow. | Approved |
| REQ-060 | 2026-07-28 | Online payment uses a provisional Payment Pending order reference, and only provider webhook or server-side API verification proves payment success. | Approved |
| REQ-061 | 2026-07-28 | Unverified provisional orders expire after 30 minutes; failed or expired attempts remain audited but do not appear as active Current Orders, and the customer cart is preserved for retry. | Approved |
| REQ-062 | 2026-07-28 | A confirmed charge with failed order finalization enters Payment Review and must reconcile idempotently to exactly one accepted order or one confirmed full refund. | Approved |
| REQ-063 | 2026-07-28 | Late verified payments are revalidated before acceptance, and refund completion is never reported before provider confirmation. | Approved |
| REQ-064 | 2026-07-28 | Delivery requires a complete address that can be confidently normalized and geocoded; ambiguous results require customer correction or verified selection and cannot bypass radius validation. | Approved |
| REQ-065 | 2026-07-28 | Delivery eligibility uses precise distance and accepts an address when distance is less than or equal to the configured radius; rounded display values are not authoritative. | Approved |
| REQ-066 | 2026-07-28 | Temporary geocoding failure blocks only unverified Delivery checkout, preserves the cart, supports retry, and keeps Pickup available when enabled. | Approved |
| REQ-067 | 2026-07-28 | Accepted Delivery orders retain original and normalized addresses, validated coordinates, calculated distance, validation time, and provider status as a historical snapshot. | Approved |
| REQ-068 | 2026-07-28 | Version 1 does not permit customer-checkout or Restaurant Owner per-order bypass of the configured Delivery radius. | Approved |
| REQ-069 | 2026-07-28 | Accepted-order commercial, payment, fulfilment-method, routing-address, and total values are immutable in Version 1. | Approved |
| REQ-070 | 2026-07-28 | Permitted contact, non-routing, instruction, and fulfilment-time corrections preserve original value, corrected value, reason, administrator, and timestamp. | Approved |
| REQ-071 | 2026-07-28 | A requested commercial order change requires cancellation, a full refund when paid, and a new validated customer order; in-place repricing and manual replacement orders are not included. | Approved |
| REQ-072 | 2026-07-28 | Restaurant Owners manage safe public branding through configured colours, curated typography and style presets, logo, favicon, and social image using Draft, Preview, and Publish. | Approved |
| REQ-073 | 2026-07-28 | The master product controls layout, components, responsive behaviour, admin navigation, checkout structure, design tokens, and accessibility; arbitrary client HTML, CSS, and JavaScript are excluded from Version 1. | Approved |
| REQ-074 | 2026-07-28 | The administration layout remains consistent across restaurants and uses only restaurant name, logo, favicon, and a safe accent treatment for client branding. | Approved |
| REQ-075 | 2026-07-28 | Version 1 uses only documented strictly necessary storage by default; optional public analytics exists as a disabled-by-default feature and marketing or advertising tracking is excluded. | Approved |
| REQ-076 | 2026-07-28 | Optional analytics does not load before explicit opt-in, is off by default, provides equally accessible accept and reject actions, and cannot be required for core restaurant functionality. | Approved |
| REQ-077 | 2026-07-28 | Users can review, change, and withdraw optional consent through persistent settings, and material provider, purpose, or policy changes require renewed consent. | Approved |
| REQ-078 | 2026-07-28 | Non-essential third-party embeds remain blocked before relevant consent and use static previews or external links by default. | Approved |
| REQ-079 | 2026-07-28 | Checkout requires active acceptance of applicable Terms and cancellation/refund policy, while necessary order-data processing is explained through a separate accessible Privacy Notice rather than a general mandatory privacy-consent checkbox. | Approved |
| REQ-080 | 2026-07-28 | The final order action uses clear payment-obligation wording, with German default “Zahlungspflichtig bestellen” and English “Order and Pay”, for online and cash orders. | Approved |
| REQ-081 | 2026-07-28 | Each order retains the presented legal-document versions, language, acceptance time, final payable amount, order ID, and required Terms acceptance state without adding unnecessary device fingerprinting. | Approved |
| REQ-082 | 2026-07-28 | Published legal documents use immutable versions; new versions apply to future orders and historical orders retain their original version references. | Approved |
| REQ-083 | 2026-07-28 | A secure tracking link remains valid until 30 days after the latest final operational or financial order event unless retention, anonymization, deletion, or explicit invalidation occurs earlier. | Approved |
| REQ-084 | 2026-07-28 | Tracking tokens are unguessable, contain no customer/order data, are stored only in protected form, and are not written raw to ordinary logs. | Approved |
| REQ-085 | 2026-07-28 | Replacement-link generation and order-email correction invalidate the previous tracking link; manual order-number-plus-email lookup remains available while the applicable retained data exists. | Approved |
| REQ-086 | 2026-07-28 | Tracking-link lifetime never extends the restaurant's approved data-retention period. | Approved |
| REQ-087 | 2026-07-28 | Version 1 provides a bilingual Bestellbestätigung / Order Confirmation with verified payment wording, order details, tax breakdown, tracking, and legal-policy references. | Approved |
| REQ-088 | 2026-07-28 | Version 1 order confirmations and print views are operational documents and do not claim to be statutory invoices or fiscal receipts. | Approved |
| REQ-089 | 2026-07-28 | Fiscal invoice/receipt generation, invoice numbering, structured e-invoices, TSE/KassenSichV, DSFinV-K, POS/accounting synchronization, and credit-note workflows are excluded and may become future modules. | Approved |
| REQ-090 | 2026-07-28 | Each restaurant/client remains responsible for adviser-approved fiscal-document and accounting processes applicable to its business. | Approved |
| REQ-091 | 2026-07-28 | No tip is selected by default; preset percentages are limited to 0%–100%, custom tips are non-negative with at most two decimals, and tips are server-revalidated before submission/payment. | Approved |
| REQ-092 | 2026-07-28 | The Version 1 tip safety ceiling is the lower of 100% of discounted Items total and 50 configured-currency units; the Restaurant Owner may configure a lower fixed cap but not a higher one. | Approved |
| REQ-093 | 2026-07-28 | No tip can be collected when the discounted Items total is zero. | Approved |
| REQ-094 | 2026-07-28 | Each restaurant deployment uses one ISO currency across prices, orders, payments, refunds, reports, and exports; EUR is the initial default and fully verified Version 1 production currency. | Approved |
| REQ-095 | 2026-07-28 | Currency is selectable before the first real production order and then locked in ordinary administration; later change requires controlled migration or new-deployment review, while historical orders retain their original currency. | Approved |
| REQ-096 | 2026-07-28 | Financial calculations use currency-appropriate decimal or minor-unit rules, and order, payment-provider, and refund currencies must match exactly. | Approved |
| REQ-097 | 2026-07-28 | Customer currency switching, mixed-currency orders, automatic exchange-rate conversion, and unverified additional currencies are outside Version 1 scope. | Approved |
| REQ-098 | 2026-07-28 | Transactional email delivery does not determine order acceptance; an accepted order remains valid when email is delayed, bounced, or failed. | Approved |
| REQ-099 | 2026-07-28 | Transactional email uses a durable idempotent queue with temporary-failure retry for up to 24 hours and survives application restart. | Approved |
| REQ-100 | 2026-07-28 | Administration distinguishes Queued, Provider Accepted/Sent, provider-confirmed Delivered, Bounced, Failed, and Resent email states and alerts repeated or final failure. | Approved |
| REQ-101 | 2026-07-28 | The confirmation page provides the order number, tracking access, contact information, and delivery-state warning so customers retain proof and tracking when confirmation email fails. | Approved |
| REQ-102 | 2026-07-28 | Email queueing and logs exclude passwords, payment credentials, raw administrator sessions, and raw tracking links, and full message content is not retained longer than operationally necessary. | Approved |
| REQ-103 | 2026-07-28 | The approved public journey is Homepage → Menu → Product Details → Cart → Checkout → Order Confirmation → Guest Tracking, with supporting content, contact, legal, and language journeys. | Approved |
| REQ-104 | 2026-07-28 | German is the public default without automatic browser-language redirect; manual language choice is remembered and public routes use explicit `/de/` and `/en/` locale prefixes. | Approved |
| REQ-105 | 2026-07-28 | The homepage supports protected navigation/legal elements and configurable optional content sections, including Owner-selected Featured Categories and Featured Products. | Approved |
| REQ-106 | 2026-07-28 | Public ordering status remains visible, the menu remains browsable while closed or paused, and eligible future scheduling remains available according to approved rules. | Approved |
| REQ-107 | 2026-07-28 | Public navigation, language changes, empty states, and recoverable errors preserve cart and valid journey state wherever safe. | Approved |
| REQ-108 | 2026-07-28 | Failure journeys never report unconfirmed success, never create duplicate financial/order outcomes, preserve recoverable state, provide a next action, and do not expose secrets or cross-restaurant data. | Approved |
| REQ-109 | 2026-07-28 | Checkout rule changes, stale cart data, network loss, repeated submission, and provider failure require server revalidation and recoverable customer correction without silent replacement or charging. | Approved |
| REQ-110 | 2026-07-28 | Admin disconnection, session expiry, save failure, concurrent edits, and upload failure provide explicit safe states and never silently overwrite or falsely report success. | Approved |
| REQ-111 | 2026-07-28 | Application/database recovery includes payment reconciliation, duplicate prevention, notification recovery, consistency checks, documented recovery, and operational verification. | Approved |
| REQ-112 | 2026-07-28 | Customer and administrator errors use safe bilingual plain language, next actions, appropriate correlation identifiers, and no sensitive internal detail. | Approved |
| REQ-113 | 2026-07-28 | The client owns and directly pays for its domain, infrastructure, database/storage, payment, email, and applicable provider accounts, while the Template Owner retains the reusable master source and intellectual property. | Approved |
| REQ-114 | 2026-07-28 | The default client deliverable is a live isolated deployment, admin access, training, support, and data export rights; complete master source transfer requires a separate signed license and commercial agreement. | Approved |
| REQ-115 | 2026-07-28 | Client onboarding uses invitation-based provider access, separate data/secrets, no previous-client data, staging review, integration verification, client acceptance, controlled launch, and documented handover. | Approved |
| REQ-116 | 2026-07-28 | Applicable controller, processor, sub-processor, security, transfer, retention, return, and deletion responsibilities require a reviewed contract or AVV/DPA where applicable. | Approved |
| REQ-117 | 2026-07-28 | Client offboarding requires authorized written instruction, verified encrypted exports, client-owned account handover, access revocation, secret rotation, retention review, and documented completion. | Approved |
| REQ-118 | 2026-07-28 | Client data and media are exportable, but payment-card data, other clients' data/secrets, and reusable master intellectual property are excluded unless an explicit contract provides otherwise. | Approved |
| REQ-119 | 2026-07-28 | Material client data is not immediately deleted without authorization, export verification, and retention review; deletion or anonymization follows the approved lifecycle and backups age out by policy. | Approved |
