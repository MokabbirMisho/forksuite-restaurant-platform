# Security Policy

## Supported versions

ForkSuite is in active pre-release development. Security fixes are applied to the latest `main` branch until the first supported production release is published.

## Reporting a vulnerability

Do not disclose vulnerabilities, credentials, customer data, or exploit details in a public GitHub issue.

Use a private GitHub security advisory when available, or contact the repository owner privately. Include the affected component, reproduction steps, expected impact, and a safe proof of concept. Do not access data that does not belong to you and do not perform destructive testing.

## Secret handling

- Never commit `.env.local` or production environment files.
- Never place MongoDB URIs, passwords, payment credentials, session tokens, or reset tokens in issues, pull requests, screenshots, or logs.
- Use isolated credentials for every environment and restaurant deployment.
- Rotate a credential immediately if it is exposed, even if it was later removed from a file or message.
- Store deployment secrets in the selected hosting provider's encrypted secret manager.

## Production boundary

The current alpha is not a production-security certification. A production launch requires the documented security, privacy, backup, monitoring, payment, email, accessibility, and operational-readiness reviews.
