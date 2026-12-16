# Changelog

All notable GuardKit changes will be documented here.

GuardKit has not had a public release. This changelog currently records the development work included in the unreleased `0.1.0` package line.

## Unreleased

### Added

- TypeScript package foundation with ESM exports and declaration files.
- Typed configuration helpers and runtime configuration validation.
- Core object, string, number, array, and async utilities.
- Basic object schema validation and Express request-body validation.
- HTTP error classes and consistent success/error response helpers.
- Express adapters for authentication, authorization, security, uploads, cache headers, and compression.
- Password hashing using Node.js `scrypt` and HS256 JWT signing and verification.
- Role and permission helpers for route access checks.
- Configurable Multer upload limits and MIME value checks.
- Structured JSON logging with sensitive-field redaction.
- Process-local memory cache, pagination metadata, and cache-control header helpers.
- Basic example application and documentation guides.

### Known limitations

- APIs may change before a stable release.
- Schema validation is limited to flat objects and basic rules.
- JWT support currently uses HS256 shared secrets; session persistence, refresh tokens, OAuth, and revocation are not implemented.
- Upload MIME checks use client-reported values and do not inspect file signatures.
- The default in-memory cache and rate-limit store are local to one process.
- An Express-wide error handler and production deployment guidance are not included yet.

## Release history

There are no public releases yet.
