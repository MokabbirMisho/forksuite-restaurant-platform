# Exception and Failure Journeys — MVP Version 1

## Document Status

- **Phase:** Phase 1 — Requirements Engineering
- **Status:** Approved
- **Product:** Reusable Restaurant Platform Template
- **Scope:** Public website, ordering, payments, notifications, administration, integrations, and recovery

## 1. Purpose

This document defines safe and recoverable behaviour when normal customer, Restaurant Owner, application, infrastructure, or provider journeys cannot complete as expected.

## 2. Universal Failure Principles

Every failure journey follows these principles:

1. Do not report success when success is not confirmed.
2. Do not create duplicate orders, payments, refunds, or notifications.
3. Preserve the cart and other recoverable non-secret state where safe.
4. Explain the next available action clearly.
5. Do not expose secrets, internal stack traces, database errors, tokens, or exploitable implementation details.
6. Monitor, correlate, and audit operationally important failures.
7. Never show one restaurant's data as another restaurant's fallback.
8. Keep server-side business rules authoritative.

## 3. Public Website and Content Failure

### Restaurant Configuration Unavailable

- Data from another restaurant or generic seed data is never displayed as production restaurant data.
- Ordering remains disabled.
- A safe temporary-unavailability page is displayed.
- Restaurant contact information may be displayed only from an approved safe cached source.
- Monitoring and operational alerting are triggered.

### Image or Media Failure

- Layout remains usable.
- An accessible placeholder is displayed.
- Product name, price, description, and ordering controls remain usable when the image is non-essential.
- Image failure alone does not block ordering.

### Optional Analytics or Embed Failure

- Public content, menu, cart, and checkout continue normally.
- Static map presentation or a directions link remains available where configured.
- Optional-provider technical errors do not need to interrupt the customer journey.

## 4. Menu and Cart Failure

### Product Becomes Sold Out or Inactive

- The affected cart item is marked invalid.
- Checkout is blocked until the customer corrects or removes the item.
- Other valid cart items remain.
- The product is not silently replaced.

### Product Price Changes

- The old and current prices are displayed.
- The customer is not silently charged the new price.
- The cart changes only after explicit customer confirmation.

### Option or Extra Is Removed

- The affected item requires correction.
- Valid selections are preserved.
- An invalid selection is not replaced automatically.

### Cart Is Corrupt or Expired

- The server rejects unsafe or unrecognizable cart data.
- A clear expired or invalid-cart message is displayed.
- The platform may rebuild recoverable valid items.
- Personal or payment data is not reconstructed from expired cart storage.

## 5. Checkout Rule Changes

The server revalidates the complete checkout immediately before submission.

If the restaurant changes a relevant rule while the customer is checking out, the customer is shown the updated rule and must confirm or reselect as applicable.

Relevant changes include:

- Restaurant closes
- Ordering is paused
- Selected time becomes unavailable
- Delivery radius, fee, or minimum changes
- Fulfilment method becomes unavailable
- Payment method becomes unavailable

The cart remains available.

- If ASAP becomes unavailable, an eligible scheduled option is offered.
- If a scheduled slot becomes invalid, the customer selects a new eligible slot.
- Updated prices, fees, discounts, tips, and totals are displayed before submission.

## 6. Network Loss and Duplicate Submission

### Connection Is Lost After Submit

- The interface does not immediately claim that the order failed.
- The platform checks the logical request using its idempotency key.
- The customer sees a Checking Order Status state.
- A retry returns the existing result or safely permits a new attempt only when no previous order or charge exists.
- Duplicate order or payment creation is prohibited.

### Double Click, Refresh, or Browser Back

- The submission action is disabled while processing.
- Repeated logical requests return the same outcome.
- Refreshing confirmation does not create a new order.
- Browser Back does not repeat a charge.

## 7. Payment Failure and Reconciliation

The approved payment rules apply:

- Provider unavailable: offer retry or another enabled payment method.
- Customer cancels payment: preserve the cart.
- Payment fails: do not accept the order.
- Customer browser closes: continue webhook or server API reconciliation.
- Payment succeeds but order finalization fails: enter Payment Review.
- Verified payment arrives late: revalidate the order.
- Late order is invalid: begin a full refund.
- Refund temporarily fails: remain Refund Pending, retry, and alert.
- Provider currency mismatch: block payment.
- Duplicate provider event: maintain one logical outcome.

An uncertain payment state is not guessed as success or failure.

A confirmed charge must resolve to exactly one accepted order or one confirmed full refund.

## 8. Notification Failure

- Customer or restaurant email failure does not cancel an accepted order.
- Transactional email uses the approved durable 24-hour retry process.
- Real-time Dashboard alert is independent of restaurant email.
- If browser notification is unavailable, a visible Dashboard alert remains.
- If sound is unavailable or muted, the visible unacknowledged state remains.
- If all notification channels fail, the accepted order remains stored and monitoring alerts the responsible operator.
- Notification retries do not create unintended duplicate customer messages.

## 9. Admin Real-Time Connection Failure

- The administration interface displays a Disconnected or Reconnecting banner.
- The Restaurant Owner is not encouraged to rely blindly on stale sound or real-time state.
- A safe manual refresh or polling fallback is available.
- Reconnection fetches missed orders and current server state.
- Fetching missed work does not create duplicate alerts or orders.
- Acknowledgement and status values synchronize from the server.

## 10. Scheduled-Order Failure

- Failure of the preparation reminder does not remove the order from Upcoming Scheduled Orders.
- An overdue preparation start displays a persistent warning.
- Later setting changes do not hide or silently alter an accepted scheduled order.
- An operational conflict requires customer contact and the approved cancellation/refund workflow.

## 11. Authentication and Session Failure

- The administrator receives a warning before session expiry where safe and practical.
- Reauthentication can return the administrator to the protected workflow.
- Passwords and MFA secrets are not preserved as resumable form state.
- Unauthorized actions are denied on the server.
- Deactivating an administrator revokes applicable sessions.
- Login and recovery responses do not reveal internal account state.

## 12. Admin Save and Concurrent Edit Failure

### Save Failure

- The interface does not show a false success state.
- Entered form data is preserved where safe.
- A retry action is available.
- Validation errors identify the relevant fields.
- The currently published version remains unchanged.

### Concurrent Content or Setting Edit

- A later save does not silently overwrite a newer version.
- The interface displays a version conflict.
- Reload, compare, and reapply actions are provided where appropriate.
- Order and status actions validate against current server state.

## 13. File Upload Failure

- Invalid type or size is rejected.
- Unsafe content is rejected.
- A partial upload is not published.
- When replacement fails, the previous published image remains.
- Retry and remove actions are clear.
- Media belonging to another restaurant cannot be referenced.

## 14. Contact-Form Failure

- Success is displayed only after the durable delivery queue accepts the message.
- If the queue cannot accept it, the interface does not show false success.
- Form content remains available in the browser for correction or retry.
- Phone and direct email alternatives are displayed where configured.
- Temporary delivery failure is retried for up to 24 hours.
- Final failure creates Dashboard or operational monitoring alerting.
- Message content can remain available only as long as required for delivery resolution and does not become a permanent administration inbox.

## 15. Database or Application Outage

### Before Payment

- New order submission is blocked.
- Payment is not initiated.
- A safe temporary-unavailability message is displayed.
- The cart is preserved where possible.
- Approved cached public read-only content may remain browsable.

### After Payment

- Provider events are retained or later reconciled.
- The outcome is exactly one accepted order or one confirmed full refund.
- The Restaurant Owner is alerted.
- The customer receives the final resolution email.

Administration write operations never display false save or status success during an outage.

## 16. Backup Restore and Recovery

After restoration:

- Payment-provider events are reconciled.
- Duplicate orders and refunds are prevented.
- Missing retryable notification jobs are rebuilt or retried where safe.
- Order and payment state consistency is checked.
- Recovery actions and findings are documented.
- The Restaurant Owner performs or receives an operational verification appropriate to the incident.

## 17. Security and Rate-Limit Events

- Repeated login, tracking, contact, or other sensitive attempts are rate-limited.
- The user receives a generic and understandable message.
- A legitimate retry path remains available.
- Sensitive internal reasons are not exposed.
- Suspicious activity is recorded and alerted according to severity.
- Restaurant isolation remains enforced during every error and fallback path.

## 18. Error Communication

Customer-facing errors are available in German and English and explain:

- What happened in plain language
- What customer state was preserved
- What the customer should do next
- Restaurant contact information where relevant

Customer errors do not reveal stack traces, database messages, provider secrets, tokens, or exploitable implementation detail.

Administrator errors can include useful operational context but still exclude secrets and unnecessary security-sensitive details.

Traceable operational failures use a correlation identifier that can be shared with support without exposing credentials.

## 19. Verification

The exception journeys are verified through:

- Automated business-rule and idempotency tests
- Payment success, failure, timeout, duplicate-event, and reconciliation tests
- Network interruption tests
- Cart revalidation tests
- Concurrent administration tests
- Notification queue and provider-failure tests
- Geocoding and external-provider failure tests
- Database unavailability tests
- Backup-restore and post-restore reconciliation tests
- Security rate-limit and isolation tests
- German and English error-message checks
- Accessibility checks for errors, retry actions, and status messages

