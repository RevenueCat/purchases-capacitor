# Capacitor 9 smoke check

The SDK supports Capacitor 8 and 9. The sample and Maestro apps use Capacitor 8, so this
app covers Capacitor 9: CI installs both wrapper packages from the checkout into it and
generates its native projects with `npx cap add`, so they match what a new Capacitor 9
app gets.

On iOS, CI builds the SPM project and runs `flow.yaml`: the app configures Purchases with a
fake key, asserts `getAppUserID()` through the native bridge and verifies the UI plugin is
registered. On Android, CI builds the debug app and the R8-shrunk release app. No backend
credentials are needed.

The packages are installed as packed copies (see `.npmrc`), because Capacitor 9 rewrites
each plugin's `Package.swift` on sync.

To run it locally, build both packages first (`yarn build` in the repository root and in
`purchases-capacitor-ui`), then:

```sh
npm install && npm run build && npx cap add ios && npx cap add android
```
