# GuardKit

A TypeScript-first backend toolkit for Node.js.

GuardKit aims to make common backend tasks easier with reusable utilities, validation, configuration, Express middleware, and security helpers.

> **Project status:** GuardKit is under active development. APIs may change, and the project is not ready for production use. It has not been published to npm.

## What GuardKit currently includes

- Typed configuration helpers and runtime checks.
- Object, string, number, array, and async utility functions.
- A basic object validation engine and Express request-body middleware.
- HTTP errors and consistent success/error response helpers.
- Express security setup for headers, CORS, rate limits, JSON body limits, and IP rules.
- Password hashing with Node.js `scrypt`, HS256 JWT helpers, and Express Bearer-token and role/permission middleware.
- Express file upload limits using Multer.
- Structured JSON logging with sensitive-field redaction.
- In-memory caching, pagination metadata, cache headers, and response compression.

See the [API reference](docs/api-reference.md) for public import paths and the guides below for examples and limitations.

## Documentation

- [Getting started](docs/getting-started.md)
- [Express integration](docs/express.md)
- [Configuration reference](docs/configuration.md)
- [Validation reference](docs/validation.md)
- [Security reference](docs/security.md)
- [Authentication and authorization](docs/authentication.md)
- [File uploads](docs/uploads.md)
- [API reference](docs/api-reference.md)

## Requirements

- Node.js 22.12 or later
- TypeScript 5.9 or later for TypeScript projects
- Express 4 or 5 for Express integrations

Express adapters use peer dependencies. Install the framework packages required by the specific GuardKit features you use.

## Local development

Clone the repository, install dependencies, then run the type check and build:

```powershell
npm install
npm run check
npm run build
```

Run the example server with a local-only JWT secret set in the current PowerShell session:

```powershell
$env:GUARDKIT_JWT_SECRET = "replace-with-a-local-development-secret"
npm run example
```

The example runs at `http://localhost:3000`. It includes routes for request validation, the demo admin flow, uploads, and cache headers. The example token-generation script is for local use only; do not expose it as a production route.

## Installation

GuardKit is not published to npm yet. Public installation instructions will be added when a release is available.

## Security and limitations

GuardKit provides building blocks, not a complete security review or application framework. Review the security notes in the documentation before using any feature.

- JWTs use HS256 shared-secret signing; keep a strong secret outside source control.
- A signed JWT is not encrypted.
- Upload MIME values are supplied by the client and do not prove file contents.
- The default in-memory cache and rate-limit store are local to one process.
- Validation currently supports flat object schemas and basic field rules.
- Application-specific authentication, persistence, authorization, and error handling remain the app developer's responsibility.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch, commit, and local verification guidance.

## License

GuardKit is licensed under the MIT License. See [LICENSE](LICENSE).
