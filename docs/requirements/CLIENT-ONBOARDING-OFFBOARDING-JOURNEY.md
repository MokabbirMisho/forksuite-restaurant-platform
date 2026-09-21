# Client Onboarding and Offboarding Journey — MVP Version 1

## Document Status

- **Phase:** Phase 1 — Requirements Engineering
- **Status:** Approved
- **Product:** Reusable Restaurant Platform Template
- **Commercial baseline:** Client-owned business accounts and data; Template Owner-owned reusable master product

## 1. Purpose

This document defines the lifecycle for turning the clean master product into an independent restaurant deployment, launching it safely, operating and maintaining it, and later returning or deleting client data through a controlled offboarding process.

## 2. Default Ownership and Payment Model

| Item | Default Owner / Payer |
|---|---|
| Reusable master platform source and intellectual property | Template Owner / Developer |
| Restaurant domain | Client |
| Hosting or application platform plan | Client |
| Production database and storage plan | Client |
| Payment-provider account and transaction fees | Client |
| Restaurant business and customer data | Client |
| Client logo, photos, menu, and supplied content | Client |
| Restaurant-specific configuration | Client business data |
| Master updates and maintenance process | Template Owner / Developer |
| Legal, tax, allergen, and business-content accuracy | Client and qualified advisers |

Recurring provider bills are paid directly by the client by default. The Developer receives only the access required to configure or maintain the service and does not become the owner of the client's provider accounts.

## 3. Default Client Deliverable

The standard client package provides:

- Live branded restaurant website
- Restaurant Owner administration access
- Client-owned domain
- Client-owned infrastructure and payment accounts
- Independent deployment, database, storage, and secrets
- Client ownership of restaurant business and customer data
- Training and operational documentation
- Agreed support and maintenance
- Data export and controlled offboarding rights

The client does not receive the complete reusable master source code by default. Source or license transfer requires an explicit separate signed agreement and commercial scope.

## 4. Sales and Qualification

Before accepting a client project, confirm:

- Restaurant type
- Delivery and Pickup needs
- Restaurant location and intended Delivery radius
- Menu size and option complexity
- Required languages
- Payment methods
- Expected launch date
- Existing domain, website, POS, and provider relationships
- Branding and content readiness
- Budget and recurring provider costs
- Whether the approved master MVP satisfies the business need
- Whether any client-specific or out-of-scope feature is requested

An out-of-scope request receives a separate impact, schedule, architecture, security, and price review.

## 5. Contract and Responsibility Confirmation

Before technical setup, written agreement covers:

- Deliverables
- Setup fee
- Maintenance or support fee
- Client-paid recurring services
- Payment schedule
- Timeline and client-dependency assumptions
- Content and legal responsibility
- Source-code and license boundary
- Data ownership
- Support response expectations
- Change-request process
- Termination and offboarding process
- Backup and recovery targets
- Third-party provider dependencies
- Applicable liability and qualified legal/tax review

## 6. Privacy and Processor Agreement

The restaurant ordinarily determines the purposes of customer and order data processing for its business.

Where the Developer, maintenance provider, hosting provider, or another service processes personal data on the client's behalf, the parties determine and document the applicable controller, processor, sub-processor, and transfer relationships with qualified advisers.

Where applicable, an AVV/DPA or equivalent processor agreement covers:

- Documented processing instructions
- Confidentiality
- Technical and organizational security measures
- Data categories, data subjects, purposes, and duration
- Retention, return, and deletion
- Incident and data-subject-request assistance
- Approved sub-processors
- Processing locations and international transfers
- End-of-contract responsibilities

Reference:

- European Commission controller/processor guidance: <https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/obligations/controllerprocessor/can-someone-else-process-data-my-organisations-behalf_en>
- European Commission controller/processor standard contractual clauses: <https://commission.europa.eu/publications/publications-standard-contractual-clauses-sccs_en>

The contract and legal role allocation are approved by the parties and their advisers; the product documentation is not a substitute for legal advice.

## 7. Client-Owned Accounts

The client creates and owns the applicable:

- Domain registrar account
- Hosting or application platform account
- Database and storage account
- Card-payment provider account
- PayPal business account
- Transactional email account
- Map or geocoding provider account
- Optional analytics account

The Developer is granted invitation-based or role-based access. Password sharing is not the default access method, and MFA is enabled where supported.

## 8. Client Intake Checklist

The client supplies:

- Legal and public restaurant name
- Address, coordinates, phone, and email
- Logo, favicon, colours, and typography preference
- German and English website content
- Menu, categories, and products
- Prices, sizes, variations, and extras
- Ingredients, allergens, and additives
- Adviser-approved tax-class instructions
- Delivery radius, fee, and minimum
- Opening hours and special hours
- Preparation and scheduling rules
- Required payment methods
- Provider business-verification information directly to the provider
- Legal pages and policy content
- Gallery and testimonial assets with publication permission
- Domain or DNS access invitation

The client confirms ownership or sufficient permission for supplied content and media.

## 9. Creating an Independent Restaurant Deployment

The Developer:

1. Selects an approved clean master version.
2. Creates a new independent client project.
3. Creates separate production database and storage.
4. Generates unique environment secrets.
5. Removes all demo and unrelated restaurant data.
6. Applies restaurant identity and configuration.
7. Imports German and English content.
8. Imports or configures the menu.
9. Configures Delivery, Pickup, ordering, and scheduling rules.
10. Connects test integrations.
11. Publishes an isolated staging environment.

Data from an existing or previous client is never used to seed another client deployment.

## 10. Branding and Content Approval

The client reviews in staging:

- Logo, colours, and theme
- Homepage and public navigation
- Menu and prices
- German and English content
- Gallery and Contact
- Mobile, tablet, and desktop presentation
- Legal content
- Allergens and dietary information
- Delivery and Pickup information

The client provides written content approval.

The Developer does not independently guarantee legal, tax, allergen, or client-supplied factual accuracy.

## 11. Integration Setup

### Domain

- The client buys and owns the domain.
- The Developer receives scoped DNS access.
- Staging-to-production mapping is planned.
- HTTPS and TLS are verified.
- Existing email and other DNS records are reviewed before change.
- A DNS rollback plan is documented.

### Payment

- The client completes provider business verification.
- Test mode is verified end to end.
- Live credentials are configured through the approved secure process.
- Provider webhooks and server verification are tested.
- Refund capability is tested where the provider and test environment permit it.
- Funds settle directly to the client's provider account.

### Email

- The client approves the sender domain and address.
- SPF, DKIM, and applicable DMARC configuration are reviewed.
- Confirmation, status, cancellation, refund, contact, and security emails are tested.
- Bounce and failure monitoring is verified.

## 12. Pre-Launch Verification

Launch requires:

- Client acceptance testing
- Menu and price approval
- Delivery-radius test addresses
- Opening-hour and scheduling tests
- Cash, Card, and PayPal tests
- Order, cancellation, and refund tests
- Email tests
- German and English tests
- Mobile and supported-browser tests
- Accessibility and security checks
- Backup and restore evidence
- Monitoring and alert verification
- Restaurant Owner training
- Client legal-content approval
- Signed production launch checklist

## 13. Controlled Go-Live

1. Take a final backup or snapshot.
2. Review and lock production configuration for launch.
3. Verify live payment mode.
4. Apply the planned domain or DNS change.
5. Verify HTTPS.
6. Run an approved low-value live order where appropriate.
7. Confirm receipt and acknowledgement in the Dashboard.
8. Verify tracking, email, and status changes.
9. Observe monitoring during the launch period.
10. Record client launch acceptance.

If an old website exists, the agreed rollback path remains available during the launch window.

## 14. Handover

The client receives:

- Restaurant Owner account
- Administration guide
- Order-management guide
- Menu and website-content guide
- Settings guide
- Payment and refund guide
- Backup and incident contacts
- Provider-account inventory
- Recurring-cost inventory
- Support and change-request process
- Data-export instructions
- Known limitations and out-of-scope list

Passwords and payment credentials are not placed in plaintext documentation.

## 15. Maintenance Responsibilities

According to the support contract, the Developer can provide:

- Master security updates
- Dependency updates
- Bug fixes
- Monitoring response
- Backup and restore oversight
- Browser and provider compatibility updates
- Documented releases
- Client-specific change estimates

The client:

- Pays provider invoices
- Renews the domain
- Maintains legal, menu, pricing, allergen, and business information
- Keeps payment accounts active and compliant
- Maintains authorized Restaurant Owner users
- Reviews business-impacting configuration and content

A provider suspension caused by client non-payment is not classified as a platform defect, but the platform or monitoring should warn where the provider exposes a detectable problem.

## 16. Change Requests

Requests are classified as:

- Configuration or content change
- Template defect
- Master product improvement
- Client-specific feature
- Future-version module
- Out-of-scope request

A custom feature does not enter the master product without reviewing cost, timeline, architecture, security, testing, maintenance, and future upgrade impact.

## 17. Authorized Offboarding Request

Only an authorized Primary Owner or contractually authorized client representative can initiate offboarding.

The offboarding plan confirms:

- Termination date
- Replacement provider or developer
- Required data exports
- Migration assistance
- Domain and DNS plan
- Legal retention requirements
- Backup handover
- Access-revocation date
- Contract and source-license rights

Material client data is not immediately deleted without verified authorization, export planning, retention review, and target confirmation.

## 18. Client Data Export

The client receives the applicable encrypted export of:

- Menu, categories, variations, and extras
- Orders
- Guest customer records
- Restaurant settings
- Website content
- Legal-content versions
- Promo configuration
- Media archive
- Relevant audit and export history
- Configuration documentation without secrets

Formats include:

- CSV or JSON for structured data
- Archive for media
- Human-readable supporting documentation

Payment-card data is not exported. Provider-held payment information remains in the client's provider account and follows the client/provider relationship.

## 19. Infrastructure and Domain Handover

Because provider accounts are client-owned:

- Client ownership and access remain.
- Developer access is removed.
- Support administrator access is deactivated.
- Applicable secrets and API keys are rotated.
- Webhooks and integration credentials are reviewed.
- DNS responsibility is transferred to the approved replacement.
- Production does not depend on a Developer's personal provider account.

## 20. Source-Code Boundary During Offboarding

By default:

- The client receives its data and content exports.
- The client retains its domain and provider accounts.
- The reusable master source and intellectual property are not transferred.
- Client-specific source or license transfer occurs only when a signed agreement provides it.
- Another client's source, data, credentials, or secrets are never included.

Migration support can be a separately priced service.

## 21. Retention and Deletion

- Contractual and legally reviewed retention rules are followed.
- The deletion window begins after required exports are verified.
- Production personal data and unnecessary copies are deleted or anonymized.
- Backups age out through the approved retention cycle.
- Required access and audit evidence follows the applicable retention policy.
- The client receives completion or deletion confirmation.
- Provider-held payment retention remains under the client/provider relationship.

Deletion does not affect the clean master product or another restaurant deployment.

## 22. Emergency Provider or Developer Exit

If the Developer cannot continue the service, the contract should provide for:

- Reasonable advance notice where possible
- Current client deployment and data export
- Provider-account handover
- Access and operational documentation
- Known incident and backup status
- Agreed transition assistance

The reusable master intellectual property does not transfer automatically, but the client does not lose ownership of its domain, business data, or provider accounts.

## 23. Completion Criteria

Onboarding is complete when:

- Client-owned accounts and ownership are confirmed.
- An isolated restaurant deployment is live.
- Required content, integrations, tests, training, and sign-offs are complete.
- The client can operate normal ordering and administration.

Offboarding is complete when:

- Authorized exports are delivered and verified.
- Domain, infrastructure, and provider responsibilities are handed over.
- Developer access is revoked.
- Applicable secrets are rotated.
- Retention and deletion actions are scheduled or completed.
- Completion is documented.

