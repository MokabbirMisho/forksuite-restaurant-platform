# Restaurant Owner Admin Panel Requirements

## Document Status

- **Phase:** Phase 1 — Requirements Engineering
- **Status:** Approved
- **UI and navigation baseline:** Approved
- **Reference:** Gastrofox Restaurant Admin demo
- **Implementation:** Original, reusable, production-ready code

## 1. Purpose

The administration panel enables a Restaurant Owner to operate the restaurant website and ordering system without changing source code.

The Gastrofox Restaurant Admin demo is the approved visual and functional reference for the overall layout, sidebar navigation, dashboard presentation, tables, forms, and content-management workflow.

The reference source code, branding, logos, and copyrighted assets will not be copied. The platform will use an original implementation that can be branded separately for each restaurant.

## 2. Approved Navigation Baseline

```text
Dashboard
Orders
Menu
Customers

Website
├── News Ticker
├── Header & Navigation
├── Slider
├── About Us
├── Order Section
├── Gallery
├── Testimonials
└── Contact

Settings
├── General Settings
└── Users
```

The navigation hierarchy should remain stable so that future capabilities can be added without redesigning the complete admin panel.

## 3. Approved UI Direction

- Desktop administration uses a persistent left sidebar.
- The main area uses dashboard cards, data tables, filters, forms, modals, status controls, and statistics similar to the reference experience.
- The interface must be responsive enough for practical use on tablets and smaller screens.
- Restaurant branding must be configurable without changing the platform source code.
- German and English administration content must be supported.
- The design must be reusable for different restaurant types.
- The final system must use real application data and must not depend on hardcoded demo data.
- The administration layout, navigation, responsive system, core components, and accessibility behaviour remain controlled by the master product.
- Restaurant administration branding is limited to the restaurant logo, display name, favicon, and a safe accent treatment.

## 4. Production Requirements

The production implementation must add the controls that are absent from the static reference demo:

- Secure Restaurant Owner authentication and authorization
- Server-side validation
- Persistent database storage
- Audit records for important order and administration actions
- Safe image and file upload handling
- Error, loading, empty, and permission states
- Confirmation for destructive actions
- Secure payment and refund workflows
- Real-time incoming-order updates
- German and English content management

## 5. Page Responsibilities

### Dashboard

The Dashboard is the Restaurant Owner's operational overview. It follows the approved reference layout while using live application data.

#### Summary Cards

- Today's Orders
- Today's Revenue
- New Customers
- Completed Orders
- Comparison with the relevant previous period where sufficient data exists

Because Version 1 uses guest checkout, **New Customers** means unique guest customers identified from order contact information. It does not mean newly registered customer accounts.

#### Current Orders

The current-orders table displays:

- Order number
- Customer name
- Delivery or Pickup
- Item summary
- Total
- Payment method and payment status
- ASAP or scheduled fulfilment time
- Current order status
- Operational acknowledgement state
- Relevant actions

New orders appear through real-time updates without requiring a manual page refresh.

Scheduled orders also appear in an Upcoming Scheduled Orders view ordered by fulfilment date and time. They remain visible from acceptance and are highlighted again when their calculated preparation start time is reached.

#### New-Order Alert and Acknowledgement

- A valid order is automatically accepted according to the approved payment rules.
- A new order triggers the configured dashboard sound and browser notification.
- The Restaurant Owner can open and acknowledge the order.
- Acknowledgement records `acknowledged_at` and the administrator responsible.
- Acknowledgement does not change the customer-visible order status.
- Moving the order to **Preparing** also counts as operational acknowledgement.
- Acknowledgement state synchronizes across active administration devices.
- The sound may repeat every 30 seconds until acknowledgement, for a maximum of 10 minutes.
- Scheduled orders use the same immediate new-order acknowledgement workflow.
- A separate scheduled-order reminder occurs at the calculated preparation start time.
- The reminder does not change the customer-visible order status automatically.
- A scheduled order that has not moved to Preparing by the expected start time receives a visible warning.

#### Order Actions

- Open complete order details
- Acknowledge a new order
- Update the order status using only valid status transitions
- Open the standard non-fiscal browser print view
- Access cancellation and full-refund actions through the order details workflow

#### Statistics

- Date-range filtering
- Daily, weekly, and monthly views
- Total orders
- Completed orders
- Cancelled orders
- Revenue
- Average order value
- Orders-by-day chart
- Revenue-by-day chart
- Monthly summary and comparison

Revenue reporting must clearly distinguish paid, unpaid, cancelled, and refunded orders so that cancelled or refunded money is not presented as retained revenue.

#### Dashboard States

The Dashboard must include:

- Loading state
- No-orders/empty state
- Data-loading failure state with retry
- Real-time connection status
- Permission-safe errors
- Responsive presentation for practical tablet use

### Orders

The Orders page provides incoming and historical order management, filters, order details, payment information, fulfilment information, status updates, cancellation, refunds, printing, export, and order-event history.

#### Page Sections

- **Current Orders:** New and active orders that still require operational work
- **All Orders:** Complete searchable order history

#### Order List

Each order row displays:

- Order number
- Order date and time
- Customer name
- Delivery or Pickup
- ASAP or scheduled fulfilment time
- Item summary
- Payment method
- Payment status
- Total
- Order status
- Acknowledgement status
- View and print actions

#### Search and Filters

- Order number
- Customer name, email, or phone
- Date range
- Delivery or Pickup
- Order status
- Payment method
- Payment status
- ASAP or scheduled order
- Acknowledged or unacknowledged
- Reset all filters

#### Order Details

The order detail view displays:

- Customer contact information
- Delivery address or Pickup information
- Ordered items, sizes, variations, extras, and customer notes
- Items subtotal, delivery fee, discount, tip, and total
- Secondary tax information
- Payment details and payment state
- Requested fulfilment time
- Delivery or Pickup instructions
- Order-status timeline
- Internal notes
- Audited activity history
- Transactional email state: Queued, Provider Accepted/Sent, Delivered when provider-confirmed, Bounced, Failed, or Resent

#### Restaurant Owner Actions

- Acknowledge a new order
- Move an order to **Preparing**
- Move a Delivery order to **Out for Delivery**
- Move a Pickup order to **Ready for Pickup**
- Mark a Delivery order as **Delivered**
- Mark a Pickup order as **Picked Up**
- Cancel an order with a required reason
- Issue a full refund when applicable
- Open the standard browser print view
- Resend an order confirmation or status email
- Generate and send a replacement secure tracking link, invalidating the previous link
- Invalidate a tracking link for a documented security or privacy reason
- Add an internal note
- Correct permitted customer contact or non-routing fulfilment details with a required reason
- Update estimated or agreed scheduled fulfilment information without rewriting the original requested value

#### Approved Workflow Overrides

- Valid orders are accepted automatically.
- Cash orders are accepted after successful order submission.
- Card and PayPal orders are accepted only after verified payment success.
- A new auto-accepted order requires an operational acknowledgement.
- Acknowledgement does not change the customer-visible order status.
- Manual Accept and Decline controls are not part of the normal Version 1 flow.
- Delivery and Pickup use their separately approved status journeys.
- Automatic thermal-printer integration is deferred.

#### Safety and Audit Rules

- Only valid next statuses can be selected.
- Cancellation and refund actions require explicit confirmation.
- A cancellation reason is required.
- Version 1 supports full refunds only.
- Important actions record a timestamp and the responsible administrator.
- Internal notes are not displayed to customers.
- Accepted-order products, quantities, options, prices, discounts, fees, tips, taxes, payment method, fulfilment method, routing address, and total are immutable.
- Permitted corrections preserve original value, new value, reason, administrator, and timestamp.
- A commercial order change requires cancellation, a full refund when paid, and a new validated customer order.
- Payment credentials and sensitive provider secrets are never displayed or exported.
- Order and kitchen print views are labelled as operational documents and do not claim to be fiscal receipts or statutory invoices.
- A charged payment that has not yet produced an accepted order or confirmed refund is displayed as Payment Review and generates an immediate alert.
- Failed and expired provisional payment attempts do not appear as active Current Orders but remain available in audited payment history.
- Refund Pending does not become Refunded until the payment provider confirms the refund.
- Repeated payment or refund reconciliation failure remains visible for manual provider review.

#### Real-Time Behaviour

- New orders appear without a manual page refresh.
- New orders trigger the approved sound and browser alerts.
- Acknowledgement and status changes synchronize across active admin devices.
- Loss of the real-time connection displays a visible warning.
- The interface provides a safe retry or refresh path when synchronization fails.
- Restaurant new-order email failure does not suppress the dashboard alert, sound, or browser notification.
- Repeated or final customer-email failure creates an operational alert and a safe correction/resend path.

#### Order Export

- The Restaurant Owner can export the currently filtered order list as CSV.
- The export includes necessary restaurant business and order data.
- Export permissions follow the Restaurant Owner authorization rules.
- Sensitive payment credentials are excluded.

### Menu

The Menu page provides category, product, price, size, variation, extra, availability, dietary information, image, tax-class, and German/English content management.

#### Page Sections

- Categories
- Products / Menu Items
- Product Options
- Extras
- Ingredients / Allergens

#### Category Management

The Restaurant Owner can:

- Create, edit, reorder, duplicate, activate, and deactivate categories
- Manage German and English names and descriptions
- Upload an optional category image
- Control public-menu visibility
- Delete an unused empty category
- Archive a category that is referenced by historical orders
- Mark a category as Featured and configure featured display order

#### Product Management

Each product can contain:

- German and English name
- German and English description
- Category
- Product image
- Base price or size-based prices
- Tax class
- Ingredients
- Allergens and additives
- Dietary labels such as Vegetarian, Vegan, or Halal
- Configurable badges such as Popular, New, or Spicy
- Active or inactive state
- Available or sold-out state
- Display order
- Featured state and featured display order
- Draft or published state

#### Sizes and Variations

- A product can use one or more reusable option groups.
- An option group can be required or optional.
- An option group can allow single or multiple selection.
- Minimum and maximum selection rules are configurable.
- Each option can have its own additional or replacement price.
- Option-group and option names support German and English.
- Invalid combinations are rejected by server-side validation.

#### Extras

- Extra groups can be reused across products.
- An extra group can be required or optional.
- An extra group can allow single or multiple selection.
- Minimum and maximum selection rules are configurable.
- Each extra can have its own price.
- Extra availability can be controlled per product.
- Extra-group and extra names support German and English.

#### Availability

- Products can be marked manually as Available or Sold Out.
- Inactive products are not displayed on the public website.
- Sold-out products remain visible but cannot be added to the cart.
- Deactivating a category hides its products from the public menu.
- Published menu changes must reach the public website promptly.
- Automatic ingredient-level stock or inventory calculation is not included in Version 1.

#### Menu Actions and Usability

- Search products
- Filter by category and status
- Drag-and-drop display reordering
- Duplicate a product
- Preview a product
- Warn about unsaved changes
- Confirm destructive actions

#### Image Handling

- Accept JPG, PNG, and WebP uploads.
- Validate file type and size.
- Provide an image preview.
- Allow image replacement and removal.
- Optimize images for web delivery.
- Keep each restaurant's media isolated from other restaurant deployments.

#### Price, Tax, and Historical Data

- All customer-facing prices are tax-inclusive.
- Products use a Restaurant Owner-configured tax class.
- Prices cannot be negative.
- Changing a current product price does not change historical orders.
- Each order stores a purchase-time snapshot of the relevant product name, selected options, tax, and prices.

#### Content and Publishing Rules

- German is the required default menu language.
- English content is supported.
- When an English translation is missing, the platform can fall back to German according to the configured language policy.
- An incomplete new product can remain a Draft.
- Only published products can appear on the public menu.

#### Safety and Audit

- Important menu changes are recorded in the audit history.
- Products referenced by historical orders are archived instead of destroying the historical record.
- Server-side validation enforces prices, selection rules, publication rules, and ownership boundaries.

### Customers

The Customers page provides access to guest customer information recorded with orders, customer summaries, order history, search, statistics, export, and privacy-supporting workflows.

Version 1 does not introduce customer login accounts, passwords, saved payment methods, or customer profile areas.

#### Customer Summary

- Total Customers
- New Customers
- Returning Customers
- Average Order Value

For Version 1 reporting, orders that use the same normalized email address are grouped into one guest-customer summary. Matching phone numbers alone do not trigger an automatic merge.

#### Customer List

Each row displays:

- Customer name
- Email
- Phone
- Total orders
- Total retained spending
- First order date
- Last order date
- Delivery and Pickup history
- View-details action

#### Search and Filters

- Name, email, or phone
- First-order or last-order date range
- New or Returning customer
- Delivery or Pickup
- Order-count range
- Total-spent range
- Reset all filters

The selected date range applies consistently to the summary and list where relevant.

#### Customer Details

The customer detail view displays:

- Name and contact information
- Order summary
- Complete order history
- Total completed orders
- Total retained spending
- Cancelled and refunded orders
- Last order date
- Addresses previously supplied with orders
- Internal notes
- Privacy-request and export activity history

Payment-card details and payment-provider credentials are never displayed.

#### Restaurant Owner Actions

- View a customer's orders
- Open a specific order
- Record a contact-information correction
- Add an internal note
- Export a specific customer's data
- Record and track a privacy request
- Anonymize or delete eligible personal information according to the configured process
- Review potential duplicate guest records

Correcting the customer summary does not rewrite financial totals or the immutable purchase-time details of historical orders.

#### Guest Customer Rules

- A customer record is not a website login account.
- Customer passwords, saved payment methods, and a customer dashboard are not included.
- Orders sharing the same normalized email are grouped into one summary.
- Records are not automatically merged using only a matching phone number.
- Customer accounts remain future scope.

#### Statistics Rules

- Cancelled and fully refunded orders are not included in retained spending.
- New and Returning customer definitions are explained in the report interface.
- Historical calculations use the stored purchase-time order records.

#### Export and Privacy Support

- Export the filtered customer list as CSV.
- Export a specific customer's available data in a machine-readable format.
- Record export actions in the audit history.
- Exclude payment secrets and credentials from exports.
- Support a restaurant-configurable data-retention policy.
- Support anonymization of eligible personal fields when complete record deletion is not permitted by the configured retention process.
- The Restaurant Owner remains responsible for defining applicable legal, tax, and accounting retention rules with qualified advisers.

#### Marketing Boundary

- Version 1 does not include bulk marketing email.
- A customer is not treated as a marketing subscriber without separately recorded consent.
- Transactional order communication remains separate from marketing consent.
- Any future marketing feature must maintain a dedicated consent record and withdrawal history.

### Website

The Website area provides management of the public website sections represented in the approved sidebar:

- News Ticker
- Header & Navigation
- Slider
- About Us
- Order Section
- Gallery
- Testimonials
- Contact

#### Common Content Rules

- German and English content are supported.
- German is the required default language.
- Missing English content can fall back to German according to the configured language policy.
- Content supports Draft, Preview, and Publish workflows.
- Sections and entries support Active and Inactive visibility.
- Forms warn about unsaved changes.
- Media fields provide validation and preview.
- The interface displays the last update time and responsible administrator.
- Important changes are recorded in the audit history.
- Basic revision history allows the Restaurant Owner to restore a previously published version.
- Published changes must reach the public website promptly.

#### News Ticker

The Restaurant Owner can:

- Create multiple news or offer messages
- Manage German and English message text
- Add an optional internal or external link
- Configure publication start and end date/time
- Activate, deactivate, and reorder messages
- Select background and text colours

#### Header and Navigation

The Restaurant Owner can manage:

- Restaurant logo
- Restaurant display name
- German and English navigation labels
- Internal and external navigation links
- Navigation order
- Desktop and mobile visibility
- Order Now button label and visibility
- Language-switcher visibility
- Phone or contact shortcut

Required Menu, Cart, and checkout routes cannot be broken or deleted through content management. Their labels, visibility rules where safe, and positions can be configured.

#### Slider

Each slide can contain:

- Desktop image
- Optional mobile image
- German and English title
- German and English subtitle
- Optional button label and internal or external link
- Text position
- Overlay darkness
- Display order
- Active or inactive state
- Optional publication start and end time

The complete slider can be disabled.

#### About Us

The Restaurant Owner can manage:

- German and English heading
- German and English formatted description
- Main image
- Optional secondary image
- Short highlights or facts
- Section visibility
- German and English image alt text

#### Order Section

The homepage ordering call-to-action section supports:

- German and English heading
- German and English supporting text
- Order-button label
- Background image or colour
- Delivery and Pickup labels
- Section visibility

Operational values such as delivery radius, fee, minimum order, and opening hours are read from General Settings and are not independently duplicated in this content section.

#### Gallery

The Restaurant Owner can:

- Upload multiple images
- Reorder images
- Manage German and English captions
- Manage German and English alt text
- Activate and deactivate images
- Replace or remove images
- Preview images at full size

#### Testimonials

Each testimonial can contain:

- Customer display name
- German and English testimonial text
- Optional rating
- Optional customer image
- Display order
- Active or inactive state
- Owner-confirmed publication-permission indicator

Public testimonial submission is not included in Version 1. Testimonials are managed by the Restaurant Owner.

#### Contact

The Restaurant Owner can manage:

- Restaurant address
- Phone
- Public email
- Map location or coordinates
- Directions link
- Social-media links
- German and English contact heading and text
- Contact-form enabled or disabled state
- Contact-form destination email
- Section visibility

Opening hours are read from General Settings to maintain one authoritative source.

When the contact form is enabled, it includes:

- Name
- Email
- Optional phone
- Message
- Required privacy acknowledgement
- Spam and rate-limit protection
- Success and error feedback
- Restaurant email notification

Version 1 does not require a permanent admin-panel inbox for contact-form messages.

#### Media Safety

- Accept JPG, PNG, and WebP content images and validated SVG logos.
- Validate file type and size.
- Generate safe storage filenames rather than trusting uploaded filenames.
- Optimize appropriate images for web delivery.
- Isolate media between restaurant deployments.
- Warn before removing media currently used by published content.
- The Restaurant Owner remains responsible for copyright and publication permission for uploaded content.

#### Basic SEO

The content system supports, where relevant:

- German and English browser title
- German and English meta description
- Social-sharing image
- Image alt text
- Search-engine visibility control

### General Settings

General Settings remains one top-level sidebar page and groups the restaurant platform configuration into clear tabs or sections.

#### Branding

The Restaurant Owner can configure:

- Public restaurant name
- Logo
- Favicon
- Primary brand colour
- Secondary or accent colour
- Curated typography preset
- Curated button-style preset
- Curated corner-radius or visual-style preset
- Default social-sharing image

Branding uses Draft, Preview, and Publish controls. The Restaurant Owner can restore the safe default theme or a previously published theme.

Safety requirements include:

- Colour-contrast validation
- Blocking publication of a known inaccessible colour combination
- Unsaved-change warning
- Isolated restaurant media
- Curated fonts that are self-hosted or use a privacy-reviewed source
- No arbitrary HTML, CSS, or JavaScript

The Template Owner controls the available design tokens, presets, component system, responsive layout, checkout structure, administration sidebar, and accessibility rules. The initial client theme is created through the same configuration system and does not require a restaurant-specific source-code fork.

#### Restaurant Information

- Legal or business name
- Public restaurant name
- Logo and favicon
- Description
- Street, house number, postal code, city, and country
- Public phone and email
- Order-notification email
- Website and domain information
- Map coordinates
- One active ISO currency
- Time zone
- Date, time, and number format

Restaurant-specific identity and locale values are configuration and are not hardcoded in the master template.

EUR is the initial default and fully verified Version 1 production currency. Currency can be selected before the first real production order. After that order, the setting is locked in ordinary administration. A later change requires a controlled migration or new-deployment review, and historical orders retain their original amount and currency code.

#### Ordering Settings

- Enable or disable online ordering
- Temporarily pause orders
- Configure a German and English pause reason
- Set a pause-until time or require manual reopening
- Keep approved automatic order acceptance enabled
- Configure default preparation time
- Enable or disable ASAP orders
- Enable or disable scheduled orders
- Configure advance notice
- Configure maximum advance-order days
- Configure time-slot interval
- Enable or disable the customer instruction field

Version 1 does not include a maximum-order capacity per time slot.

#### Delivery Settings

- Enable or disable Delivery
- Configure the restaurant origin address and coordinates
- Preview the detected restaurant origin on a map
- Correct the restaurant origin coordinates
- Preview the configured Delivery radius
- Test a customer address against the current validation settings
- Configure the maximum delivery radius in kilometres
- Use the approved straight-line radius validation
- Configure one flat delivery fee
- Configure the minimum product subtotal
- Configure estimated delivery time
- Manage German and English delivery-instruction text
- Manage German and English out-of-area messaging
- Offer Pickup as the alternative when Delivery is unavailable

The Delivery minimum is evaluated against the tax-inclusive product subtotal before promo discount and does not include delivery fee or tip.

The Restaurant Owner settings cannot make an individual customer checkout bypass the radius rule. A future manual-order capability may define a separately audited exception workflow, but it is not included in Version 1.

#### Pickup Settings

- Enable or disable Pickup
- Configure estimated preparation time
- Manage German and English Pickup instructions
- Manage Pickup-location text
- Manage customer-arrival instructions

Pickup has no minimum-order requirement in Version 1.

If both Delivery and Pickup are disabled, online checkout is disabled automatically and the Restaurant Owner receives a visible configuration warning.

#### Opening Hours

For each day, the Restaurant Owner can configure:

- Open or Closed
- One or more opening periods
- Delivery hours
- Pickup hours
- Copy-hours shortcuts

Additional controls include:

- Holidays
- Special opening hours
- Manually closed dates
- Temporary closure
- Date-specific overrides

Checkout always revalidates the effective opening rules on the server.

#### Payment Settings

The Restaurant Owner can enable or disable:

- Cash on Delivery
- Cash on Pickup
- Card payment
- PayPal

Delivery and Pickup applicability is configurable for each payment method.

Additional payment controls include:

- Payment-provider connection status
- Test or Live mode indicator
- Secure credential setup
- Payment success and failure configuration
- Refund-capability status
- Cash-order instructions

Saved secret or API credentials are never redisplayed in full.

#### Tax Settings

- Tax-inclusive pricing
- Multiple configurable tax classes
- Tax-class name and rate
- Default tax class
- Product-specific tax class
- Delivery-fee tax class
- Tax summary on the order and receipt

Tax rates are not hardcoded. A later tax-rate change does not modify historical orders.

#### Notifications

The Restaurant Owner can configure:

- Customer order-confirmation email
- Customer status-update email
- Customer cancellation and refund email
- Restaurant new-order email
- Restaurant cancellation or payment-failure email
- Dashboard sound
- Sound repeat interval
- Browser notifications
- Contact-form destination email
- Test email
- Test sound and browser notification

SMS and WhatsApp are not included in Version 1.

Transactional email uses a durable retry queue for up to 24 hours. The administration interface distinguishes provider acceptance from provider-confirmed delivery and shows bounce/failure information without exposing unnecessary message content or secrets.

#### Languages

- Enable German and English
- Use German as the required default content language
- Configure the public default language
- Configure missing-English fallback to German
- Enable or disable the public language switcher
- Configure the administrator's preferred language
- Display translation-completeness warnings

The platform architecture should permit additional languages later. Bengali is not enabled in Version 1.

#### Promo Codes

- Fixed or percentage discount
- Code
- Active or inactive state
- Start and end dates
- Minimum product subtotal
- Delivery and Pickup applicability
- Product and category restrictions
- Maximum discount
- Overall usage limit
- One promo code per order
- Usage statistics

Reliable per-customer usage limits are not included while Version 1 uses guest checkout.

#### Tips

- Enable or disable tips
- Configure percentage presets
- Enable or disable a custom tip
- Configure fulfilment and payment-method applicability
- Default to **No tip** unless the Restaurant Owner explicitly changes the permitted configuration
- Configure a fixed maximum lower than the platform ceiling
- Display the Version 1 safety ceiling: the lower of 100% of discounted Items total and 50 configured-currency units
- Prevent preset percentages outside 0%–100%

Percentage tips are calculated against the discounted tax-inclusive product total and exclude delivery fee. A full refund includes the tip according to the approved refund rules.

#### Legal Settings

- Imprint / Impressum content
- Privacy Policy content or hosted link
- Terms content or hosted link
- Cancellation and refund policy
- German and English Cookie Notice content
- Cookie-consent policy version
- Strictly necessary technology inventory with purpose and duration
- Optional analytics feature switch, disabled by default
- Analytics provider and purpose information when enabled
- Consent-duration configuration subject to deployment legal review
- Business registration and VAT information fields
- Footer legal links

Legal content is supplied and approved by the restaurant/client and their qualified advisers. The template does not guarantee the legal correctness of client-provided content.

Legal-content workflow includes:

- German and English Draft, Preview, and Publish
- Immutable published version identifiers
- Viewing historical published versions
- Future-order application of newly published versions
- Retention of the Terms, cancellation/refund policy, and Privacy Notice version references stored with historical orders
- Protected payment-obligation button labels using approved German and English wording

#### Cookie Consent and Analytics

- Strictly necessary storage supports cart persistence, language preference, consent preference, checkout security, CSRF protection, and administrator authentication.
- Strictly necessary technologies are documented but are not controlled by the optional analytics switch.
- Public analytics is disabled by default.
- Marketing and advertising tracking are not included in Version 1.
- Enabling analytics activates the German and English consent interface.
- Optional analytics scripts and requests do not load before explicit opt-in.
- The first consent layer provides equally accessible Accept Optional, Reject Optional, and Customize Settings actions.
- Analytics is off by default and is not preselected.
- Refusing analytics does not reduce website, menu, cart, checkout, tracking, or contact functionality.
- Users can change or withdraw consent through a persistent footer Cookie Settings link.
- Withdrawing consent stops future optional analytics processing on the website.
- A material provider, purpose, or policy change requires renewed consent.
- Consent records contain policy version, selected categories, timestamp, and an anonymous consent identifier.
- Consent records are not unnecessarily linked to customer orders or guest-customer summaries.
- Third-party map, social, or media embeds use a static preview or external link by default and remain blocked before relevant optional consent where required.
- Restaurant order and revenue reporting remains independent from public visitor analytics.

The architecture phase selects the optional analytics implementation. A privacy-oriented first-party or self-hosted approach is preferred, subject to deployment review.

References:

- German Federal Commissioner for Data Protection and Freedom of Information cookie guidance: <https://www.bfdi.bund.de/DE/Buerger/Inhalte/Telemedien/Cookies.html>
- European Commission Cookies Policy: <https://commission.europa.eu/cookies-policy_en>

#### Safety and Change Management

- Section-based Save actions
- Unsaved-changes warning
- Confirmation for dangerous changes
- Validation before save
- Audit history for important settings
- Last-changed administrator and timestamp
- Encrypted payment secrets
- Settings backup or export without secrets
- Clear admin warnings when invalid settings would prevent checkout
- Historical order values remain unchanged after settings changes

### Users

The Users page remains in the sidebar and provides secure management of Restaurant Owner administrator access.

All Version 1 restaurant-side administrators use the Restaurant Owner permission set. Separate Manager and Staff permission sets remain future scope.

#### User List

The list displays:

- Administrator name
- Email
- Role
- Active or inactive status
- Invitation status
- Two-factor authentication status
- Last login
- Created date
- Available actions

#### Multiple Restaurant Owners

The restaurant can maintain multiple Restaurant Owner administrators.

An authorized Restaurant Owner can:

- Invite a new Owner
- Resend or cancel an invitation
- Activate or deactivate an Owner
- Change an Owner's name or email through the protected process
- Send a password-reset request
- Revoke active sessions
- Remove access

One administrator is identified as the Primary Owner.

Safety rules include:

- The last active Primary Owner cannot be removed or deactivated.
- A user cannot remove their own final access without first assigning another Primary Owner.
- An invited account remains inactive until the email invitation is verified.
- Duplicate administrator accounts cannot use the same normalized email.

#### Login

- Email and password authentication
- Generic invalid-login and account-recovery responses
- Rate limiting and progressive protection against automated login attacks
- Audit records for suspicious attempts
- Secure logout
- Disabled users cannot log in
- Public-customer access and administrator authentication remain separate

#### Password Security

- Strong minimum password length
- Support for long passwords and passphrases
- Password-manager and paste support
- Rejection of common or known-compromised passwords
- No routine forced periodic password change
- Current-password verification for an authenticated password change
- Session revocation after a password reset
- Passwords are never stored in plaintext or reversible form
- A modern adaptive salted password hash is required; Argon2id is preferred at architecture selection unless a justified compatible alternative is required

#### Password Recovery

- Email-based recovery
- Generic recovery response
- Random, single-use, time-limited reset link
- Reset tokens are not stored in plaintext
- Successful use invalidates the reset token
- Password-reset security notification
- Ability to revoke existing sessions

#### Two-Factor Authentication

Version 1 supports:

- Authenticator-app TOTP
- Backup recovery codes
- MFA enable and disable
- Backup-code regeneration
- Primary Owner setting that requires MFA for all Restaurant Owner administrators
- Password reauthentication before sensitive MFA changes
- Audited MFA recovery actions

SMS-based MFA is not required.

#### Session Management

- Server-managed authenticated sessions
- Authentication secrets are not placed in URLs or browser local storage
- HTTPS-only secure session cookies with appropriate `HttpOnly`, `Secure`, and `SameSite` controls
- Session rotation after login and relevant security changes
- Idle and absolute expiration
- Active-session list
- Individual session revocation
- Log out all devices
- Server-side invalidation after logout and expiry

#### Security Notifications

The affected Restaurant Owner receives email notification for:

- New administrator invitation
- Password change or reset
- Email change
- MFA enable or disable
- Suspicious or new-device login
- Account deactivation
- All-session revocation

Notifications do not contain passwords, session tokens, or complete secrets.

#### Security Audit

The security audit records:

- Successful and failed login
- Logout
- Password reset and change
- MFA changes and recovery
- Invitation actions
- User activation and deactivation
- Email and identity changes
- Session revocation
- Critical settings and payment-configuration changes

Passwords, reset tokens, MFA secrets, and raw session identifiers are never written to audit logs.

#### Template Owner Boundary

- The master-template developer has no hidden administrator or backdoor access.
- User accounts are isolated between restaurant deployments.
- A restaurant explicitly grants an administrator account if developer support access is required.
- The restaurant can revoke support access after the support task.
- Client passwords and payment credentials do not need to be shared with the developer.

## 6. Template Requirements

- The same admin application must support different restaurant deployments.
- Each restaurant deployment has independent configuration, users, orders, customer data, menu data, payment credentials, and branding.
- Restaurant-specific changes must be made through configuration and content management wherever possible.
- The master template must remain maintainable without merging one restaurant's private data into another restaurant's deployment.

## 7. Approval Summary

The detailed requirements for all approved admin areas are complete:

1. Dashboard — Approved
2. Orders — Approved
3. Menu — Approved
4. Customers — Approved
5. Website content pages — Approved
6. General Settings — Approved
7. Users and account security — Approved

Any later change to these requirements must be recorded as a controlled scope change in the Requirements Decision Log.
