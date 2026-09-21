# GitHub Repository Setup

## Recommended repository

- **Name:** `forksuite-restaurant-platform`
- **Visibility:** Private
- **Default branch:** `main`
- **Description:** Reusable bilingual restaurant ordering and management platform.

The master repository contains no restaurant credentials or production customer data. Client deployments should use separate private repositories, deployments and data boundaries.

## Before the first push

- Rotate any MongoDB credential that has previously been shared outside the secret manager.
- Rotate demonstration administrator credentials that have previously been shared.
- Confirm `.env.local` files are ignored with `git check-ignore`.
- Run `npm audit`, `npm test`, `npm run lint`, and `npm run build`.
- Review the complete staged diff before committing.

## Suggested initial commits

1. `chore: establish ForkSuite monorepo foundation`
2. `docs: add product discovery and MVP requirements`
3. `feat(backend): add secure restaurant platform API`
4. `feat(sales): add bilingual customer ordering website`
5. `feat(admin): add restaurant owner management platform`
6. `chore(ci): add automated repository quality checks`

Tag the reviewed baseline as `v0.1.0-alpha` after all commits are pushed.

## Repository settings

- Enable Dependabot alerts and updates.
- Enable secret scanning and push protection when available.
- Protect `main` and require the `CI / quality` check before merging.
- Disable force pushes and branch deletion on `main`.
- Use private security advisories for vulnerability reports.
- Do not add deployment secrets as repository variables; use encrypted environment secrets.

## Client repository policy

Create a new private repository and isolated deployment for each client. Copy a reviewed master release, configure environment secrets in the hosting platform, seed only that restaurant's data, and keep client-specific data out of the master repository.
