# Version 1 MVP Scope

## MVP Definition

The MVP is the smallest production-ready version that can be used by a real restaurant and sold to a client. It must be reliable and secure; MVP does not mean a low-quality prototype.

## Public Website

- Configurable restaurant name, logo, theme, and contact details
- Responsive homepage
- Menu categories
- Product search and filtering
- Product sizes, variations, and extras
- Shopping cart
- Delivery and pickup selection
- Customer contact and address information
- Cash-payment option
- Configurable online-payment option
- Checkout validation
- Order confirmation and unique order number
- Opening-hours and ordering-availability rules
- Contact page
- Legal-page placeholders
- Basic SEO and accessibility

## Administration Dashboard

- Secure administrator login
- Dashboard summary
- Category and product management
- Price, size, variation, extra, and availability management
- Incoming order list
- Automatic valid-order acceptance and operational acknowledgement
- Order-status management
- Restaurant information management
- Opening-hours management
- Delivery-area, minimum-order, and delivery-fee settings
- Homepage content management
- Gallery management
- Administrator account and password settings

## Template System

- Restaurant configuration
- Theme tokens for colors, typography, spacing, and component styles
- Feature switches
- Separate database and secrets for every client
- Demo and seed data
- Documented process for creating a new restaurant project
- Independent versioning of the master template

## Languages and Internationalization

- German (`de`) is the default language.
- English (`en`) is included in Version 1.
- Bengali (`bn`) is prepared as a future language pack but is not translated in Version 1.
- User-interface text must not be hardcoded into page components.
- Restaurant-managed content supports German and English values.
- Missing translations fall back to German.
- Public ordering flows and the administration interface support the selected languages.

## Configurable Feature Switches

- Delivery
- Pickup
- Online payment
- Cash payment
- Testimonials
- Gallery
- News or offers ticker
- Multiple languages
- Reservations as a future optional module

Guest checkout is the only checkout model in Version 1. Customer accounts are planned for a future version.

## Engineering Quality Included in the MVP

- Secure authentication and authorization
- Server-side input validation
- Responsive and accessible interfaces
- Database migrations
- Automated tests for critical flows and calculations
- Error handling and logging plan
- Backup and restore plan
- Separate staging and production environments
- Deployment, operations, and administration documentation
