# Non-Functional Requirements

## Document Status

- **Phase:** Phase 1 — Requirements Engineering
- **Status:** Approved
- **Product:** Reusable Restaurant Platform Template
- **Scope:** Public website, customer ordering, guest tracking, and Restaurant Owner administration

## 1. Purpose

This document defines the measurable quality requirements for the Restaurant Platform Template. These requirements apply to each independent restaurant deployment unless a documented client agreement deliberately changes a target.

## 2. Performance

### Public Website

- Largest Contentful Paint (LCP) target: at most 2.5 seconds
- Interaction to Next Paint (INP) target: at most 200 milliseconds
- Cumulative Layout Shift (CLS) target: at most 0.1
- Core Web Vitals targets should be achieved for at least the 75th percentile of real-user visits when sufficient field data is available.
- Images must be appropriately sized, optimized, and lazy-loaded where this does not harm the primary user experience.
- Menu, product, and cart interactions must provide immediate visual feedback.

### Application Operations

- Excluding external payment, map, email, and other third-party provider time, 95% of ordinary application API requests should complete within one second under the approved baseline load.
- A successfully submitted valid order should appear in the Restaurant Owner Dashboard within five seconds under normal operating conditions.
- Long lists must use pagination, incremental loading, or another bounded-loading design.

The Core Web Vitals targets follow the current Google Web Vitals guidance:

- <https://web.dev/articles/vitals>

## 3. Availability and Service Continuity

- Target monthly availability is 99.9% for the platform components controlled by the deployment operator.
- Planned maintenance must be communicated in advance where practical.
- The system must show a clear and safe message when ordering is temporarily unavailable.
- A failure in one external provider must not crash unrelated public website or administration capabilities.
- Temporary geocoding failure must not disable Pickup or unrelated website content.
- A confirmed order must not be lost merely because the administration dashboard is temporarily unavailable.
- Retryable notification work must be retained and retried safely after a temporary provider failure.
- Transactional email queueing survives application restart and retries temporary failures for up to 24 hours without changing accepted-order validity.
- External-provider availability must be distinguished from availability of the restaurant platform itself.

Availability depends on selecting infrastructure and third-party service plans capable of supporting the approved target.

## 4. Reliability and Order Integrity

- Repeating one checkout submission must not create duplicate orders.
- Repeated payment-provider events must be handled idempotently.
- Order and payment operations must use stable idempotency controls where relevant.
- Order creation must be atomic; an incomplete order cannot be silently presented as accepted.
- Prices, discounts, fees, tips, minimums, and totals are recalculated and validated authoritatively on the server before submission and payment.
- Financial calculations use currency-appropriate decimal or integer-minor-unit rules rather than binary floating-point arithmetic.
- Order, payment, and refund currency must match exactly.
- A confirmed charge that cannot immediately finalize an order must reconcile to exactly one accepted order or one confirmed full refund.
- Payment and refund reconciliation work must survive temporary application or provider failure and remain operationally visible.
- Historical product, option, price, tax, fee, discount, tip, and relevant setting snapshots must remain unchanged.
- Accepted-order commercial values are immutable; permitted operational corrections preserve original and corrected values with audit metadata.
- Concurrent administration actions must use safe validation to prevent invalid state transitions.
- Server time is authoritative for order, payment, scheduling, and audit operations.
- Database timestamps are stored in UTC and displayed using the restaurant's configured time zone.
- Retried background tasks must not send duplicate customer-visible actions without an explicit recorded reason.

## 5. Security

- OWASP Application Security Verification Standard (ASVS) 5.0 is the security-verification baseline.
- Applicable ASVS Level 2 controls will be mapped during architecture and security design.
- All production traffic uses HTTPS.
- Authentication, authorization, and business-rule validation are enforced on the server.
- The platform implements the approved secure session, password, recovery, and MFA requirements.
- Guest tracking uses unguessable, revocable, expiring bearer links whose raw tokens and customer data are not written to ordinary logs.
- The platform protects against common injection, cross-site scripting, cross-site request forgery, unsafe file upload, automated login, and access-control attacks.
- Secrets remain outside source code, repository history, ordinary content, logs, and client-visible responses.
- Payment credentials are encrypted and access-controlled.
- Production errors do not expose stack traces, credentials, tokens, internal paths, or unnecessary implementation details.
- Dependencies and application components are included in a vulnerability-review process.
- Critical security updates use a prioritized response process.
- Restaurant-deployment isolation is included in security testing.
- Security-sensitive actions are auditable without recording the secrets involved.

Reference:

- <https://owasp.org/www-project-application-security-verification-standard/>

## 6. Privacy

- The platform collects only personal data required for a documented purpose.
- Delivery addresses sent to a geocoding provider are limited to the data required for address validation and are covered by the deployment's privacy and provider documentation.
- Each personal-data field must have a defined operational, contractual, legal, or user-requested purpose.
- Necessary order processing is not misleadingly bundled into a general optional-consent control; optional consent purposes remain separate.
- Restaurant-configurable retention and supported anonymization processes are required.
- Customer data export and privacy-request workflows follow the approved customer requirements.
- Marketing consent remains separate from transactional order processing.
- Optional public analytics is disabled by default and does not load before applicable explicit consent.
- Refusing optional analytics does not reduce ordering or other core service functionality.
- Consent withdrawal remains accessible and stops future optional analytics processing.
- Logs, analytics, and monitoring must not contain unnecessary personal data.
- Data belonging to one restaurant deployment must not be exposed to another restaurant.
- Production personal data is not used by default in development or testing environments.
- The restaurant/client remains responsible for determining applicable legal, tax, and accounting retention rules with qualified advisers.

These requirements are informed by EU data-protection principles including purpose limitation, data minimisation, storage limitation, integrity, and confidentiality:

- <https://commission.europa.eu/law/law-topic/data-protection/rules-business-and-organisations/principles-gdpr/overview-principles/what-data-can-we-process-and-under-which-conditions_en>

## 7. Backup and Disaster Recovery

Each restaurant deployment requires:

- Automated database backup
- Point-in-time recovery or an equivalent transaction-backup capability
- Encryption of backups in transit and at rest
- Logical isolation of backups from the active production application
- Minimum backup retention of 30 days
- Recovery Point Objective (RPO): no more than 15 minutes
- Recovery Time Objective (RTO): no more than four hours
- Backup of uploaded media and required content assets
- A documented restore process
- A restore test at least quarterly
- Documentation of restore-test results and corrective actions
- An agreed data-export process for client offboarding

The chosen infrastructure and service plan must be capable of meeting these targets.

## 8. Scalability Baseline

Each independent restaurant deployment must support at least:

- 200 concurrent public sessions
- 20 order submissions per minute
- 10 simultaneous administration sessions

Under the approved baseline load:

- Orders must not be lost or duplicated.
- Critical performance targets should remain within their defined limits.
- Large menus and order histories must remain usable through bounded queries and pagination.
- Static assets and images must be compatible with caching and CDN delivery.
- Application capacity must be capable of vertical or horizontal improvement without redesigning restaurant business rules.

## 9. Accessibility

The public website, checkout, guest order tracking, and critical administration workflows target WCAG 2.2 Level AA.

Requirements include:

- Keyboard-only operation
- Visible focus
- Programmatically available names, roles, values, and status messages
- Correct headings and landmarks
- Sufficient colour contrast
- Accessible validation and error messages
- Meaningful image alternatives
- Visual alternatives for sound-based alerts
- Keyboard-accessible alternatives to drag-and-drop actions
- Support for browser zoom and responsive reflow
- Correctly declared German and English page and content languages
- Accessible authentication and form completion

Reference:

- <https://www.w3.org/TR/WCAG22/>

## 10. Device and Browser Support

- The public website is responsive from a 360-pixel mobile viewport through large desktop layouts.
- The administration interface supports practical tablet use.
- The supported desktop baseline is the latest two major versions of Chrome, Edge, Firefox, and Safari at release time.
- The supported mobile baseline includes current Chrome on Android and Safari on iOS.
- Critical interactions support touch and keyboard input.
- Internet Explorer is not supported.
- If a critical browser capability is unavailable, the user receives a clear message before starting an order that cannot be completed.

The exact release-time browser matrix must be recorded and verified before each production release.

## 11. Monitoring, Logging, and Alerting

- Application availability monitoring
- Error-rate monitoring
- Order-creation failure alerting
- Payment-event processing failure alerting
- Email-delivery failure monitoring
- Alerting for repeated or final transactional email failure
- Backup failure alerting
- Database and storage capacity alerting
- Real-time administration connection health
- Structured application logs
- Correlation identifiers and order identifiers for operational diagnosis
- Environment separation in logs and alerts
- Documented alert ownership and response path

Passwords, payment secrets, reset tokens, MFA secrets, raw session identifiers, and unnecessary personal data must not be written to logs.

## 12. Maintainability

- Restaurant-specific identity, content, credentials, and business settings remain configuration rather than hardcoded source values.
- Restaurant branding uses validated master-product design tokens and curated presets rather than arbitrary client CSS or script.
- The product maintains one controlled master platform.
- Client-specific extensions use a documented extension mechanism and do not create uncontrolled source forks.
- Database migrations are versioned and reversible where practical.
- Architecture, configuration, deployment, backup, restore, and operational procedures are documented.
- Critical customer, order, payment, and administration flows have automated tests.
- Formatting, linting, type checking, and required tests form delivery-quality gates.
- Dependencies are controlled, reviewed, and updated through a documented process.
- Breaking data or configuration changes require a migration and rollback plan.
- Product decisions and externally visible changes are recorded in decision logs and release notes.

## 13. Localization Quality

- Customer-visible and administrator interface text is not hardcoded into business logic.
- German and English use the approved translation and fallback rules.
- Currency, numbers, dates, and times use restaurant locale configuration.
- Each deployment has one active currency; EUR is the initial verified production baseline, and additional currencies require currency-specific payment, formatting, tax, rounding, and refund verification before enablement.
- Missing required German content blocks publication where the approved content rules require it.
- Translation completeness is visible to the Restaurant Owner.
- Additional languages can be introduced without redesigning order, menu, or content data structures.

## 14. Release Quality and Verification

Before a production release, the verification scope includes:

- Customer order journey end-to-end tests
- Delivery-radius and minimum-order tests
- Cash, Card, and PayPal success and failure tests
- Duplicate-submission and repeated-payment-event tests
- Admin order-management tests
- Menu, content, settings, and authorization tests
- German and English tests
- Accessibility tests
- Security verification
- Backup and restore test
- Supported browser and device tests
- Performance and baseline load tests
- Client acceptance testing

No release is approved solely because it builds successfully. Critical acceptance criteria, security controls, and operational readiness must also pass.

## 15. Controlled Exceptions

If a client deployment cannot meet one of these targets because of an explicitly selected hosting plan, third-party provider, budget, or business constraint:

1. The exception must be documented.
2. The user impact and risk must be explained.
3. The responsible owner must approve it.
4. A mitigation or future improvement must be recorded where appropriate.
