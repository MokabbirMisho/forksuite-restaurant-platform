# Public Website Journey — MVP Version 1

## Document Status

- **Phase:** Phase 1 — Requirements Engineering
- **Status:** Approved
- **Product:** Reusable Restaurant Platform Template
- **Reference direction:** Gastrofox public demo experience with original production implementation and configurable restaurant branding

## 1. Purpose

This document defines how a guest discovers the restaurant, browses public content, enters the ordering journey, completes an order, and returns to guest order tracking.

Detailed cart, checkout, payment, confirmation, and tracking business rules are defined in the approved Customer Order Journey and apply fully here.

## 2. Primary Journey

```text
Homepage
→ Menu
→ Product Details
→ Cart
→ Checkout
→ Order Confirmation
→ Guest Tracking
```

Supporting journeys include:

```text
Homepage → About / Gallery / Testimonials / Contact
Homepage → Legal Pages
Any Public Page → Language Switch
```

## 3. First Visit

- German is the public default language.
- Browser language alone does not automatically redirect a visitor to English.
- The visitor can switch manually between German and English.
- The selected language is remembered using strictly necessary preference storage.
- If optional analytics is enabled, the approved consent interface is displayed.
- A strictly-necessary-only deployment does not require an intrusive optional-consent banner, but its Cookie Notice remains accessible.
- A promotional popup is not required before the website can be used.
- Critical restaurant identity, ordering availability, navigation, and legal information remain accessible without optional analytics consent.

## 4. Header and Navigation

The responsive desktop and mobile header provides:

- Restaurant logo and display name
- Home
- Menu
- About
- Gallery
- Contact
- Order Now action
- Language switcher
- Cart icon and item count
- Opening and ordering status
- Mobile navigation control

Required Menu, Cart, and checkout routes cannot be broken through content management.

The active-page state, keyboard focus, mobile navigation state, and cart count must be clear and accessible.

## 5. Homepage

The homepage can contain, in the approved configurable order:

1. News or Offer Ticker
2. Header
3. Hero or Slider
4. Ordering Availability
5. Featured Categories
6. Featured Products
7. About Us
8. Delivery and Pickup Information
9. Order Call to Action
10. Gallery
11. Testimonials
12. Contact and Map
13. Footer

The Restaurant Owner can enable, disable, and reorder optional content sections.

Protected elements include:

- Header and primary navigation
- Primary ordering access when ordering is enabled
- Cart access when the cart contains items
- Footer legal links
- Critical ordering and legal status information

Disabling an optional empty section removes its public navigation entry where appropriate.

## 6. Featured Content

The Restaurant Owner can:

- Mark a category as Featured
- Mark a product as Featured
- Configure featured display order

Featured content follows normal category and product publication and availability rules.

- Inactive or unpublished items are never shown.
- Sold-out products follow the approved sold-out presentation and cannot be added to the cart.
- When there is no eligible featured content, the corresponding homepage section is hidden automatically.

## 7. Ordering Availability

Public ordering state is communicated clearly and consistently.

Possible presentations include:

- Open — ASAP available
- Scheduled orders only
- Temporarily paused
- Closed — next available time
- Delivery unavailable
- Pickup unavailable
- Online ordering unavailable

The menu remains browsable when the restaurant is closed or ordering is paused.

When scheduled ordering is enabled, an eligible future time can still be selected according to the approved scheduling rules.

Ordering-state messages use German and English content and do not rely only on colour.

## 8. Menu Journey

The customer can:

- Browse menu categories
- Search products
- Filter by category
- View dietary labels and product badges
- Open ingredient, allergen, and additive information
- See Available and Sold Out states
- Open product details

Search and category state remain understandable when no results are found. An empty result provides a clear reset action.

Products and categories follow their approved visibility, publication, ordering, and language-fallback rules.

## 9. Product Details

The product page or modal displays:

- Product image
- German or English name
- German or English description
- Base or size price
- Variations
- Extras
- Ingredients
- Allergens and additives
- Dietary labels
- Special preparation instruction field
- Quantity
- Calculated item total
- Add to Cart action

Rules include:

- Required options must be completed before adding to cart.
- Minimum and maximum selection rules are validated.
- Sold-out or inactive products cannot be newly added.
- The displayed item total updates when quantity, size, variation, or extras change.
- The server revalidates all product selections and prices later in the journey.
- Closing the product view before adding does not create an unintended cart item.

## 10. Cart

The cart can be presented as a drawer, page, or responsive combination and includes:

- Products
- Sizes, variations, and extras
- Customer preparation notes
- Quantity controls
- Remove action
- Items subtotal
- Promo discount when applicable
- Delivery fee when applicable
- Tip when applicable
- Final total
- Continue Shopping
- Checkout

The approved 24-hour device persistence and server revalidation rules apply.

The cart item count remains synchronized in the public header. Changing language does not clear the cart.

## 11. Checkout

Checkout follows the approved Customer Order Journey:

1. Delivery or Pickup
2. Address and radius validation when Delivery applies
3. ASAP or scheduled fulfilment
4. Customer information
5. Promo and tip
6. Payment method
7. Final review
8. Terms acceptance and Privacy Notice
9. `Zahlungspflichtig bestellen` or `Order and Pay`

When the customer navigates backward, valid non-payment checkout information can remain available within the same browser session.

Payment credentials and secrets are never stored as checkout-resume data.

## 12. Confirmation and Tracking

After successful submission, the customer receives the approved bilingual Bestellbestätigung / Order Confirmation with:

- Order number
- Complete order summary
- Delivery or Pickup
- ASAP or scheduled information
- Verified payment state
- Current order status
- Secure tracking link
- Save-order-number instruction
- Restaurant contact information
- Email delivery state where relevant

Guest tracking remains available through:

- Secure email link
- Manual order-number-plus-email lookup

The approved token expiry, masking, rate limiting, correction, and retention rules apply.

## 13. About, Gallery, and Testimonials

- German and English content are supported.
- Images are responsive and optimized.
- Gallery controls are keyboard accessible.
- Images contain appropriate alt text.
- Testimonials are managed by the Restaurant Owner.
- Public testimonial submission is not included.
- Empty or disabled sections are hidden from public navigation.
- Content publication follows Draft, Preview, Publish, revision, and visibility rules.

## 14. Contact

The public Contact experience provides:

- Restaurant address
- Phone
- Public email
- Opening hours
- Directions link or static map presentation
- Social links
- Optional protected contact form
- Clear form success and failure feedback

Non-essential third-party map or media content does not load before relevant optional consent.

The contact form follows the approved name, email, optional phone, message, privacy acknowledgement, rate-limit, spam-protection, and email-delivery rules.

## 15. Footer and Legal Pages

The footer provides:

- Restaurant identity and contact
- Opening hours
- Public navigation
- Imprint / Impressum
- Privacy Policy
- Terms
- Cancellation and refund policy
- Cookie Settings
- Copyright information

Legal pages display the current published version. Historical order evidence continues to reference the applicable immutable checkout-time versions.

## 16. Language URLs

The public URL convention uses explicit locale prefixes:

```text
/de/menu
/de/contact
/en/menu
/en/contact
```

Requirements include:

- Switching language opens the equivalent translated page when it exists.
- Missing English restaurant content uses the approved German fallback.
- The cart is retained across language changes.
- Page language is declared correctly for assistive technology.
- Search-engine language alternatives can be identified.
- Internal links preserve the active locale.

## 17. Public Error and Empty States

The public experience includes safe states for:

- Loading
- Empty content
- No search results
- Sold Out
- Ordering paused
- Restaurant closed
- Address invalid or unverified
- Payment failed
- Email delayed or failed
- Contact-form failure
- Not Found
- Temporary service unavailable

An error does not unnecessarily destroy cart, checkout, or confirmed-order state.

Detailed exception behaviour is defined in the separate Exception and Failure Journeys document.

## 18. Public Safety and Quality

- Administration routes do not appear in public navigation.
- Draft or unpublished content is not public.
- Server-side validation remains authoritative for prices and business rules.
- Media is delivered through the approved safe upload and isolation controls.
- Critical journeys support keyboard, focus, screen reader, zoom, touch, and responsive use.
- Internal navigation is validated against broken links.
- Restaurant-specific identity and content are configuration rather than hardcoded product source.
- Optional analytics refusal does not reduce core functionality.
- Public content does not expose internal notes, secrets, audit records, or unnecessary personal data.

## 19. Acceptance Summary

The Public Website Journey is acceptable when a guest can:

- Understand the restaurant identity, availability, and fulfilment options
- Navigate the website in German or English
- Browse public content and the menu
- Configure a valid available product
- Maintain a cart across normal navigation and language changes
- Enter the approved checkout journey
- Complete a valid order
- Preserve proof of confirmation even when email is delayed
- Return to secure guest tracking
- Access contact and legal information

