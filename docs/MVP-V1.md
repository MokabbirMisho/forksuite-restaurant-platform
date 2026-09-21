# Restaurant Platform Template — MVP Version 1

## Document Status

- **Status:** Approved
- **Version:** 1.0
- **Date:** 2026-07-25
- **Product:** Reusable Restaurant Platform Template
- **Approved by:** Project Owner

## 1. MVP Goal

Version 1 will be the smallest production-ready restaurant platform that can be configured, deployed, and sold to a real independent restaurant.

It will allow restaurant customers to place direct guest orders and allow the restaurant owner to manage the website, menu, and orders through one secure administration area.

Version 1 is a reusable master template, not a website for one specific restaurant.

## 2. Target Restaurants

### Primary Target

Small and medium-sized independent takeaway, pickup, and delivery restaurants.

### Secondary Target

Dine-in restaurants, cafés, and other independent food businesses that may enable ordering features when needed.

## 3. User Roles

### Customer / Guest

- Browse the restaurant website and menu
- Search and filter menu products
- Select product sizes, variations, and extras
- Add, update, and remove cart items
- Choose delivery or pickup
- Complete checkout without creating an account
- Receive an order number and confirmation
- View order status using the supported guest-order method

### Restaurant Owner

- Access the secure administration area
- Manage all restaurant settings
- Manage categories, products, prices, sizes, extras, and availability
- View automatically accepted orders, acknowledge them operationally, and update valid order statuses
- Manage customer and order information
- Manage website content, gallery, contact details, and opening hours
- Manage delivery, pickup, payment, and order settings
- View basic reports
- Manage the restaurant administrator account

### Template Owner / Developer

- Own and maintain the reusable master template
- Create and configure separate client projects
- Manage technical setup, deployment, updates, and maintenance
- Access restaurant business or customer data only when required and authorized for support

Restaurant Manager and Restaurant Staff are not separate roles in Version 1. The architecture should allow limited roles to be added in a future version.

## 4. Public Website Features

### Restaurant Branding and Information

- Configurable restaurant name and logo
- Configurable colors, typography, and visual theme
- Address, phone, email, and social links
- Opening hours
- Ordering availability based on business rules
- Configurable announcement or offer ticker

### Homepage

- Responsive header and navigation
- Hero or slider section
- Restaurant introduction
- Delivery and pickup information
- Featured products or categories
- About section
- Gallery
- Testimonials
- Order call-to-action
- Contact and location section
- Footer with legal and business links

Homepage sections can be enabled or disabled through configuration.

### Menu

- Menu categories
- Product cards with image, name, description, and price
- Product search and category filtering
- Product availability status
- Product badges such as vegetarian, spicy, popular, or new
- Sizes and price variations
- Optional extras and extra ingredients
- Special preparation instructions
- Consistent pricing across menu, cart, checkout, confirmation, and administration

### Shopping Cart

- Add customized products
- Update quantity
- Remove products
- Display selected size, variations, extras, and instructions
- Calculate subtotal
- Calculate configured discounts or promotional codes
- Calculate delivery fee and tax where applicable
- Display the final order total
- Continue-shopping action

### Checkout

- Guest checkout only
- Delivery or pickup selection
- Customer name, email, and phone
- Delivery address when delivery is selected
- Optional order instructions
- Cash-payment option when enabled
- Online-payment option when enabled
- Server-side validation
- Clear order summary
- Active acceptance of applicable Terms and cancellation/refund policy, with clear Privacy Notice information presented separately
- Clear payment-obligation order button
- Unique order number after successful submission

### Order Confirmation and Status

- Order-confirmation page
- Unique order number
- Ordered items and totals
- Delivery or pickup summary
- Estimated preparation or delivery information
- Guest order-status access without a customer account

### Supporting Pages

- Contact page
- Privacy Policy page or client-provided legal content
- Imprint / Impressum page or client-provided legal content
- Terms page where required
- Not-found and error pages

## 5. Administration Features

### Authentication and Security

- Secure Restaurant Owner login
- Secure password storage
- Server-side session and authorization checks
- Password-change capability
- Login protection and basic rate limiting
- Secure logout

### Dashboard

- Current order summary
- Order-status summary
- Basic revenue and order metrics
- Recent or incoming orders
- Quick links to common management actions

### Menu Management

- Create, edit, reorder, enable, disable, and delete categories
- Create, edit, enable, disable, and delete products
- Upload or select product images
- Manage names and descriptions in German and English
- Manage sizes and prices
- Manage variations, extras, and extra prices
- Manage badges and dietary information
- Mark products available or unavailable

### Order Management

- View incoming and historical orders
- Search and filter orders
- View order details
- Automatically accept valid cash orders after submission
- Automatically accept Card and PayPal orders after verified payment success
- Require operational acknowledgement of new auto-accepted orders
- Update order status
- Use the approved Payment Pending, Payment Successful, Accepted, Preparing, Ready for Pickup, Out for Delivery, Picked Up, Delivered, Payment Failed, Cancelled, Refund Pending, and Refunded lifecycle states where applicable
- Record timestamps for important order events

### Restaurant and Website Management

- Restaurant name, logo, and contact information
- Opening hours
- Delivery and pickup settings
- Minimum order and delivery fee
- Ordering availability
- Homepage content
- Slider or hero content
- About content
- Gallery
- Testimonials
- News or offer ticker
- Contact and location settings

### Customer Information

- View customer details stored with orders
- Search customer/order contact information
- Export or delete customer data according to the agreed privacy process

Version 1 does not include customer login accounts, saved addresses, saved payment methods, or a customer profile area.

## 6. Languages and Internationalization

- German (`de`) is the default and fallback language.
- English (`en`) is included in Version 1.
- Public website and administration interface support German and English.
- Restaurant-managed menu and website content can store German and English values.
- User-interface text must be stored in translation resources rather than hardcoded into page components.
- Bengali (`bn`) is planned for a later version and can be added as a language pack without redesigning the core application.

## 7. Configurable Feature Switches

The following capabilities can be enabled or disabled for each restaurant:

- Delivery
- Pickup
- Online payment
- Cash payment
- Gallery
- Testimonials
- News or offer ticker
- Multiple languages
- Selected homepage sections
- Optional consent-controlled public analytics, disabled by default

Customer accounts and reservations are not Version 1 feature switches because they are planned for later versions.

## 8. Template and Client Isolation

- The master template remains reusable and restaurant-independent.
- Each restaurant has a separate project or deployment.
- Each restaurant has a separate database.
- Each restaurant has separate environment secrets.
- Each restaurant uses its own domain and payment-provider account.
- One restaurant cannot access another restaurant's data.
- Restaurant-specific branding and data must not be hardcoded into the shared product core.
- A documented setup process will be provided for creating a new restaurant project.

## 9. Production and Engineering Requirements

### Quality

- Responsive mobile, tablet, and desktop interfaces
- Keyboard-accessible critical actions
- Accessible labels and form feedback
- Optimized images and assets
- No broken internal links
- Consistent business calculations
- Clear loading, empty, success, and error states

### Security and Privacy

- Server-side authentication and authorization
- Passwords never stored in plain text
- Secrets never committed to source control
- Server-side validation and safe input handling
- Payment-card data not stored in the restaurant database
- Customer-data export and deletion process
- Backup and restore process
- Security review before production release

### Testing

- Automated tests for critical pricing calculations
- Automated tests for ordering business rules
- Integration tests for database-backed operations
- End-to-end test for menu to cart to checkout to administration
- Responsive and browser testing
- Accessibility checks
- Backup and restore test

### Deployment and Operations

- Separate local, staging, and production environments
- Repeatable deployment process
- Database migrations
- Rollback procedure
- Error monitoring
- Service-health monitoring
- Backup schedule
- Operations and administrator documentation

Automatic thermal-printer integration is deferred to a future version. Version 1 may provide a standard browser-printable order view.

## 10. Version 1 Completion Criteria

Version 1 is complete when:

- A guest can complete a valid delivery or pickup order.
- The order is stored with a unique order number.
- The Restaurant Owner can view and manage the order securely.
- The Restaurant Owner can manage menu and website content without code changes.
- German and English work across the complete ordering and administration flow.
- A second restaurant can be created through configuration and data without changing the shared product core.
- Client data, secrets, databases, and deployments are isolated.
- Critical tests pass.
- Backup and restore have been successfully tested.
- Deployment and operation are documented.
- No unresolved critical security or production issue remains.

## 11. Explicitly Out of Scope for Version 1

- Customer registration and login
- Customer profile area
- Saved customer addresses
- Saved payment methods
- Customer order history inside an account
- Automatic thermal-printer integration
- Maximum order capacity per scheduled time slot
- SMS and WhatsApp notifications
- Bengali translation content
- Separate Restaurant Manager role
- Separate Restaurant Staff role
- Native Android or iOS applications
- Shared multi-restaurant SaaS dashboard
- Advanced table reservations
- Loyalty points and gift cards
- Live delivery-driver tracking
- Lieferando or Uber Eats integration
- POS or cash-register integration
- Advanced inventory management
- Employee scheduling or payroll
- AI chatbot
- Advanced marketing automation
- Complex accounting or tax reporting
- Statutory/fiscal invoice, receipt, TSE, KassenSichV, DSFinV-K, and accounting-document generation
- Multi-branch restaurant management
- Multi-currency checkout and automatic exchange-rate conversion

## 12. Future Version Candidates

- Customer accounts and order history
- Saved addresses and preferences
- Restaurant Manager and Staff roles
- Bengali language pack
- Reservations
- Loyalty and gift-card modules
- POS and delivery-platform integrations
- Multi-branch support
- Advanced analytics
- Fiscal invoice/receipt and accounting-integration modules
- Additional verified currencies and multi-currency capabilities

## 13. Approval Rule

No product code, dependency installation, or technology-stack setup should begin until:

1. This MVP document has been reviewed and approved by the project owner.
2. Phase 1 functional requirements and business rules have been completed.
3. The architecture and technology choices have been explained and approved.
