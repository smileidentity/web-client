# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Embed: Tapping Continue twice, or tapping its label or arrow icon, no longer sends the ID information twice in Biometric KYC, Enhanced KYC and Basic KYC, and Document Verification submits a capture only once. The second request used to fail with "This link has already been used". Pressing Enter in an ID information field now submits the form instead of reloading the page
- Embed: Uploads no longer sometimes leave out `active_liveness_version`. The metadata was cleared 50ms after the camera screens started, which could drop the liveness version the selfie capture had just reported

## [11.7.0] - 2026-11-23

### Changed

- Breaking for custom translations that contain markup. Localisation: `tHtml()` and `translateHtml()` now escape the translation as well as the values, so markup in a custom translation shows as text and characters such as `'` and `&` come back as HTML entities. Use `t()` for `textContent` and `setAttribute`, and keep `tHtml()` for `innerHTML`

### Fixed

- Embed: The SDK now ignores `SmileIdentity::` messages from any window other than its own iframe, including the host page, and sends its configuration only to the origin the script loads from (or the https form of that origin).
- Embed: Each `SmileIdentity()` call now responds only to its own iframe, so callbacks from an earlier call on the same page no longer fire for a later flow, and `onClose` fires once per close, where before it could fire twice.
- Embed: Treat any non-2xx response to the upload URL or submission request as a failure, even when the body has no `error` field, and ask for a new upload URL when the user taps Retry, so a rate-limited (429) upload no longer loses the capture
- Embed and web components: Show translation strings and other configuration values as plain text, and accept only http(s) URLs for partner links, or a data: image URL for the logo, and CSS colours for the theme colour. The embed accepts only absolute or protocol-relative partner links, because its pages are served from the SDK host

## [11.6.3] - 2026-10-30

### Fixed

- Embed: Build for ES2015 and drop `Object.fromEntries`, so the SDK starts on Chrome 71 to 79, Safari 12.1 to 13.0 and Samsung Internet 11 to 12

## [11.6.2] - 2026-07-23

### Fixed

- DocumentCapture: Improve document capture UI in landscape when device lock is enabled or disabled

## [11.6.1] - 2026-07-17

### Fixed

- DocumentCapture: Keep the auto-capture UI consistent in landscape when device rotation is locked

## [11.6.0] - 2026-06-29

### Added

- DocumentCapture: Add support for auto capture, including the new instructions and back-document review/submission flow, localized feedback, adaptive detection for low-contrast and challenging backgrounds, and capture stability/reliability hardening across desktop and mobile
- Embed: Improve Sentry release/version tagging for iframe flows
- Dependencies: Remove archived validate.js (GHSA-rv73-9c8w-jp4c)

## [11.5.0] - 2026-06-16

### Added

- Selfie: new Enhanced SmartSelfie capture workflow with an oval-progress active-liveness overlay, on-device face guidance (lighting, blur, proximity, directional nudges), in-flow consent and submission views, and an inactivity timeout integrated with the embed metadata pipeline

### Changed

- Selfie: auto-resume capture when the face returns to a valid zone before the smile checkpoint, so the flow no longer stalls in a "capturing" state without taking frames

## [11.4.5] - 2026-06-09

### Changed

- Selfie: add a bounded timeout for MediaPipe on-device initialization and clear stale cached loading state so retries/remounts can recover from init stalls

## [11.4.4] - 2026-05-27

### Changed

- Selfie: separate the cosmetic countdown from the load deadline so the capture flow no longer races against the visible timer

- Web-components: add repository metadata to the published package for npm provenance
- Dependencies: bump the npm_and_yarn group across 2 directories

## [11.4.3] - 2026-05-22

### Changed

- Selfie: surface camera errors in `SmartSelfieCapture` instead of silently failing
- Embed: prevent unhandled FingerprintJS load rejections from surfacing as runtime errors
- Embed: include network diagnostics when reporting WASM init failures

## [11.4.2] - 2026-05-20

### Changed

- Embed: handle device meta collection failures gracefully so init no longer aborts when device meta errors out
- Embed: retry the `web_client_guard` dynamic import on transient network failures
- Embed: add fetch retry and timeout to the init-API request to recover from intermittent iOS Safari failures
- Selfie: short-circuit to the legacy capture flow when the MediaPipe environment is unsupported
- Selfie: fall back to legacy capture when the browser does not support WebAssembly reftypes

## [11.4.1] - 2026-05-18

### Added

- Improve error reporting
- Add new document capture instructions with an opt-in option to use the new design

### Changed

- Fixed combobox filtering on Huawei devices by using the `input` event

## [11.4.0] - 2026-03-25

### Added

- Added a 10-second fallback for SmartSelfie capture button enablement
  - If no face is detected for 10 seconds after SmartSelfie starts or after face tracking is lost, the capture button becomes enabled so the user can proceed
  - The 10-second timer resets each time a face is successfully detected again
- Added Adreno 9xx GPU to the MediaPipe exclusion list to prevent compatibility issues on devices with that GPU

### Changed

- Removed multi-face detection restriction from SmartSelfie capture; capture now proceeds with any number of faces present

## [11.3.0] - 2026-02-26

### Added

- Added `id_info` config option to pre-fill ID information fields (country, ID type, field values) across all products
  - Supports biometric KYC, enhanced KYC, basic KYC, document verification, and enhanced document verification
  - When exactly 1 country and 1 ID type are provided, the selection screen is automatically skipped
  - When all required fields are provided and valid, the input screen is also skipped
  - Valid pre-filled fields are locked (read-only), while missing or invalid fields remain editable
  - Takes precedence over `id_selection` when both are provided
- Added `allow_modification` option within `id_info` to control validation behavior
  - `allow_modification: true` (default): shows the input form when fields fail validation, allowing the user to correct them
  - `allow_modification: false`: skips the input screen when all fields are provided but some are invalid (e.g. regex mismatch); missing fields still require user input

## [11.2.0] - 2026-02-13

### Added

- Added `allow-legacy-selfie-fallback` attribute to control fallback to legacy selfie capture when Mediapipe fails to load
- Added `allow_legacy_selfie_fallback` config option to embed for enabling legacy selfie fallback
- Added locale parameter to `/v1/services` and `/v1/valid_documents` API endpoints for localized label responses

### Changed

- Legacy selfie capture fallback is now opt-in (default: disabled)
- Increased Mediapipe loading timeout from 20 seconds to 90 seconds
- When Mediapipe fails and legacy fallback is disabled, shows "Internet connection error, check your connection and retry" message
- API calls now resolve short locale codes (e.g., 'en' → 'en-GB') before sending to backend

## [11.1.0] - 2026-01-20

### Changed

- Improve capture quality by setting image quality to 0.92
- Fixed error reporting issue

### Added

- Added language translation support for web components with locale customization

## [11.0.3] - 2025-11-24

### Changed

- Fixed submission issue on Huawei browser
- Fixed submission issue on Xaomi (MI) browser

## [11.0.2] - 2025-11-03

### Changed

- Fixed face detection glitches for Samsung S25 devices

## [11.0.1] - 2025-10-16

### Changed

- Fixed events not sent to parent window when presented in an iframe

## [11.0.0] - 2025-09-04

### Changed

- Payload signing on more endpoints

## [10.0.7] - 2025-08-29

### Changed

- Payload signing
- Collect more metadata for fraud analysis
- Fixed DocV form submission

## [10.0.6] - 2025-07-30

### Changed

- Support older browsers (ES6) in IIFE builds
- Improve face detection prompt timings

## [10.0.5] - 2025-07-23

### Changed

- Fixed agent mode when face detection is in use
- Responsive styling update
- Improve face detection support on older mobile devices
- Remove neutral expression checks
- Update selfie capture text prompts

## [10.0.4] - 2025-07-09

### Changed

- Styling update
- Show loading message for face detection
- Update big smile prompt to make it clearer

## [10.0.3] - 2025-07-09

### Changed

- Fix selfie capture image composition
- Mirror selfie capture image preview

## [10.0.2] - 2025-07-08

### Changed

- Increase mediapipe loading grace period.

## [10.0.1] - 2025-07-08

### Changed

- Fix external modules not being bundled in IIFE.
- Avoid zooming out captured selfies on low-res webcams.
- Fix selfie capture fallback when mediapipe fails to load.

## [10.0.0] - 2025-07-08

### Added

- Add face detection for selfie capture

## [2.0.2] - 2025-05-28

### Changed

- Improve selfie capture UI, with clearer instructions to smile

## [2.0.1] - 2025-05-20

### Added

- Add major‐version alias for frequent updates

### Changed

- Fix embed(hosted web) deployment path

## [2.0.0] - 2025-05-19

### Changed

- Improve web-components build process
- Use new designs for smart camera web cdn
- Deprecate version smart-camera-web v1
- Some bug fixes and improvements

## [1.5.1] - 2025-04-22

### Changed

- Bump selfie capture minimum resolution to 480 x 640
- Bump proof of liveness capture minimum resolution to 240 x 320

## [1.5.0] - 2025-03-24

### Changed

- Fix abort error when access biometric kyc page
- Collect additional metadata for biometric kyc, SmartSelfie auth, docv, and enhanced docv

## [1.4.7] - 2024-12-23

### Added

- Added support for both `hide-back-to-host` and `hide-back` to web components (selfie capture instructions and smart camera web)

## Changed

- Change embed to use the latest web components via file dependency
- Added support for both `hide-back-to-host` and `hide-back` to web components (selfie capture instructions and smart camera web)

## [1.4.6] - 2024-12-19

### Changed

- Fixed selfie import

## [1.4.5] - 2024-12-16

### Changed

- Handle errors gracefully
- Fixed document capture not hidden when `hide_attribution` is specified
- Cancel button on the selfie capture instructions screen will now be hidden when back button is hidden

## [1.4.4] - 2024-10-15

### Changed

- Fixed an issue where some grandparents of the hosted web client do not receive error callbacks
- Update dependencies

## [1.4.3] - 2024-09-30

### Changed

- Fixed an issue where grandparents of the hosted web client do not receive callbacks

## [1.4.2] - 2024-09-05

### Changed

- Fix: Agent mode displaying when config is not enabled

## [1.4.1] - 2024-09-03

### Changed

- Fix: Hide the document video when checking permission
- Update dev dependencies

## [1.4.0] - 2024-08-30

### Added

- Added new Agent mode

## [1.3.10] - 2024-08-29

### Added

- Added `hide_attribute` config to web embed

## [1.3.9] - 2024-08-28

### Added

- Added new designs to smart selfie authentication

### Changed

- Fix theme color not affecting biometric and smart selfie authentication

## [1.3.8] - 2024-08-15

### Changed

- Updated the button in id types selection screen to use the theme color provided

## [1.3.7] - 2024-08-14

### Changed

- Improved document capture UI - margin and capture review improvement
- When `theme_color` is provided, it will now be used to style header texts and buttons
- Fix an issue where we couldn't display both Identity card and green book

## [1.3.6] - 2024-08-01

### Changed

- Added green book document to document verification

## [1.3.5] - 2024-07-12

### Changed

- Updated Storybook from 7.6.15 to 8.1.11
- Updated readme with instructions on how to run the example app in development
- Fixed the example app environment/endpoints
- Fixed biometric verification requiring id images
- Fixed error capture

## [1.3.4] - 2024-07-01

### Added

- Added workflow_dispatch to deploy

### Changed

- Updated Sentry to only capture web embed errors
- Updated Sentry dependency to major version

## [1.3.3] - 2024-06-28

### Changed

- Version bump: from 1.3.0 to 1.3.3. (Commit: 2488832)

## [1.3.0] - 2024-06-27

### Added

- Added a new versioning strategy to enforce consistency across all packages.
- Added a new CI action to publish a git tag when the version changes.
- Updated GitHub Actions:
  - Modified `lint.yml` to include a step for running `versionConsistency.js` to check version consistency.
  - Created a new `tag.yml` workflow to automate git tagging when `package.json` versions are updated.
- Introduced a `CHANGELOG.md` file to track all notable changes in the project.
- Updated README with details on the versioning strategy and the new CI action for tagging.
- Added a new `update.sh` script to update all packages to the latest version.

### Changed

- Updated all `package.json` files in the monorepo to version `1.3.0` to maintain consistency.
- Updated dependencies in `package.json` files to the latest minor and patch versions.
