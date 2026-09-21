# Contributing to ForkSuite

ForkSuite is currently a private proprietary project. Contribution access must be authorized by the repository owner.

## Workflow

1. Create a focused branch from the latest `main` branch.
2. Keep restaurant-specific credentials, content and customer data outside source control.
3. Update requirements or architecture documentation when behavior changes.
4. Add or update automated tests for business rules and security boundaries.
5. Run `npm run check` before opening a pull request.
6. Use the pull-request template and explain any deployment or data-migration impact.

Recommended branch names:

```text
feature/short-description
fix/short-description
docs/short-description
```

Use clear conventional commit subjects such as `feat(admin): add user session controls` or `fix(checkout): enforce delivery minimum`.

## Definition of done

- The requested behavior is implemented and reviewed.
- Tests, type checks, lint and production builds pass.
- No secrets or personal data are present in the diff.
- Error, loading, empty and authorization states are considered.
- German/English and responsive behavior are verified where relevant.
- Documentation and environment examples are current.
