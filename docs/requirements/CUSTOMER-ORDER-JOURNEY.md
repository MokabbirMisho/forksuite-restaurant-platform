# Customer Order Journey — MVP Version 1

## Document Status

- **Status:** Approved
- **Date:** 2026-07-25
- **Phase:** Requirements Engineering
- **Checkout model:** Guest checkout only

## 1. Primary Journey

```text
Website
→ Language selection
→ Menu
→ Product customization
→ Cart
→ Checkout
→ Delivery or Pickup
→ Delivery address and radius validation
→ ASAP or Scheduled time
→ Customer information
→ Promo code and tip
→ Payment
→ Automatic order acceptance
→ Confirmation
→ Website order tracking
```

Customers may browse the menu and build a cart before selecting Delivery or Pickup. Delivery eligibility is checked during checkout.

## 2. Menu and Product Selection

Customers can:

- Browse menu categories
- Search and filter products
- View product images, names, descriptions, prices, dietary labels, and availability
- Select product sizes and variations
- Select optional extras and extra ingredients
- Add special preparation instructions
- Add configured products to the cart

Unavailable products cannot be newly added to the cart.

## 3. Cart Behaviour

- The guest cart persists on the customer's device for up to 24 hours.
- Refreshing or accidentally closing the browser does not immediately remove a valid cart.
- The cart stores product selections but not customer address, personal, or payment information.
- The cart is cleared after a successful order.
- The customer can manually clear the cart.
- Product prices, availability, variations, extras, opening rules, and ordering rules are validated again before checkout completion.
- An unavailable product requires customer action before checkout.
- A changed price is shown to the customer and must not be charged silently.
- Removed or invalid extras require the customer to correct the selection.

## 4. Fulfilment Selection

At checkout, the customer chooses:

- Delivery
- Pickup

The selected fulfilment method controls address fields, delivery eligibility, fees, minimum order rules, available times, and payment methods.

## 5. Delivery Area and Fee

### Delivery Radius

- The Restaurant Owner configures the restaurant location.
- The Restaurant Owner configures a maximum delivery radius in kilometres.
- The customer's complete delivery address is converted to a location for validation.
- Straight-line geographic distance is used in Version 1.
- Postal code remains a required part of the address, but postal code alone is not used for radius calculation.
- A complete address requires street, house number, postal code, and city.
- The internal distance calculation uses precise coordinates and metres.
- An address is eligible when its calculated distance is less than or equal to the configured radius.
- Customer-facing distance may be rounded for display, but rounded display values are not used for eligibility.

### Address Validation

- The platform keeps the customer-entered original address.
- The address is normalized and geocoded for Delivery validation.
- An ambiguous result requires the customer to select a verified suggestion or correct the address.
- An address that cannot be confidently located cannot be used for automatic Delivery checkout.
- The customer can edit and retry the address.
- Pickup is offered when enabled.
- The cart remains unchanged after unsuccessful validation.
- Restaurant contact information is displayed when the customer needs assistance.
- Customer checkout cannot manually bypass the configured Delivery radius.

If the geocoding provider is temporarily unavailable:

- The public website remains available.
- Delivery validation displays a clear temporary-unavailability message.
- The customer can retry.
- Pickup remains available when enabled.
- An unverified Delivery order is not accepted.
- The technical failure is recorded for monitoring and alerting.

An accepted Delivery order stores:

- Customer-entered original address
- Normalized validated address
- Validated coordinates
- Calculated distance
- Validation timestamp
- Available provider validation reference or status

Later geocoding or map-data changes do not invalidate the historical accepted order.

### Flat Delivery Fee

- One flat delivery fee applies to all valid addresses inside the configured radius.
- Distance-based delivery pricing is not used in Version 1.
- The Restaurant Owner configures the flat delivery fee.

### Outside the Delivery Radius

- Delivery is blocked.
- A clear explanation is displayed.
- Pickup is offered when pickup is enabled.
- The customer's cart remains unchanged.

## 6. Minimum Order

- Minimum order applies only to Delivery.
- Pickup has no minimum order requirement.
- The minimum is calculated from the tax-inclusive product subtotal before any promo discount.
- Product sizes, variations, and paid extras are included in the product subtotal.
- Delivery fee and tip do not count toward the minimum product subtotal.
- A promo discount does not make an otherwise eligible Delivery order fail the minimum-order rule.
- The customer is shown the remaining amount required to reach the minimum.

## 7. ASAP and Scheduled Orders

Version 1 supports both:

- As Soon As Possible (ASAP)
- Schedule for Later

### Restaurant Configuration

The Restaurant Owner can configure:

- Delivery preparation time
- Pickup preparation time
- Minimum advance notice
- Maximum advance booking period
- Time-slot interval
- Delivery and pickup availability hours
- Holiday and special opening hours
- Scheduled ordering enabled or disabled
- ASAP ordering enabled or disabled

### Scheduling Rules

- When the restaurant is open, customers may select ASAP when enabled.
- When the restaurant is closed, customers may select a future available time when scheduled ordering is enabled.
- Past and unavailable times cannot be selected.
- Changing Delivery/Pickup refreshes the available times.
- Selected date and time appear in checkout, confirmation, administration, and notifications.
- The Restaurant Owner can manually close a date or time slot.
- Version 1 does not limit the maximum number of orders per time slot.
- A valid scheduled cash order is accepted immediately after successful submission.
- A valid scheduled Card or PayPal order is accepted immediately after verified payment success.
- A scheduled order appears in administration immediately and triggers the normal new-order alert and operational acknowledgement workflow.
- The Restaurant Owner acknowledges a scheduled order when it is received rather than waiting until its preparation time.
- Scheduled orders are presented in an Upcoming Scheduled Orders view ordered by fulfilment date and time.
- The preparation reminder time is calculated from the scheduled fulfilment time and the configured preparation or delivery lead time.
- The reminder does not automatically move the order to Preparing; the Restaurant Owner controls the operational status.
- If the order has not moved to Preparing at the expected preparation time, the administration interface displays a visible warning.
- Later changes to opening hours, scheduling settings, or available slots do not automatically cancel or reschedule an already accepted scheduled order.
- If an accepted scheduled order becomes operationally impossible, the Restaurant Owner contacts the customer and uses the approved cancellation and refund workflow where required.

## 8. Customer Information

### Delivery — Required

- Full name
- Email address
- Phone number
- Street name
- House number
- Postal code
- City

### Delivery — Optional

- Company name
- Apartment or floor
- Doorbell name
- Delivery instructions

### Pickup — Required

- Full name
- Email address
- Phone number

### Pickup — Optional

- Order instructions

Email is required for confirmation and secure tracking. Phone number is required so the restaurant can contact the customer about the order.

## 9. Prices, Tax, and Summary

- Customer-facing prices are tax-inclusive.
- One ISO currency is active for each restaurant deployment.
- EUR is the initial default and fully verified Version 1 production currency.
- Customers cannot switch currency and an order cannot contain mixed currencies.
- Product prices, extras, fee, discount, tip, total, payment, refund, tracking, administration, report, and export use the same order currency.
- Tax configuration is not hardcoded.
- Products and applicable fees use configurable tax classes.
- Historical order tax values do not change when current configuration changes.
- Tax details are available in a secondary breakdown or receipt area.

The primary summary remains simple:

```text
Items:        €25.00
Delivery fee: €3.00
Total:        €28.00
```

Optional lines appear only when applicable:

```text
Items:        €25.00
Discount:     -€2.50
Delivery fee: €3.00
Tip:          €2.00
Total:        €27.50
```

## 10. Promo Codes

Version 1 supports:

- Fixed-amount discounts
- Percentage discounts
- Minimum product subtotal
- Start and expiry dates
- Delivery/Pickup applicability
- Product or category restrictions
- Maximum discount amount
- Overall usage limit
- Active/inactive state
- One promo code per order

Promo-code minimum eligibility is checked against the eligible tax-inclusive product subtotal before the promo discount. Delivery fee is not discounted unless explicitly configured. A discount cannot reduce the applicable amount below zero. Reliable per-customer usage limits are not included because Version 1 does not have customer accounts.

## 11. Tips

- Tips can be enabled or disabled by the Restaurant Owner.
- Customer options include no tip, configured percentage presets, and a custom amount.
- No tip is the default selected option.
- Percentage tips are calculated from the discounted tax-inclusive product total.
- Delivery fee is not included in the percentage-tip base.
- Because customer-facing prices are tax-inclusive, no separate tax amount is added to or removed from the tip base.
- Preset tip percentages must be between 0% and 100%.
- A custom tip cannot be negative and supports at most two decimal places.
- The maximum tip is the lower of 100% of the discounted Items total and 50 units of the restaurant's configured currency.
- The Restaurant Owner can configure a lower fixed maximum but cannot exceed the Version 1 platform safety ceiling.
- If the discounted Items total is zero, no tip can be collected.
- Tip rules are revalidated on the server immediately before payment or cash-order submission.
- Card and PayPal tips are collected with the online payment.
- Cash-order tips are shown as part of the amount due.
- Tips are displayed separately in checkout, confirmation, and administration.
- A full refund includes the paid tip.

## 11A. Calculation Order

The authoritative checkout calculation order is:

1. Calculate the tax-inclusive Items subtotal from products, sizes, variations, paid extras, quantities, and applicable product pricing.
2. Validate the Delivery minimum against the Items subtotal before promo discount.
3. Validate promo-code eligibility against the eligible product subtotal before discount.
4. Apply the promo discount only to eligible products or categories.
5. Calculate the discounted Items total.
6. Add the applicable flat Delivery fee.
7. Calculate a percentage tip from the discounted Items total, or apply the valid custom tip.
8. Calculate the final Total as discounted Items total plus Delivery fee plus Tip.

Example:

```text
Items:        €25.00
Discount:     -€5.00
Delivery fee: €3.00
Tip:          €2.00
Total:        €25.00
```

The server is authoritative for every calculation. The public website, payment request, order record, confirmation, tracking view, administration, email, export, and print view must use the same stored calculation result.

Every stored financial amount includes its ISO currency code. Server, database, payment provider, and interface use consistent currency-specific decimal and rounding rules rather than binary floating-point arithmetic.

## 12. Payment Methods

Version 1 supports:

- Cash on Delivery
- Cash on Pickup
- Online Card Payment
- PayPal

The Restaurant Owner can enable or disable each method and control its availability for Delivery and Pickup.

## 12A. Final Review and Legal Acceptance

Immediately before order submission, the customer sees:

- Restaurant or business identity
- Products, quantities, and selected options
- Items subtotal
- Discount when applicable
- Delivery fee when applicable
- Tip when applicable
- Final total
- Delivery or Pickup
- Delivery address or Pickup location
- ASAP or scheduled fulfilment time
- Payment method
- Applicable Delivery restrictions
- Links to Terms and the cancellation/refund policy
- Clear Privacy Notice information and link

### Terms

- The customer must actively select an unchecked checkbox agreeing to the applicable Terms and cancellation/refund policy.
- The checkbox is never preselected.
- The checkbox, label, and linked documents are keyboard and screen-reader accessible.
- Missing acceptance produces a clear validation error.
- Opening a legal document does not remove the customer's cart or checkout progress.

### Privacy Notice

- The customer is clearly informed that necessary personal data is processed to complete and fulfil the order.
- The Privacy Policy is accessible at the point of collection.
- Version 1 does not use a mandatory general privacy-consent checkbox for processing required to fulfil the order.
- Any optional purpose that legally relies on consent requires a separate, specific, freely given control.

### Payment-Obligation Button

The German default label is:

```text
Zahlungspflichtig bestellen
```

The English label is:

```text
Order and Pay
```

The clear payment-obligation label applies to online and cash orders.

### Stored Acceptance Evidence

Each submitted order stores:

- Terms version
- Cancellation/refund policy version
- Privacy Notice version presented
- Checkout language
- Acceptance timestamp
- Final payable amount
- Order identifier
- Required Terms checkbox accepted state

Unnecessary device fingerprinting or IP storage is not introduced solely for this evidence.

Published legal documents use immutable versions. A new version applies only to later orders, and historical orders retain references to the versions presented and accepted at checkout.

References:

- German Civil Code § 312j: <https://www.gesetze-im-internet.de/bgb/__312j.html>
- European Commission legal grounds for processing: <https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data_en>
- European Commission valid-consent guidance: <https://commission.europa.eu/law/law-topic/data-protection/rules-business-and-organisations/legal-grounds-processing-data/grounds-processing/when-consent-valid_en>

### Payment Rules

- Cash orders can proceed without an online payment transaction.
- Card and PayPal orders require verified payment success before acceptance.
- Online payment begins against a provisional order reference in Payment Pending state.
- A browser redirect or customer-visible success screen alone is not accepted as proof of payment.
- Payment-provider webhook or server-to-provider API verification is authoritative.
- Failed or cancelled online payment does not produce an accepted order.
- Duplicate payment and duplicate-order protections are required.
- Card details are not stored in the restaurant database.
- Payment method, status, and provider reference are visible in administration.
- The payment-provider request currency must match the order currency exactly.
- A currency mismatch blocks payment initiation and creates an operationally visible error.
- Refunds use the original payment currency.
- Closing the customer browser does not prevent a provider-verified payment from being reconciled.
- The customer's cart remains available after failed or cancelled payment so that payment can be retried or another permitted method selected.
- A provisional order with no verified payment expires after 30 minutes.
- Failed or expired provisional orders are retained as payment-attempt records for audit but do not appear as active Current Orders.

### Payment Reconciliation

If payment is confirmed but order finalization fails, the platform must reconcile the event to exactly one accepted order or one confirmed full refund.

- The internal operational state is **Payment Review** while the outcome is unresolved.
- The Restaurant Owner receives an immediate alert.
- The payment event and order finalization are retried idempotently.
- Duplicate accepted orders must not be created.
- If the order can no longer be validly created, the full-refund process begins.
- The customer receives an email when the final accepted-order or refund outcome is known.
- An unresolved charged payment cannot be silently discarded.

If verified payment arrives after the provisional order expired:

- Menu, price, fulfilment time, and restaurant availability are revalidated.
- If the order remains valid, exactly one order is accepted.
- If the order is no longer valid, the full-refund process begins.
- The Restaurant Owner is alerted and the reconciliation is audited.

## 13. Automatic Order Acceptance

- Valid cash orders are accepted automatically after successful submission.
- Card and PayPal orders are accepted automatically after verified payment success.
- Manual Accept and Decline actions are not part of Version 1.
- Payment failure does not create an accepted order.
- The Restaurant Owner may cancel or refund an accepted order according to the cancellation rules.

Because orders are accepted automatically, customers cannot cancel an order themselves. They must contact the restaurant.

## 14. Cancellation and Refunds

- The Restaurant Owner can cancel an order.
- A cancellation reason is required.
- Cash-order cancellation changes the order status without a payment refund.
- Paid Card or PayPal orders support a full refund.
- Partial refunds are not included in Version 1.
- Refund status is visible in administration.
- The customer receives an email notification.
- Cancellation and refund events are recorded in the audit history.

## 14A. Accepted Order Corrections

After acceptance, the commercial and eligibility-defining order snapshot is immutable.

The Restaurant Owner cannot edit:

- Products or quantities
- Sizes, variations, or extras
- Product prices
- Promo code or discount
- Delivery fee
- Tip
- Tax
- Payment method
- Delivery or Pickup method
- Routing address fields: street, house number, postal code, or city
- Final total

The Restaurant Owner can:

- Apply valid status changes
- Correct the customer name, email, or phone
- Correct non-routing details such as floor, apartment, or doorbell
- Clarify Delivery, Pickup, or preparation instructions
- Add internal notes
- Update estimated preparation or delivery information
- Update a scheduled fulfilment time after agreement with the customer
- Resend confirmation or status email
- Cancel the order
- Issue the approved full refund when applicable

Each correction stores:

- Original value
- New value
- Change reason
- Responsible administrator
- Timestamp

Important customer-visible corrections trigger an appropriate customer email.

If the customer wants to change items or another commercial value, the accepted order is cancelled, a full refund is issued when paid, and a new validated order is placed. Version 1 does not include in-place order repricing or a Restaurant Owner manual-order replacement workflow.

## 15. Order Status Lifecycle

### Cash Order

```text
Submitted
→ Accepted
→ Preparing
```

### Card or PayPal Order

```text
Payment Pending
→ Payment Successful
→ Accepted
→ Preparing
```

### Delivery Completion

```text
Preparing
→ Out for Delivery
→ Delivered
```

### Pickup Completion

```text
Preparing
→ Ready for Pickup
→ Picked Up
```

### Exception Statuses

- Payment Failed
- Payment Review
- Cancelled by Restaurant
- Refund Pending
- Refunded

Status changes have timestamps. Final, cancelled, and refunded orders remain available for reporting and audit purposes.

Provider confirmation is required before Refund Pending can become Refunded. Retryable refund failures are retried safely. Repeated refund failure alerts the Restaurant Owner and remains visible for manual provider reconciliation.

## 16. Notifications

### Included Channels

- Customer email notifications
- Restaurant email notifications
- Real-time administration dashboard alerts
- New-order sound alert
- Browser notifications

### Excluded Channels

- SMS
- WhatsApp

### Notification Events

- Order received and automatically accepted
- Payment failure where appropriate
- Preparing
- Ready for Pickup
- Out for Delivery
- Picked Up or Delivered
- Order cancelled
- Refund initiated and completed
- Scheduled-order reminder

The Restaurant Owner can configure applicable notification events and browser/email preferences.

For a scheduled order, the initial new-order notification occurs immediately after acceptance. A separate reminder occurs at the calculated preparation start time.

### Email Delivery Reliability

Email delivery does not determine whether a valid order is accepted.

- Accepted orders remain valid if customer or restaurant email delivery fails.
- Transactional email is submitted to a durable background queue.
- Temporary delivery failure uses exponential retry for up to 24 hours.
- Queued email survives an application restart.
- Idempotency controls prevent an unintended duplicate notification.
- Email states distinguish Queued, Provider Accepted/Sent, Delivered when provider-confirmed, Bounced, Failed, and Resent.
- Sent is not reported as Delivered without applicable provider confirmation.
- Repeated or final customer-email failure alerts the Restaurant Owner.
- A corrected customer email and resend are audited.
- Status, cancellation, refund, scheduled reminder, and Restaurant Owner new-order email use the same reliable delivery pattern.
- Failure of the Restaurant Owner new-order email does not suppress the real-time dashboard alert, sound, or browser notification.
- Email queues and logs do not contain passwords, payment credentials, raw administrator session tokens, or raw tracking links.
- Full rendered email content is not retained longer than operationally necessary.

## 17. Order Confirmation

After successful order submission, the customer receives:

- A German/English **Bestellbestätigung / Order Confirmation**, not a claimed statutory fiscal invoice
- Unique order number
- Restaurant identity and contact information
- Order date and time
- Delivery or pickup method
- ASAP or scheduled date/time
- Ordered items, options, extras, and instructions
- Price summary
- Secondary tax breakdown
- Payment method and status
- Estimated preparation or delivery information
- Restaurant contact information
- Secure website tracking link
- References to the applicable Terms and cancellation/refund policy versions

Payment wording follows verified state:

- Card or PayPal displays Paid only after provider-confirmed payment.
- Cash displays Payment due on Delivery/Pickup.
- Refunded displays only after provider-confirmed refund.
- A payment-provider receipt may be referenced separately when the provider supplies one.

The confirmation is available on the website, by email, and through the standard browser-printable order view.

The confirmation page is authoritative even when email delivery is delayed or fails. It displays:

- A clear instruction to save the order number
- The secure tracking link
- Restaurant contact information
- A visible email-pending or email-failed message when the immediate queueing attempt cannot be completed

The customer can continue to use manual tracking with matching order number and email. Email delivery failure does not cancel, duplicate, or change the accepted order.

Version 1 does not claim to provide:

- Statutory or fiscal invoice generation
- Sequential invoice-number management
- Structured German electronic invoices
- Fiscal receipt or Bon generation
- TSE or KassenSichV cash-register functionality
- DSFinV-K export
- POS or accounting-system synchronization
- Credit-note or partial-adjustment invoice workflows

The restaurant/client uses its applicable POS, cash-register, accounting, or adviser-approved process for required fiscal documents. Exact obligations are determined with the client's qualified tax/legal advisers.

References:

- German VAT Act § 14: <https://www.gesetze-im-internet.de/ustg_1980/__14.html>
- German Federal Ministry of Finance receipt guidance: <https://www.bundesfinanzministerium.de/Content/DE/FAQ/FAQ-steuergerechtigkeit-belegpflicht.html>

## 18. Website Order Tracking

Customers can track orders on the restaurant website without an account.

### Access Method 1 — Secure Email Link

- Confirmation email contains an unguessable secure tracking link.
- The link opens the restaurant website's Track Order page.
- The customer does not need to enter order details again.

### Access Method 2 — Manual Website Lookup

The customer enters:

- Order number
- Email address used for the order

Both values must match before details are displayed.

### Tracking Information

- Order number
- Delivery or pickup
- ASAP or scheduled date/time
- Current status and status timeline
- Ordered items and totals
- Estimated preparation or delivery information
- Restaurant contact information
- Cancellation and refund status

### Tracking Security

- Order number alone is insufficient.
- Repeated failed lookup attempts are rate-limited.
- Full payment information is never displayed.
- Delivery address is masked when appropriate.
- A secure tracking link remains valid until 30 days after the latest final operational or financial order event.
- Final events include Delivered, Picked Up, Cancelled, Refunded, or a later refund-resolution event.
- A future scheduled order does not lose tracking access before its final event merely because time has passed since confirmation.
- The link token is cryptographically unguessable and contains no customer email, address, or order data.
- Only a protected token representation is stored; the raw bearer token is not retained in ordinary database fields or logs.
- An expired or invalid link displays a generic unavailable response without revealing whether the order exists.
- Manual lookup using matching order number and email remains available until the applicable order data is anonymized or removed.
- Generating and sending a replacement tracking link invalidates the previous link.
- Correcting the order email invalidates the previous link before a replacement is sent.
- The Restaurant Owner can invalidate a link for a security or privacy request.
- Earlier retention, anonymization, or deletion invalidates the link immediately.
- Tracking-link expiry never extends the approved data-retention period.

## 19. Printing

- Automatic thermal-printer integration is not included in Version 1.
- Print queues, silent printing, retry, and multi-printer support are future modules.
- A normal browser-printable order view may be provided without specialized printer integration.
- Browser-printable order and kitchen views are operational documents and are not represented as fiscal receipts or statutory invoices.

## 20. Approved Future Items

- Customer accounts and account order history
- Saved addresses and preferences
- Bengali language pack
- Restaurant Manager and Staff roles
- Automatic thermal-printer integration
- SMS or WhatsApp only if later required as a client-specific module
- Maximum order capacity per time slot only if later required
