# ForkSuite Super Admin Guide

**Document status:** MVP Operations Guide  
**Product:** ForkSuite Restaurant Platform  
**Audience:** Platform owner, Super Administrators, and authorised support staff

## 1. Purpose

The ForkSuite Super Admin Panel is the platform-level control center for managing restaurant clients. It is separate from the Restaurant Admin Panel, which is used by an individual restaurant to manage its own menu, orders, customers, and website content.

The Super Admin controls the platform and client lifecycle; it does not replace the restaurant's day-to-day operations panel.

## 2. Access

Local development URL:

```text
http://localhost:3002
```

The Super Admin account uses a separate authentication and session system from Restaurant Admin accounts.

Never share Super Admin credentials with a restaurant client. Create a separate Restaurant Admin account for each client.

## 3. Main capabilities

### Dashboard / Overview

The Overview page provides a platform health summary:

- Total restaurants
- Active and trial subscriptions
- Monthly recurring revenue
- Subscriptions requiring attention
- Quick links to client management and onboarding

Dashboard metrics are loaded from the backend and MongoDB rather than being entered manually.

### Restaurants

The Restaurants section is used to manage client accounts.

Available actions:

- Create a restaurant
- Set the restaurant slug, city, and contact email
- Select the initial subscription plan
- Set the trial duration
- Edit restaurant profile information
- Change lifecycle status
- Create a Restaurant Admin account

Restaurant lifecycle statuses:

- **Onboarding:** Setup is not complete
- **Active:** Client is operational
- **Suspended:** Access is temporarily disabled
- **Archived:** Client is no longer active but retained for records

### Admin Users

The Admin Users section manages restaurant owner access.

Available actions:

- View restaurant administrators
- View email and restaurant association
- View last login time
- Activate an administrator
- Deactivate an administrator

Restaurant administrators should be created per restaurant. Do not reuse one owner account across unrelated restaurants.

### Onboarding

The Onboarding section tracks the setup progress of each restaurant.

Recommended seven-step checklist:

1. Restaurant profile
2. Branding and domain
3. Menu setup
4. Delivery and pickup settings
5. Payment configuration
6. Admin access
7. Website publication

A restaurant should only be marked Active after the required onboarding steps are complete and the client has approved the website.

### Subscriptions

The Subscriptions section provides a platform-wide view of client plans.

Available information:

- Restaurant
- Plan
- Subscription status
- Monthly price
- Trial end date
- Renewal date

Supported statuses:

- Trial
- Active
- Past due
- Cancelled
- Expired

Changing a subscription status creates an activity record for traceability.

### Plans and Features

Plans define the packages that can be assigned to restaurants.

Plan fields include:

- Unique plan key
- Display name
- Description
- Monthly price in EUR
- Included feature list

Plans can be created and edited from the Plans page. Before changing the price or included features of an existing plan, check which restaurants are currently using it.

### Activity Log

The Activity Log records important platform actions, including:

- Restaurant creation
- Restaurant status changes
- Restaurant Admin creation or status changes
- Plan creation or updates
- Subscription status changes

Use the Activity Log when investigating a client issue or reviewing administrative changes.

## 4. Recommended client onboarding workflow

1. Create the restaurant from **Restaurants → Add restaurant**.
2. Select the initial plan and trial duration.
3. Confirm the restaurant appears with `Onboarding` status.
4. Create the restaurant owner account.
5. Share the Restaurant Admin login securely with the owner.
6. Complete the onboarding checklist with the client.
7. Verify menu, delivery, pickup, payment, and domain settings.
8. Test one complete customer order.
9. Change the restaurant status to `Active`.

## 5. Tenant and data separation

Each restaurant is treated as a separate tenant. Restaurant Admin users are associated with a `restaurantId`. Menu, orders, customers, and related operational data must remain within that restaurant boundary.

Super Admin users may view platform-wide data. Restaurant Admin users must only access their own restaurant's data.

When creating or migrating a restaurant, always verify that the restaurant, admin user, categories, products, and orders are linked to the same tenant.

## 6. Security rules

- Use a unique Super Admin password and rotate it before production deployment.
- Do not commit `.env.local` files, database credentials, or passwords to GitHub.
- Use separate accounts for Super Admin and Restaurant Admin roles.
- Deactivate accounts immediately when a staff member leaves.
- Prefer suspending or archiving a restaurant over deleting its data.
- Review the Activity Log after sensitive changes.
- Use HTTPS, secure cookies, restricted CORS, and production rate limits when deployed.

## 7. Common operating checks

Before activating a restaurant, verify:

- Restaurant profile and contact details are correct
- At least one menu category and product are available
- Delivery/pickup rules are correct
- Admin owner can sign in
- Customer checkout works
- Order status updates work
- Customer tracking works
- The correct language and branding are visible

## 8. Local development commands

Start all ForkSuite services:

```bash
npm run dev
```

Run the full verification suite:

```bash
npm run check
```

Run the tenant migration for the default demo restaurant:

```bash
npm run db:migrate-tenant --workspace=@forksuite/backend
```

## 9. Current MVP boundaries

The Super Admin MVP currently covers client lifecycle, onboarding, plans, subscriptions, admin access, activity tracking, and tenant-aware operational data.

The following integrations are separate production work:

- Automated payment collection and invoices
- Automatic renewal notifications
- Custom-domain provisioning
- Email invitation delivery
- Printer and third-party integrations

These capabilities should be added behind explicit feature and security review.
