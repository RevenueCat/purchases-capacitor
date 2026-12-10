# Maestro E2E Test App

A minimal Capacitor app used by Maestro end-to-end tests to verify RevenueCat SDK integration.

## Prerequisites

- Node.js 24+ & npm (required by Capacitor 9)
- Xcode 27+ (iOS) / Android Studio (Android)
- [Maestro](https://maestro.mobile.dev/) CLI

## Setup

Build both packages first, by running `yarn build` in the repository root and in
`purchases-capacitor-ui`. Then, from this folder:

```bash
rm -rf node_modules/@revenuecat
npm install
npm run build
npx cap sync
```

## Running Locally

```bash
# iOS
npx cap open ios
# Then build and run from Xcode

# Android
npx cap open android
# Then build and run from Android Studio
```

## API Key

The app initialises RevenueCat with the placeholder `MAESTRO_TESTS_REVENUECAT_API_KEY`.
In CI, the Fastlane lane replaces this placeholder with the real key from the
`RC_E2E_TEST_API_KEY_PRODUCTION_TEST_STORE` environment variable (provided by the
CircleCI `e2e-tests` context) before building.

To run locally, either:
- Replace the placeholder in `src/app.ts` with a valid API key (do **not** commit it), or
- Export the env var and run the same `sed` command the Fastlane lane uses.

## Test Flow Launch Argument

To keep Maestro flows short and decoupled from the UI, the app reads an
`e2e_test_flow` launch argument on startup and jumps straight to the matching
screen. If the argument is absent or unknown, the app falls back to the
"Test Cases" list.

Maestro passes it via [`launchApp.arguments`](https://maestro.mobile.dev/api-reference/commands/launchapp):

```yaml
- launchApp:
    arguments:
        e2e_test_flow: purchase_through_paywall
```

Each platform has a thin `LaunchArgs` Capacitor plugin that exposes the value
to the web layer:

- **iOS** (`ios/App/App/LaunchArgsPlugin.swift`): reads the value from
  `UserDefaults.standard` using the `e2e_test_flow` key. Maestro's `arguments`
  map is forwarded to the process as `NSUserDefaults` entries.
- **Android** (`android/app/src/main/java/com/revenuecat/automatedsdktests/LaunchArgsPlugin.java`):
  reads the value from the launch `Intent`'s string extras using the
  `e2e_test_flow` key. Maestro's `arguments` map is forwarded as Intent extras.

### Adding a new test flow

1. Create `src/screens/<your_test_case>.ts` exporting a `show*` function
   (see [`src/screens/purchase_through_paywall.ts`](src/screens/purchase_through_paywall.ts)
   as a template).
2. Register it in [`src/test_cases.ts`](src/test_cases.ts), keyed by the flow
   value you plan to pass from Maestro, with the title shown in the Test Cases
   list and the screen function to invoke.
3. In the Maestro YAML, set `launchApp.arguments.e2e_test_flow` to the same
   key.

## RevenueCat Project

The test uses a RevenueCat project configured with:
- A **V2 Paywall** (the test asserts "Paywall V2" is visible)
- A `pro` entitlement (the test checks entitlement status after purchase)
- The **Test Store** environment for purchase confirmation

The checkpoint tests use the same fixtures as purchases-flutter:

- `donottouch_sdk_everyone`: presents a paywall to every user, with
  `pro_monthly_subscription` preselected. A successful purchase must pass the
  checkpoint and grant `pro`.
- `maestro_unknown_checkpoint`: must not exist in the dashboard. It should pass
  without presenting a flow or granting entitlements.

Both tests start with cleared app state and a new anonymous customer. They check
that the callback runs once and that its obtained products, entitlements and
customer info cross the native bridge correctly.

After building and installing the app on a simulator or emulator, run from the
repository root:

```bash
maestro test e2e-tests/maestro/e2e_tests/checkpoint_purchase.yaml
maestro test e2e-tests/maestro/e2e_tests/checkpoint_unknown_identifier.yaml
```

The existing CI Maestro suite discovers both flows through `e2e_tests/*`.

## Dependencies

`@revenuecat/purchases-capacitor` and `@revenuecat/purchases-capacitor-ui` are
referenced as local `file:` dependencies so the E2E tests exercise the code on the
current branch, not a published npm version.

`.npmrc` installs them as packed copies, because Capacitor 9's sync would otherwise
rewrite the repository's own `Package.swift` files through a symlink. npm doesn't
refresh those copies when the sources change, so after changing either package,
rebuild it and repeat the setup steps. Make native changes in the repository's
`android/` and `ios/` folders, not in the copies the app's native projects point at.
