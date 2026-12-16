# Contributing to GuardKit

Thanks for your interest in contributing. GuardKit is under active development, so public APIs and project structure may change.

## Before contributing

- Check the existing documentation and source code to understand current behavior.
- Keep each change focused on one feature or fix.
- Do not commit passwords, API keys, signing secrets, tokens, local environment files, or Postman workspace state.
- Avoid adding dependencies when a small, well-maintained built-in solution is available.
- Do not implement cryptography yourself; use established libraries and Node.js cryptographic APIs.

## Branches

Create a feature branch from the latest `main` branch. Use a short descriptive name, for example:

```text
feature/validation-arrays
fix/upload-error-response
docs/configuration-guide
```

Keep `main` as the integration branch. Do not base a new feature branch on another unmerged feature branch unless the work depends on it; document that dependency in the pull request.

## Commit messages

Use a short Conventional Commit style message:

```text
feat: add nested schema validation
fix: handle empty upload field names
docs: clarify CORS configuration
chore: update development scripts
```

## Local checks

From the repository root, install dependencies and run:

```powershell
npm install
npm run check
npm run build
```

Run the example when a change affects its behavior:

```powershell
$env:GUARDKIT_JWT_SECRET = "replace-with-a-local-development-secret"
npm run example
```

Never commit the example secret. Use a temporary local value only.

## Documentation changes

- Update the relevant guide when public behavior, options, or limitations change.
- Keep examples aligned with the implementation.
- State limitations clearly, especially where an option depends on client-provided data or process-local storage.

## Pull requests

Describe the change, its user-facing behavior, and any limitations. Include the commands you ran and their results. Link related issues when available.

## Release status

GuardKit is not yet published to npm and is not ready for production use. Release and publishing instructions will be added after its APIs and package setup are reviewed.
