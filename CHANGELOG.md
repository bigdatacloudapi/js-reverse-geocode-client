# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2026-12-09 (Unreleased)

### Fixed
- Fixed "window is not defined" error when importing in Node.js — imports are now side-effect free, with browser environment checks performed only on instantiation
- Added clear error message when attempting to use the library outside a browser environment, directing users to BigDataCloud's server-side SDKs
- Corrected fair use policy URL to working endpoint
- Clarified that HTTP 402 bans are temporary, not permanent
- Fixed 404 link to keyed Reverse Geocoding API documentation

### Added
- TypeScript type definitions (`index.d.ts`) with complete API and response field documentation
- Proper `package.json` exports map supporting ESM, CommonJS, and script tag usage
- Explicit export for `bigdatacloud_reverse_geocode.js` to maintain backwards compatibility with existing script-tag users
- Comprehensive unit tests with mocked dependencies and recorded API fixtures (no live API calls)
- GitHub Actions CI workflow with linting, type checking, and testing on Node.js 22 and 24
- GitHub Actions release workflow with npm trusted publishing (OIDC provenance) using Node.js 24
- CHANGELOG.md to track version history
- Enhanced error handling for HTTP 402 (fair use policy violations) with clear, specific error messages

### Changed
- Updated README to Australian English throughout (personalise, localise, behaviour)
- Improved README with clearer fair use policy documentation and working examples
- Updated script tag usage documentation with jsDelivr CDN URLs pointing to `bigdatacloud_reverse_geocode.js`
- Removed incorrect API field references (`localityName`, `isEuropeanUnion`) from documentation
- Added `bugs` URL to package.json metadata
- Raised minimum Node.js version to 22 (engines field)
- Removed "explicit" from permission wording (now just "with the user's permission")

### Documentation
- Clarified that the library resolves only the current device's real-time GPS location
- Added correct links to BigDataCloud's fair use policy and server-side SDKs
- Updated response field documentation to match actual API contract (`locality`, not `localityName`)
- Added examples using Adelaide coordinates (-34.9285, 138.6007) throughout
- Documented that `lookupSource` values are "coordinates" and "ip geolocation" (with space)
- Added official Privacy section with BigDataCloud's data handling policy

## [2.0.0] - 2026-04-09

### Changed
- Complete rewrite with modern ES module support
- Added automatic GPS-first with IP fallback
- Removed public coordinate-accepting methods for fair use policy compliance
- Updated documentation and examples

## [1.x] - 2019-2024

Legacy versions with script tag support and callback-based API.
