# Version 1 Success Criteria

Version 1 is considered complete and sellable only when the following measurable conditions are satisfied.

## Customer Ordering

- Customers can browse the menu on mobile and desktop.
- Customers can select product sizes, variations, and extras.
- Cart subtotal, discounts, tax, delivery fee, and total are calculated consistently.
- Delivery and pickup checkout flows work when enabled.
- A valid order is stored in the database.
- Each order receives a unique order number and confirmation.
- Invalid or incomplete order information cannot be submitted.

## Administration

- Unauthorized users cannot access administration pages or operations.
- Administrators can manage categories, products, prices, and availability without changing code.
- Administrators can view incoming orders and update their statuses.
- Administrators can update opening hours, delivery settings, and website content.
- Destructive or business-critical actions require confirmation.
- Approved administration changes appear correctly on the public website.

## Template Reusability

- A new restaurant can be created through configuration and data rather than changes to core application code.
- Each client has separate secrets, deployment, and database.
- One client cannot access another client's data.
- Restaurant menu data can be imported or seeded in a structured format.
- When client information and assets are ready, a new staging site can be prepared within two hours.

## Languages

- German is the default language.
- German and English work across the complete public ordering flow.
- Website and menu content can be stored in German and English.
- Missing translations fall back to German.
- Bengali can be added later without redesigning the core application.

## Quality and Compatibility

- Core flows work on current Chrome, Safari, Firefox, and Edge versions.
- The website is responsive on mobile, tablet, and desktop.
- Important actions can be completed with a keyboard.
- Images are optimized.
- No broken internal links remain.
- Prices and totals are consistent across menu, cart, checkout, confirmation, and administration.
- The production build contains no unresolved critical errors.

## Performance Targets

- Public pages avoid unnecessary JavaScript and oversized assets.
- Mobile Lighthouse Performance target is at least 90 under the agreed test conditions.
- Lighthouse Accessibility, Best Practices, and SEO targets are at least 90.

## Security and Privacy

- Passwords are never stored in plain text.
- Secrets are not committed to source control.
- Authorization is enforced on the server.
- User input is validated and safely handled.
- Payment-card data is not stored in the restaurant database.
- Customer-data export and deletion processes are defined.
- Backup and restore are successfully tested at least once.
- No unresolved critical security issue remains at release.

## Testing and Deployment

- The menu-to-cart-to-checkout-to-admin flow has automated coverage.
- Critical pricing and order calculations have automated tests.
- Staging and production environments are separate.
- Deployment is documented and repeatable.
- A rollback procedure is documented.
- Error monitoring and service-health monitoring are active.

## Business Readiness

- A client-onboarding checklist exists.
- An administrator user guide exists.
- Ownership and recurring-cost responsibilities are documented.
- The master template remains separate from client-specific projects.
- A demonstration version is ready for client presentations.

