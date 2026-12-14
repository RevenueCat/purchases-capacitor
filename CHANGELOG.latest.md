## Checkpoints public beta

The Capacitor SDK now supports the public beta of Targeting by Checkpoint on iOS and Android. Use `RevenueCatUI.checkpoint` from `@revenuecat/purchases-capacitor-ui` to mark a moment in your app, such as `onboarding_completed`.

From the RevenueCat dashboard, set rules for what each audience sees at that moment. You can show a RevenueCat Flow or paywall, return an Offering for a custom paywall, or let the customer continue. You can change these rules without shipping an app update.

See the [Targeting by Checkpoint documentation](https://www.revenuecat.com/docs/tools/targeting/checkpoints) to get started.

## RevenueCat SDK
### ✨ New Features
* feat(checkpoints): add custom paywall presenter and error dialog factory ([`0c1481f`](https://github.com/RevenueCat/purchases-capacitor/commit/0c1481fadcad3a71298f297b1195e8fcd5c2db14)) via Cesar de la Vega (@vegaro) ([RevenueCat/purchases-capacitor_internal#106](https://github.com/RevenueCat/purchases-capacitor_internal/pull/106))
### 📦 Dependency Updates
* \[AUTOMATIC BUMP\] Updates purchases-hybrid-common to 21.9.0 ([`ccfd39d`](https://github.com/RevenueCat/purchases-capacitor/commit/ccfd39dca52688ebb58945e57af0f7bdbc720f34)) via RevenueCat Git Bot (@RCGitBot) ([RevenueCat/purchases#97](https://github.com/RevenueCat/purchases/pull/97))
  * [Android 11.10.0](https://github.com/RevenueCat/purchases-android/releases/tag/11.10.0)
  * [Android 11.9.0](https://github.com/RevenueCat/purchases-android/releases/tag/11.9.0)
  * [Android 11.8.0](https://github.com/RevenueCat/purchases-android/releases/tag/11.8.0)
  * [iOS 5.110.0](https://github.com/RevenueCat/purchases-ios/releases/tag/5.110.0)
  * [iOS 5.109.0](https://github.com/RevenueCat/purchases-ios/releases/tag/5.109.0)
  * [iOS 5.108.1](https://github.com/RevenueCat/purchases-ios/releases/tag/5.108.1)
  * [iOS 5.108.0](https://github.com/RevenueCat/purchases-ios/releases/tag/5.108.0)
* \[RENOVATE\] Update dependency fastlane-plugin-revenuecat_internal to v0.7.0 ([`539115f`](https://github.com/RevenueCat/purchases-capacitor/commit/539115f6a766cdf6bfd7f4f9cef74161ba10938c)) via RevenueCat Git Bot (@RCGitBot) ([RevenueCat/purchases-capacitor_internal#111](https://github.com/RevenueCat/purchases-capacitor_internal/pull/111))
* \[RENOVATE\] Update dependency revenuecat to v6.6.0 ([`7d110bf`](https://github.com/RevenueCat/purchases-capacitor/commit/7d110bf72143ab94c7cb02e6b5b0965ae424b95b)) via RevenueCat Git Bot (@RCGitBot) ([RevenueCat/purchases-capacitor_internal#88](https://github.com/RevenueCat/purchases-capacitor_internal/pull/88))
* \[AUTOMATIC BUMP\] Updates purchases-hybrid-common to 21.7.1 ([`ea00563`](https://github.com/RevenueCat/purchases-capacitor/commit/ea0056349215579f6d8d880092a2c38697de83d2)) via RevenueCat Git Bot (@RCGitBot) ([RevenueCat/purchases-capacitor_internal#108](https://github.com/RevenueCat/purchases-capacitor_internal/pull/108))

### 🔄 Other Changes
* ci(capacitor): develop, export and release capacitor from the monorepo ([`ef52148`](https://github.com/RevenueCat/purchases-capacitor/commit/ef52148782178f72377119cc412184588bbd502b)) via Álvaro Brey (@AlvaroBrey) ([RevenueCat/purchases#89](https://github.com/RevenueCat/purchases/pull/89))
* docs(checkpoints): mark public APIs as experimental ([`1d5bc13`](https://github.com/RevenueCat/purchases-capacitor/commit/1d5bc13e25909295fe4ccef99db30b8c0759f401)) via Cesar de la Vega (@vegaro) ([RevenueCat/purchases-capacitor_internal#105](https://github.com/RevenueCat/purchases-capacitor_internal/pull/105))
* ci: link public commits and internal PRs in release notes ([`357fb1d`](https://github.com/RevenueCat/purchases-capacitor/commit/357fb1deffcdbfcefaf78ff7149b0da97833ebe6)) via Antonio Pallares (@ajpallares) ([RevenueCat/purchases-capacitor_internal#107](https://github.com/RevenueCat/purchases-capacitor_internal/pull/107))
* Run the Android Maestro suite on the minified release build ([`0ba56a9`](https://github.com/RevenueCat/purchases-capacitor/commit/0ba56a9c8eaf199c2cf9f92628e28930b494f04f)) via Antonio Pallares (@ajpallares) ([RevenueCat/purchases-capacitor_internal#101](https://github.com/RevenueCat/purchases-capacitor_internal/pull/101))
* Run the test apps on Capacitor 9 and smoke-test Capacitor 8 ([`b5403c8`](https://github.com/RevenueCat/purchases-capacitor/commit/b5403c8852a403617d32e5cd04a5aaf7a24fda19)) via Antonio Pallares (@ajpallares) ([RevenueCat/purchases-capacitor_internal#100](https://github.com/RevenueCat/purchases-capacitor_internal/pull/100))
