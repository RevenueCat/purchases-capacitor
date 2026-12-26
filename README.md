# @revenuecat/purchases-capacitor

The RevenueCat SDK for Capacitor. It wraps StoreKit and Google Play Billing and handles purchases, entitlements, and subscription status.

[![npm version](https://img.shields.io/npm/v/@revenuecat/purchases-capacitor.svg)](https://www.npmjs.com/package/@revenuecat/purchases-capacitor) [![License: MIT](https://img.shields.io/npm/l/@revenuecat/purchases-capacitor.svg)](https://github.com/RevenueCat/purchases-capacitor/blob/main/LICENSE)

[Docs](https://www.revenuecat.com/docs?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor) · [Install guide](https://www.revenuecat.com/docs/getting-started/installation/capacitor?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor) · [SDK reference](https://github.com/RevenueCat/purchases-capacitor#api-reference) · [Sample app](https://github.com/RevenueCat/purchases-capacitor/tree/main/example/purchase-tester) · [Changelog](https://github.com/RevenueCat/purchases-capacitor/releases) · [Migration guide](https://github.com/RevenueCat/purchases-capacitor/blob/main/migrations/v15-MIGRATION.md)

## Requirements

| Requirement | Minimum |
|---|---|
| Capacitor | 8.0.0 |
| iOS | 15.0 |
| Android | 7.0 (API level 24) |
| Android compile SDK | API 35 |
| Kotlin | 2.1.0 |

The SDK supports Capacitor 8 and 9. Projects on either version already meet the Android compile SDK and Kotlin minimums. The UI package has the same minimums as the core package.

Web isn't supported. In a browser, `Purchases` methods reject with the string `Web not supported in this plugin.` unless you turn on mocked results with `Purchases.setMockWebResults`.

## Installation

The SDK requires Swift Package Manager (SPM) on iOS. In Capacitor 8 and 9, `npx cap add ios` creates an SPM project by default. If your iOS project uses CocoaPods, [migrate it to SPM](https://www.revenuecat.com/docs/sdk-guides/capacitor-cocoapods-to-spm-migration?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor) before you add or upgrade the SDK.

Install the SDK from npm and sync your native projects:

```shell
npm install @revenuecat/purchases-capacitor
npx cap sync
```

To show Paywalls or Customer Center, also add `@revenuecat/purchases-capacitor-ui` to `package.json` at the same version as `@revenuecat/purchases-capacitor`. After you add it, run `npm install` and `npx cap sync` again.

Then set up each platform:

- iOS: add the In-App Purchase capability to your app target in Xcode. App Store purchases need it; Test Store purchases don't.
- Android: set your Activity's `launchMode` to `standard` or `singleTop` in `AndroidManifest.xml`. Other modes can cancel a purchase when Google Play sends the user to their banking app to verify it. Capacitor's Android template sets `singleTask`, so change it.

| Package | What it's for | When you need it |
|---|---|---|
| `@revenuecat/purchases-capacitor` | Purchases, entitlements, subscription status | Always |
| `@revenuecat/purchases-capacitor-ui` | Paywalls and Customer Center | You show RevenueCat Paywalls or Customer Center |

## Quick start

Before you start, create a RevenueCat project, connect your store or start with the Test Store, and add an entitlement. See the [Quickstart](https://www.revenuecat.com/docs/getting-started/quickstart?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor).

Configure the SDK with the public API key for each platform. While you test, pass your Test Store API key instead, and only in debug builds. Call `onDeviceReady` once when your app starts; the install guide's [Angular, React, and Vue.js examples](https://www.revenuecat.com/docs/getting-started/installation/capacitor?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor#import-purchases) show where that code goes.

```ts
import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';

const onDeviceReady = async () => {
    const platform = Capacitor.getPlatform();
    if (platform !== 'ios' && platform !== 'android') {
        return;
    }

    const apiKey = platform === 'ios' ? '<public_apple_api_key>' : '<public_google_api_key>';
    await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
    await Purchases.configure({ apiKey });
};
```

Check whether the user has an active entitlement before you show a paywall:

```ts
const platform = Capacitor.getPlatform();

if (platform === 'ios' || platform === 'android') {
  try {
    const { customerInfo } = await Purchases.getCustomerInfo();
    if (typeof customerInfo.entitlements.active['my_entitlement_identifier'] !== 'undefined') {
      // Unlock that great "pro" content
    }
  } catch (error) {
    // Error fetching customer info
  }
}
```

## What's included

- [Paywalls](https://www.revenuecat.com/docs/tools/paywalls?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): build single-screen or multi-step paywalls in the dashboard, change them without an app update, and show them with the UI package.
- [Customer Center](https://www.revenuecat.com/docs/tools/customer-center?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): a self-service screen in the UI package where users cancel subscriptions, restore purchases, and contact support. Refunds and plan changes are iOS only.
- [Placements](https://www.revenuecat.com/docs/tools/targeting/placements?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): serve a different Offering at each paywall location in your app.
- [Test Store](https://www.revenuecat.com/docs/test-and-launch/sandbox/test-store?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): test purchases before you set up App Store Connect or the Google Play Console.
- [In-app currency](https://www.revenuecat.com/docs/offerings/in-app-currency?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): read the current Customer's in-app currency balances.
- [Redemption Links](https://www.revenuecat.com/docs/web/redemption-links?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): unlock a web purchase in your app from a deep link.
- [iOS subscription offers](https://www.revenuecat.com/docs/subscription-guidance/subscription-offers/ios-subscription-offers?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): promotional offers, the offer code redemption sheet, and win-back offers.
- [Your own purchase code](https://www.revenuecat.com/docs/migrating-to-revenuecat/sdk-or-not/finishing-transactions?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): set `purchasesAreCompletedBy` when your app completes purchases with its own code. On Android, that code must support Google Play Billing Library 9 (see [Other Play Billing libraries in your app](https://github.com/RevenueCat/purchases-capacitor/blob/main/migrations/v14-MIGRATION.md#other-play-billing-libraries-in-your-app)).
- [Trusted Entitlements](https://www.revenuecat.com/docs/customers/trusted-entitlements?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): informational by default. The SDK checks a signature on entitlement data and reports the result in `customerInfo.entitlements.verification` without blocking access. Your app decides how to handle unverified entitlements.
- [Custom paywall impressions](https://www.revenuecat.com/docs/getting-started/tracking-custom-paywall-impressions?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): call `trackCustomPaywallImpression` when your own paywall appears, so RevenueCat counts its impressions. RevenueCat Paywalls track them automatically.

## Documentation

- [Install guide](https://www.revenuecat.com/docs/getting-started/installation/capacitor?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): Android and iOS project setup, and how to import the SDK in Angular, React, and Vue.js.
- [Configure the SDK](https://www.revenuecat.com/docs/getting-started/configuring-sdk?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): initialization, debug logs, switching between Test Store and real stores, and proxy settings.
- [Displaying paywalls](https://www.revenuecat.com/docs/tools/paywalls/displaying-paywalls?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor#capacitor): present a paywall with `RevenueCatUI.presentPaywall`, or only when the user has no active entitlement with `presentPaywallIfNeeded`.
- [Testing purchases](https://www.revenuecat.com/docs/test-and-launch/sandbox?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): Test Store and sandbox testing.
- [Migration guide](https://github.com/RevenueCat/purchases-capacitor/blob/main/migrations/v15-MIGRATION.md): changes in the current major version.
- [SDK reference](https://github.com/RevenueCat/purchases-capacitor#api-reference): every method and type in `@revenuecat/purchases-capacitor`, generated from its TypeScript definitions. The UI package isn't included.

## Using an AI coding agent

Your agent's training data is likely older than the current version of this SDK. Point it at current sources:

- [llms.txt](https://www.revenuecat.com/docs/llms.txt?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): an index of the docs. Add `.md` to any docs URL for a Markdown version.
- [RevenueCat MCP server](https://www.revenuecat.com/docs/tools/mcp?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor): lets your agent read and change your RevenueCat project configuration.
- [AI Toolkit](https://github.com/RevenueCat/ai-toolkit): installs RevenueCat skills and the MCP server in one step.
- [Releases](https://github.com/RevenueCat/purchases-capacitor/releases): check the latest version before adding the dependency.

## Sample apps

- [purchase-tester](https://github.com/RevenueCat/purchases-capacitor/tree/main/example/purchase-tester): an Ionic React app with a button for most of the SDK's methods, including offerings, purchases, restores, win-back offers, and Customer attributes. It also presents Paywalls and Customer Center from the UI package.

## Getting help

- Bugs: open an issue in [this repo](https://github.com/RevenueCat/purchases-capacitor/issues).
- Account or configuration questions: [RevenueCat Support](https://www.revenuecat.com/docs/revenuecat-support/support-first-steps?utm_source=github&utm_medium=sdk_readme&utm_content=purchases-capacitor).
- Discussion: [RevenueCat Community](https://community.revenuecat.com/).

## Contributing

This repository is published from the `main` branch and release tags of RevenueCat's internal development repository. Issues are tracked here. Pull requests are welcome: a maintainer reviews them here and brings accepted changes into the internal repository, so they can't be merged directly.

See the [contributing guide](https://github.com/RevenueCat/purchases-capacitor/blob/main/CONTRIBUTING.md).

## Acknowledgment

This SDK started as [CapGo's Capacitor plugin](https://www.npmjs.com/package/@capgo/capacitor-purchases). CapGo transferred it to RevenueCat, which now maintains and supports it.

## License

MIT. See [LICENSE](https://github.com/RevenueCat/purchases-capacitor/blob/main/LICENSE).

## API reference

<docgen-index>

* [`configure(...)`](#configure)
* [`getVirtualCurrencies()`](#getvirtualcurrencies)
* [`invalidateVirtualCurrenciesCache()`](#invalidatevirtualcurrenciescache)
* [`getCachedVirtualCurrencies()`](#getcachedvirtualcurrencies)
* [`parseAsWebPurchaseRedemption(...)`](#parseaswebpurchaseredemption)
* [`redeemWebPurchase(...)`](#redeemwebpurchase)
* [`setMockWebResults(...)`](#setmockwebresults)
* [`setSimulatesAskToBuyInSandbox(...)`](#setsimulatesasktobuyinsandbox)
* [`addCustomerInfoUpdateListener(...)`](#addcustomerinfoupdatelistener)
* [`removeCustomerInfoUpdateListener(...)`](#removecustomerinfoupdatelistener)
* [`addShouldPurchasePromoProductListener(...)`](#addshouldpurchasepromoproductlistener)
* [`removeShouldPurchasePromoProductListener(...)`](#removeshouldpurchasepromoproductlistener)
* [`makeDeferredPurchase(...)`](#makedeferredpurchase)
* [`getOfferings()`](#getofferings)
* [`getCurrentOfferingForPlacement(...)`](#getcurrentofferingforplacement)
* [`syncAttributesAndOfferingsIfNeeded()`](#syncattributesandofferingsifneeded)
* [`getProducts(...)`](#getproducts)
* [`purchaseStoreProduct(...)`](#purchasestoreproduct)
* [`purchaseDiscountedProduct(...)`](#purchasediscountedproduct)
* [`purchasePackage(...)`](#purchasepackage)
* [`purchaseSubscriptionOption(...)`](#purchasesubscriptionoption)
* [`purchaseDiscountedPackage(...)`](#purchasediscountedpackage)
* [`restorePurchases()`](#restorepurchases)
* [`recordPurchase(...)`](#recordpurchase)
* [`getAppUserID()`](#getappuserid)
* [`getStorefront()`](#getstorefront)
* [`logIn(...)`](#login)
* [`logOut()`](#logout)
* [`setLogLevel(...)`](#setloglevel)
* [`setLogHandler(...)`](#setloghandler)
* [`getCustomerInfo()`](#getcustomerinfo)
* [`syncPurchases()`](#syncpurchases)
* [`syncObserverModeAmazonPurchase(...)`](#syncobservermodeamazonpurchase)
* [`syncAmazonPurchase(...)`](#syncamazonpurchase)
* [`enableAdServicesAttributionTokenCollection()`](#enableadservicesattributiontokencollection)
* [`isAnonymous()`](#isanonymous)
* [`checkTrialOrIntroductoryPriceEligibility(...)`](#checktrialorintroductorypriceeligibility)
* [`getPromotionalOffer(...)`](#getpromotionaloffer)
* [`getEligibleWinBackOffersForProduct(...)`](#geteligiblewinbackoffersforproduct)
* [`getEligibleWinBackOffersForPackage(...)`](#geteligiblewinbackoffersforpackage)
* [`purchaseProductWithWinBackOffer(...)`](#purchaseproductwithwinbackoffer)
* [`purchasePackageWithWinBackOffer(...)`](#purchasepackagewithwinbackoffer)
* [`invalidateCustomerInfoCache()`](#invalidatecustomerinfocache)
* [`presentCodeRedemptionSheet()`](#presentcoderedemptionsheet)
* [`setAttributes(...)`](#setattributes)
* [`setEmail(...)`](#setemail)
* [`setPhoneNumber(...)`](#setphonenumber)
* [`setDisplayName(...)`](#setdisplayname)
* [`setPushToken(...)`](#setpushtoken)
* [`setProxyURL(...)`](#setproxyurl)
* [`collectDeviceIdentifiers()`](#collectdeviceidentifiers)
* [`setAdjustID(...)`](#setadjustid)
* [`setAppsflyerID(...)`](#setappsflyerid)
* [`setFBAnonymousID(...)`](#setfbanonymousid)
* [`setMparticleID(...)`](#setmparticleid)
* [`setCleverTapID(...)`](#setclevertapid)
* [`setMixpanelDistinctID(...)`](#setmixpaneldistinctid)
* [`setFirebaseAppInstanceID(...)`](#setfirebaseappinstanceid)
* [`setOnesignalID(...)`](#setonesignalid)
* [`setOnesignalUserID(...)`](#setonesignaluserid)
* [`setSingularDeviceID(...)`](#setsingulardeviceid)
* [`setAirshipChannelID(...)`](#setairshipchannelid)
* [`setMediaSource(...)`](#setmediasource)
* [`setCampaign(...)`](#setcampaign)
* [`setAdGroup(...)`](#setadgroup)
* [`setAd(...)`](#setad)
* [`setKeyword(...)`](#setkeyword)
* [`setCreative(...)`](#setcreative)
* [`canMakePayments(...)`](#canmakepayments)
* [`beginRefundRequestForActiveEntitlement()`](#beginrefundrequestforactiveentitlement)
* [`beginRefundRequestForEntitlement(...)`](#beginrefundrequestforentitlement)
* [`beginRefundRequestForProduct(...)`](#beginrefundrequestforproduct)
* [`showInAppMessages(...)`](#showinappmessages)
* [`isConfigured()`](#isconfigured)
* [`overridePreferredUILocale(...)`](#overridepreferreduilocale)
* [`trackCustomPaywallImpression(...)`](#trackcustompaywallimpression)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)
* [Enums](#enums)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### configure(...)

```typescript
configure(configuration: PurchasesConfiguration) => Promise<void>
```

Sets up Purchases with your API key and an app user id.

| Param               | Type                                                                      | Description                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`configuration`** | <code><a href="#purchasesconfiguration">PurchasesConfiguration</a></code> | RevenueCat configuration object including the API key and other optional parameters. See {@link <a href="#purchasesconfiguration">PurchasesConfiguration</a>} |

--------------------


### getVirtualCurrencies()

```typescript
getVirtualCurrencies() => Promise<{ virtualCurrencies: PurchasesVirtualCurrencies; }>
```

Fetches the virtual currencies for the current subscriber.

**Returns:** <code>Promise&lt;{ virtualCurrencies: <a href="#purchasesvirtualcurrencies">PurchasesVirtualCurrencies</a>; }&gt;</code>

--------------------


### invalidateVirtualCurrenciesCache()

```typescript
invalidateVirtualCurrenciesCache() => Promise<void>
```

Invalidates the cache for virtual currencies.

This is useful for cases where a virtual currency's balance might have been updated
outside of the app, like if you decreased a user's balance from the user spending a virtual currency,
or if you increased the balance from your backend using the server APIs.

--------------------


### getCachedVirtualCurrencies()

```typescript
getCachedVirtualCurrencies() => Promise<{ cachedVirtualCurrencies: PurchasesVirtualCurrencies | null; }>
```

The currently cached {@link <a href="#purchasesvirtualcurrencies">PurchasesVirtualCurrencies</a>} if one is available.
This value will remain null until virtual currencies have been fetched at
least once with {@link getVirtualCurrencies} or an equivalent function.

**Returns:** <code>Promise&lt;{ cachedVirtualCurrencies: <a href="#purchasesvirtualcurrencies">PurchasesVirtualCurrencies</a> | null; }&gt;</code>

--------------------


### parseAsWebPurchaseRedemption(...)

```typescript
parseAsWebPurchaseRedemption(options: { urlString: string; }) => Promise<{ webPurchaseRedemption: WebPurchaseRedemption | null; }>
```

Parses the given URL string into a [WebPurchaseRedemption] object that can be used to redeem web purchases.

| Param         | Type                                | Description                             |
| ------------- | ----------------------------------- | --------------------------------------- |
| **`options`** | <code>{ urlString: string; }</code> | Set the urlString used to open the App. |

**Returns:** <code>Promise&lt;{ webPurchaseRedemption: <a href="#webpurchaseredemption">WebPurchaseRedemption</a> | null; }&gt;</code>

--------------------


### redeemWebPurchase(...)

```typescript
redeemWebPurchase(options: { webPurchaseRedemption: WebPurchaseRedemption; }) => Promise<WebPurchaseRedemptionResult>
```

Redeems the web purchase associated with the Redemption Link obtained with [parseAsWebPurchaseRedemption].

| Param         | Type                                                                                                | Description                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ webPurchaseRedemption: <a href="#webpurchaseredemption">WebPurchaseRedemption</a>; }</code> | The <a href="#webpurchaseredemption">WebPurchaseRedemption</a> object obtained from {@link parseAsWebPurchaseRedemption}. |

**Returns:** <code>Promise&lt;<a href="#webpurchaseredemptionresult">WebPurchaseRedemptionResult</a>&gt;</code>

--------------------


### setMockWebResults(...)

```typescript
setMockWebResults(options: { shouldMockWebResults: boolean; }) => Promise<void>
```

Sets whether the SDK should return mocked results in the web version.
This won't affect the iOS and Android versions of the implementation.
Default is false

| Param         | Type                                            | Description                                                                             |
| ------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| **`options`** | <code>{ shouldMockWebResults: boolean; }</code> | Set shouldMockWebResults to true if you want the plugin methods to return mocked values |

--------------------


### setSimulatesAskToBuyInSandbox(...)

```typescript
setSimulatesAskToBuyInSandbox(options: { simulatesAskToBuyInSandbox: boolean; }) => Promise<void>
```

iOS only.

| Param         | Type                                                  | Description                                                                                                                           |
| ------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ simulatesAskToBuyInSandbox: boolean; }</code> | Set this property to true *only* when testing the ask-to-buy / SCA purchases flow. More information: http://errors.rev.cat/ask-to-buy |

--------------------


### addCustomerInfoUpdateListener(...)

```typescript
addCustomerInfoUpdateListener(customerInfoUpdateListener: CustomerInfoUpdateListener) => Promise<PurchasesCallbackId>
```

Sets a function to be called on updated customer info

| Param                            | Type                                                                              | Description                                              |
| -------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **`customerInfoUpdateListener`** | <code><a href="#customerinfoupdatelistener">CustomerInfoUpdateListener</a></code> | <a href="#customerinfo">CustomerInfo</a> update listener |

**Returns:** <code>Promise&lt;string&gt;</code>

--------------------


### removeCustomerInfoUpdateListener(...)

```typescript
removeCustomerInfoUpdateListener(options: { listenerToRemove: PurchasesCallbackId; }) => Promise<{ wasRemoved: boolean; }>
```

Removes a given <a href="#customerinfoupdatelistener">CustomerInfoUpdateListener</a>

| Param         | Type                                       | Description                                                                                         |
| ------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ listenerToRemove: string; }</code> | Include listenerToRemove, which is a CustomerInfoUpdateListener reference of the listener to remove |

**Returns:** <code>Promise&lt;{ wasRemoved: boolean; }&gt;</code>

--------------------


### addShouldPurchasePromoProductListener(...)

```typescript
addShouldPurchasePromoProductListener(listener: ShouldPurchasePromoProductListener) => Promise<PurchasesCallbackId>
```

iOS only. Receives purchases initiated on the App <a href="#store">Store</a>, including pending purchases received before registration.
Save the deferredPurchase function until onboarding, login or parental approval is complete, then call it.
The purchase does not start unless it is called. Each pending purchase can be started only once across all
listeners, even after cancellation or failure. Pending purchases are kept in memory for this plugin instance.

| Param          | Type                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **`listener`** | <code><a href="#shouldpurchasepromoproductlistener">ShouldPurchasePromoProductListener</a></code> |

**Returns:** <code>Promise&lt;string&gt;</code>

--------------------


### removeShouldPurchasePromoProductListener(...)

```typescript
removeShouldPurchasePromoProductListener(options: { listenerToRemove: PurchasesCallbackId; }) => Promise<{ wasRemoved: boolean; }>
```

Removes a listener. Previously delivered deferredPurchase functions remain valid.

| Param         | Type                                       |
| ------------- | ------------------------------------------ |
| **`options`** | <code>{ listenerToRemove: string; }</code> |

**Returns:** <code>Promise&lt;{ wasRemoved: boolean; }&gt;</code>

--------------------


### makeDeferredPurchase(...)

```typescript
makeDeferredPurchase(options: { callbackID: string; }) => Promise<MakePurchaseResult>
```

iOS only. Starts a pending promoted purchase. Prefer the listener's deferredPurchase function.

| Param         | Type                                 |
| ------------- | ------------------------------------ |
| **`options`** | <code>{ callbackID: string; }</code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### getOfferings()

```typescript
getOfferings() => Promise<PurchasesOfferings>
```

Gets the map of entitlements -&gt; offerings -&gt; products

**Returns:** <code>Promise&lt;<a href="#purchasesofferings">PurchasesOfferings</a>&gt;</code>

--------------------


### getCurrentOfferingForPlacement(...)

```typescript
getCurrentOfferingForPlacement(options: { placementIdentifier: string; }) => Promise<PurchasesOffering | null>
```

Retrieves a current offering for a placement identifier, use this to access offerings defined by targeting
placements configured in the RevenueCat dashboard.

| Param         | Type                                          |
| ------------- | --------------------------------------------- |
| **`options`** | <code>{ placementIdentifier: string; }</code> |

**Returns:** <code>Promise&lt;<a href="#purchasesoffering">PurchasesOffering</a> | null&gt;</code>

--------------------


### syncAttributesAndOfferingsIfNeeded()

```typescript
syncAttributesAndOfferingsIfNeeded() => Promise<PurchasesOfferings>
```

Syncs subscriber attributes and then fetches the configured offerings for this user. This method is intended to
be called when using Targeting Rules with Custom Attributes. Any subscriber attributes should be set before
calling this method to ensure the returned offerings are applied with the latest subscriber attributes.

**Returns:** <code>Promise&lt;<a href="#purchasesofferings">PurchasesOfferings</a>&gt;</code>

--------------------


### getProducts(...)

```typescript
getProducts(options: GetProductOptions) => Promise<{ products: PurchasesStoreProduct[]; }>
```

Fetch the product info

| Param         | Type                                                            |
| ------------- | --------------------------------------------------------------- |
| **`options`** | <code><a href="#getproductoptions">GetProductOptions</a></code> |

**Returns:** <code>Promise&lt;{ products: PurchasesStoreProduct[]; }&gt;</code>

--------------------


### purchaseStoreProduct(...)

```typescript
purchaseStoreProduct(options: PurchaseStoreProductOptions) => Promise<MakePurchaseResult>
```

Make a purchase

| Param         | Type                                                                                |
| ------------- | ----------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasestoreproductoptions">PurchaseStoreProductOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### purchaseDiscountedProduct(...)

```typescript
purchaseDiscountedProduct(options: PurchaseDiscountedProductOptions) => Promise<MakePurchaseResult>
```

iOS only. Purchase a product applying a given discount.

| Param         | Type                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasediscountedproductoptions">PurchaseDiscountedProductOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### purchasePackage(...)

```typescript
purchasePackage(options: PurchasePackageOptions) => Promise<MakePurchaseResult>
```

Make a purchase

| Param         | Type                                                                      |
| ------------- | ------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasepackageoptions">PurchasePackageOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### purchaseSubscriptionOption(...)

```typescript
purchaseSubscriptionOption(options: PurchaseSubscriptionOptionOptions) => Promise<MakePurchaseResult>
```

Google only. Make a purchase of a subscriptionOption

| Param         | Type                                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasesubscriptionoptionoptions">PurchaseSubscriptionOptionOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### purchaseDiscountedPackage(...)

```typescript
purchaseDiscountedPackage(options: PurchaseDiscountedPackageOptions) => Promise<MakePurchaseResult>
```

iOS only. Purchase a package applying a given discount.

| Param         | Type                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasediscountedpackageoptions">PurchaseDiscountedPackageOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### restorePurchases()

```typescript
restorePurchases() => Promise<{ customerInfo: CustomerInfo; }>
```

Restores a user's previous purchases and links their appUserIDs to any user's also using those purchases.

**Returns:** <code>Promise&lt;{ customerInfo: <a href="#customerinfo">CustomerInfo</a>; }&gt;</code>

--------------------


### recordPurchase(...)

```typescript
recordPurchase(options: { productID: string; }) => Promise<{ transaction: PurchasesStoreTransaction; }>
```

Use this method only if you already have your own IAP implementation using StoreKit 2 and want to use
RevenueCat's backend. If you are using StoreKit 1 for your implementation, you do not need this method.

You only need to use this method with *new* purchases. Subscription updates are observed automatically.

| Param         | Type                                | Description                                                                         |
| ------------- | ----------------------------------- | ----------------------------------------------------------------------------------- |
| **`options`** | <code>{ productID: string; }</code> | The productID that was purchased that needs to be synced with RevenueCat's backend. |

**Returns:** <code>Promise&lt;{ transaction: <a href="#purchasesstoretransaction">PurchasesStoreTransaction</a>; }&gt;</code>

--------------------


### getAppUserID()

```typescript
getAppUserID() => Promise<{ appUserID: string; }>
```

Get the appUserID

**Returns:** <code>Promise&lt;{ appUserID: string; }&gt;</code>

--------------------


### getStorefront()

```typescript
getStorefront() => Promise<Storefront>
```

Gets the storefront for the current store account.

**Returns:** <code>Promise&lt;<a href="#storefront">Storefront</a>&gt;</code>

--------------------


### logIn(...)

```typescript
logIn(options: { appUserID: string; }) => Promise<LogInResult>
```

This function will log in the current user with an appUserID. Typically, this would be used after a log in
to identify a user without calling configure.

| Param         | Type                                | Description                                             |
| ------------- | ----------------------------------- | ------------------------------------------------------- |
| **`options`** | <code>{ appUserID: string; }</code> | The appUserID that should be linked to the current user |

**Returns:** <code>Promise&lt;<a href="#loginresult">LogInResult</a>&gt;</code>

--------------------


### logOut()

```typescript
logOut() => Promise<{ customerInfo: CustomerInfo; }>
```

Logs out the Purchases client clearing the saved appUserID. This will generate a random user id and save it in the cache.

**Returns:** <code>Promise&lt;{ customerInfo: <a href="#customerinfo">CustomerInfo</a>; }&gt;</code>

--------------------


### setLogLevel(...)

```typescript
setLogLevel(options: { level: LOG_LEVEL; }) => Promise<void>
```

Used to set the log level. Useful for debugging issues with the lovely team @RevenueCat.
The default is {<a href="#log_level">LOG_LEVEL.INFO</a>} in release builds and {<a href="#log_level">LOG_LEVEL.DEBUG</a>} in debug builds.

| Param         | Type                                                        | Description                       |
| ------------- | ----------------------------------------------------------- | --------------------------------- |
| **`options`** | <code>{ level: <a href="#log_level">LOG_LEVEL</a>; }</code> | Log level to use to display logs. |

--------------------


### setLogHandler(...)

```typescript
setLogHandler(logHandler: LogHandler) => Promise<void>
```

Set a custom log handler for redirecting logs to your own logging system.
By default, this sends info, warning, and error messages.
If you wish to receive Debug level messages, see [setLogLevel].

| Param            | Type                                              | Description                                                                                             |
| ---------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **`logHandler`** | <code><a href="#loghandler">LogHandler</a></code> | It will get called for each log event. Use this function to redirect the log to your own logging system |

--------------------


### getCustomerInfo()

```typescript
getCustomerInfo() => Promise<{ customerInfo: CustomerInfo; }>
```

Gets current customer info

**Returns:** <code>Promise&lt;{ customerInfo: <a href="#customerinfo">CustomerInfo</a>; }&gt;</code>

--------------------


### syncPurchases()

```typescript
syncPurchases() => Promise<void>
```

This method will send all the purchases to the RevenueCat backend. Call this when using your own implementation
for subscriptions anytime a sync is needed, like after a successful purchase.

--------------------


### syncObserverModeAmazonPurchase(...)

```typescript
syncObserverModeAmazonPurchase(options: SyncObserverModeAmazonPurchaseOptions) => Promise<void>
```

| Param         | Type                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#syncobservermodeamazonpurchaseoptions">SyncObserverModeAmazonPurchaseOptions</a></code> |

--------------------


### syncAmazonPurchase(...)

```typescript
syncAmazonPurchase(options: SyncAmazonPurchaseOptions) => Promise<void>
```

This method will send a purchase to the RevenueCat backend. This function should only be called if you are
in Amazon observer mode or performing a client side migration of your current users to RevenueCat.

The receipt IDs are cached if successfully posted, so they are not posted more than once.

`purchaseTime` is required and can be obtained from Amazon's PurchaseResponse &gt; Receipt &gt; purchaseTime.

| Param         | Type                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#syncamazonpurchaseoptions">SyncAmazonPurchaseOptions</a></code> |

--------------------


### enableAdServicesAttributionTokenCollection()

```typescript
enableAdServicesAttributionTokenCollection() => Promise<void>
```

Enable automatic collection of Apple Search Ad attribution on iOS. Disabled by default. Supported in iOS 14.3+ only

--------------------


### isAnonymous()

```typescript
isAnonymous() => Promise<{ isAnonymous: boolean; }>
```

**Returns:** <code>Promise&lt;{ isAnonymous: boolean; }&gt;</code>

--------------------


### checkTrialOrIntroductoryPriceEligibility(...)

```typescript
checkTrialOrIntroductoryPriceEligibility(options: { productIdentifiers: string[]; }) => Promise<{ [productId: string]: IntroEligibility; }>
```

iOS only. Computes whether a user is eligible for the introductory pricing period of a given product.
You should use this method to determine whether you show the user the normal product price or the
introductory price. This also applies to trials (trials are considered a type of introductory pricing).

| Param         | Type                                           | Description                                                            |
| ------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| **`options`** | <code>{ productIdentifiers: string[]; }</code> | Array of product identifiers for which you want to compute eligibility |

**Returns:** <code>Promise&lt;{ [productId: string]: <a href="#introeligibility">IntroEligibility</a>; }&gt;</code>

--------------------


### getPromotionalOffer(...)

```typescript
getPromotionalOffer(options: GetPromotionalOfferOptions) => Promise<PurchasesPromotionalOffer | undefined>
```

iOS only. Use this function to retrieve the <a href="#purchasespromotionaloffer">`PurchasesPromotionalOffer`</a> for a given <a href="#purchasespackage">`PurchasesPackage`</a>.

| Param         | Type                                                                              |
| ------------- | --------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#getpromotionalofferoptions">GetPromotionalOfferOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#purchasespromotionaloffer">PurchasesPromotionalOffer</a>&gt;</code>

--------------------


### getEligibleWinBackOffersForProduct(...)

```typescript
getEligibleWinBackOffersForProduct(options: GetEligibleWinBackOffersForProductOptions) => Promise<{ eligibleWinBackOffers: PurchasesWinBackOffer[]; }>
```

iOS only, requires iOS 18.0 or greater with StoreKit 2. Use this function to retrieve
the eligible `PurchasesWinBackOffer`s that a subscriber is eligible for a
given <a href="#purchasesstoreproduct">`PurchasesStoreProduct`</a>.

| Param         | Type                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#geteligiblewinbackoffersforproductoptions">GetEligibleWinBackOffersForProductOptions</a></code> |

**Returns:** <code>Promise&lt;{ eligibleWinBackOffers: PurchasesWinBackOffer[]; }&gt;</code>

--------------------


### getEligibleWinBackOffersForPackage(...)

```typescript
getEligibleWinBackOffersForPackage(options: GetEligibleWinBackOffersForPackageOptions) => Promise<{ eligibleWinBackOffers: PurchasesWinBackOffer[]; }>
```

iOS only, requires iOS 18.0 or greater with StoreKit 2. Use this function to retrieve
the eligible `PurchasesWinBackOffer`s that a subscriber is eligible for a
given `PurchasesStorePackage`.

| Param         | Type                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#geteligiblewinbackoffersforpackageoptions">GetEligibleWinBackOffersForPackageOptions</a></code> |

**Returns:** <code>Promise&lt;{ eligibleWinBackOffers: PurchasesWinBackOffer[]; }&gt;</code>

--------------------


### purchaseProductWithWinBackOffer(...)

```typescript
purchaseProductWithWinBackOffer(options: PurchaseProductWithWinBackOfferOptions) => Promise<MakePurchaseResult | undefined>
```

iOS only, requires iOS 18.0 or greater with StoreKit 2. Purchase a product applying a given win-back offer.

| Param         | Type                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchaseproductwithwinbackofferoptions">PurchaseProductWithWinBackOfferOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### purchasePackageWithWinBackOffer(...)

```typescript
purchasePackageWithWinBackOffer(options: PurchasePackageWithWinBackOfferOptions) => Promise<MakePurchaseResult | undefined>
```

iOS only, requires iOS 18.0 or greater with StoreKit 2. Purchase a package applying a given win-back offer.

| Param         | Type                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| **`options`** | <code><a href="#purchasepackagewithwinbackofferoptions">PurchasePackageWithWinBackOfferOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;</code>

--------------------


### invalidateCustomerInfoCache()

```typescript
invalidateCustomerInfoCache() => Promise<void>
```

Invalidates the cache for customer information.

Most apps will not need to use this method; invalidating the cache can leave your app in an invalid state.
Refer to https://docs.revenuecat.com/docs/customer-info#section-get-user-information for more information on
using the cache properly.

This is useful for cases where customer information might have been updated outside the app, like if a
promotional subscription is granted through the RevenueCat dashboard.

--------------------


### presentCodeRedemptionSheet()

```typescript
presentCodeRedemptionSheet() => Promise<void>
```

iOS 14.0+ only. Presents a code redemption sheet, useful for redeeming offer codes
Refer to https://docs.revenuecat.com/docs/ios-subscription-offers#offer-codes for more information on how
to configure and use offer codes

--------------------


### setAttributes(...)

```typescript
setAttributes(attributes: { [key: string]: string | null; }) => Promise<void>
```

Subscriber attributes are useful for storing additional, structured information on a user.
Since attributes are writable using a public key they should not be used for
managing secure or sensitive information such as subscription status, coins, etc.

Key names starting with "$" are reserved names used by RevenueCat. For a full list of key
restrictions refer to our guide: https://docs.revenuecat.com/docs/subscriber-attributes

| Param            | Type                                            | Description                                                                        |
| ---------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| **`attributes`** | <code>{ [key: string]: string \| null; }</code> | Map of attributes by key. Set the value as an empty string to delete an attribute. |

--------------------


### setEmail(...)

```typescript
setEmail(options: { email: string | null; }) => Promise<void>
```

Subscriber attribute associated with the email address for the user

| Param         | Type                                    | Description                                                |
| ------------- | --------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ email: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setPhoneNumber(...)

```typescript
setPhoneNumber(options: { phoneNumber: string | null; }) => Promise<void>
```

Subscriber attribute associated with the phone number for the user

| Param         | Type                                          | Description                                                |
| ------------- | --------------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ phoneNumber: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setDisplayName(...)

```typescript
setDisplayName(options: { displayName: string | null; }) => Promise<void>
```

Subscriber attribute associated with the display name for the user

| Param         | Type                                          | Description                                                |
| ------------- | --------------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ displayName: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setPushToken(...)

```typescript
setPushToken(options: { pushToken: string | null; }) => Promise<void>
```

Subscriber attribute associated with the push token for the user

| Param         | Type                                        | Description                                |
| ------------- | ------------------------------------------- | ------------------------------------------ |
| **`options`** | <code>{ pushToken: string \| null; }</code> | null will delete the subscriber attribute. |

--------------------


### setProxyURL(...)

```typescript
setProxyURL(options: { url: string; }) => Promise<void>
```

Set this property to your proxy URL before configuring Purchases *only* if you've received a proxy key value
from your RevenueCat contact.

| Param         | Type                          |
| ------------- | ----------------------------- |
| **`options`** | <code>{ url: string; }</code> |

--------------------


### collectDeviceIdentifiers()

```typescript
collectDeviceIdentifiers() => Promise<void>
```

Automatically collect subscriber attributes associated with the device identifiers.
$idfa, $idfv, $ip on iOS
$gpsAdId, $androidId, $ip on Android

--------------------


### setAdjustID(...)

```typescript
setAdjustID(options: { adjustID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Adjust ID for the user
Required for the RevenueCat Adjust integration

| Param         | Type                                       | Description                                                                                        |
| ------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ adjustID: string \| null; }</code> | Adjust ID to use in Adjust integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setAppsflyerID(...)

```typescript
setAppsflyerID(options: { appsflyerID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the AppsFlyer ID for the user
Required for the RevenueCat AppsFlyer integration

| Param         | Type                                          | Description                                                                                              |
| ------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ appsflyerID: string \| null; }</code> | Appsflyer ID to use in Appsflyer integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setFBAnonymousID(...)

```typescript
setFBAnonymousID(options: { fbAnonymousID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Facebook SDK Anonymous ID for the user
Recommended for the RevenueCat Facebook integration

| Param         | Type                                            | Description                                                                                                       |
| ------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ fbAnonymousID: string \| null; }</code> | Facebook Anonymous ID to use in Mparticle integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setMparticleID(...)

```typescript
setMparticleID(options: { mparticleID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the mParticle ID for the user
Recommended for the RevenueCat mParticle integration

| Param         | Type                                          | Description                                                                                              |
| ------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ mparticleID: string \| null; }</code> | Mparticle ID to use in Mparticle integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setCleverTapID(...)

```typescript
setCleverTapID(options: { cleverTapID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the CleverTap ID for the user
Required for the RevenueCat CleverTap integration

| Param         | Type                                          | Description                                                                                                   |
| ------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ cleverTapID: string \| null; }</code> | CleverTap user ID to use in CleverTap integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setMixpanelDistinctID(...)

```typescript
setMixpanelDistinctID(options: { mixpanelDistinctID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Mixpanel Distinct ID for the user
Required for the RevenueCat Mixpanel integration

| Param         | Type                                                 | Description                                                                                                     |
| ------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ mixpanelDistinctID: string \| null; }</code> | Mixpanel Distinct ID to use in Mixpanel integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setFirebaseAppInstanceID(...)

```typescript
setFirebaseAppInstanceID(options: { firebaseAppInstanceID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Firebase App Instance ID for the user
Required for the RevenueCat Firebase integration

| Param         | Type                                                    | Description                                                                                                         |
| ------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ firebaseAppInstanceID: string \| null; }</code> | Firebase App Instance ID to use in Firebase integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setOnesignalID(...)

```typescript
setOnesignalID(options: { onesignalID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the OneSignal Player ID for the user
Required for the RevenueCat OneSignal integration. Deprecated for OneSignal versions above v9.0.

| Param         | Type                                          | Description                                                                                                     |
| ------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ onesignalID: string \| null; }</code> | OneSignal Player ID to use in OneSignal integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setOnesignalUserID(...)

```typescript
setOnesignalUserID(options: { onesignalUserID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the OneSignal User ID for the user
Required for the RevenueCat OneSignal integration with versions v11.0 and above.

| Param         | Type                                              | Description                                                                                                  |
| ------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **`options`** | <code>{ onesignalUserID: string \| null; }</code> | OneSignal UserId to use in OneSignal integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setSingularDeviceID(...)

```typescript
setSingularDeviceID(options: { singularDeviceID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Singular Device ID (SDID) for the user
Required for the RevenueCat Singular integration when using Singular's Event
Endpoint V2. The SDID is generated by the Singular SDK and cannot be collected by
collectDeviceIdentifiers, so it has to be forwarded by the app.

| Param         | Type                                               | Description                                                                                                       |
| ------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ singularDeviceID: string \| null; }</code> | Singular device ID to use in the Singular integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setAirshipChannelID(...)

```typescript
setAirshipChannelID(options: { airshipChannelID: string | null; }) => Promise<void>
```

Subscriber attribute associated with the Airship Channel ID for the user
Required for the RevenueCat Airship integration

| Param         | Type                                               | Description                                                                                                  |
| ------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **`options`** | <code>{ airshipChannelID: string \| null; }</code> | Airship Channel ID to use in Airship integration. Empty String or null will delete the subscriber attribute. |

--------------------


### setMediaSource(...)

```typescript
setMediaSource(options: { mediaSource: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install media source for the user

| Param         | Type                                          | Description                                                |
| ------------- | --------------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ mediaSource: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setCampaign(...)

```typescript
setCampaign(options: { campaign: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install campaign for the user

| Param         | Type                                       | Description                                                |
| ------------- | ------------------------------------------ | ---------------------------------------------------------- |
| **`options`** | <code>{ campaign: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setAdGroup(...)

```typescript
setAdGroup(options: { adGroup: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install ad group for the user

| Param         | Type                                      | Description                                                |
| ------------- | ----------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ adGroup: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setAd(...)

```typescript
setAd(options: { ad: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install ad for the user

| Param         | Type                                 | Description                                                |
| ------------- | ------------------------------------ | ---------------------------------------------------------- |
| **`options`** | <code>{ ad: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setKeyword(...)

```typescript
setKeyword(options: { keyword: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install keyword for the user

| Param         | Type                                      | Description                                                |
| ------------- | ----------------------------------------- | ---------------------------------------------------------- |
| **`options`** | <code>{ keyword: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### setCreative(...)

```typescript
setCreative(options: { creative: string | null; }) => Promise<void>
```

Subscriber attribute associated with the install ad creative for the user

| Param         | Type                                       | Description                                                |
| ------------- | ------------------------------------------ | ---------------------------------------------------------- |
| **`options`** | <code>{ creative: string \| null; }</code> | Empty String or null will delete the subscriber attribute. |

--------------------


### canMakePayments(...)

```typescript
canMakePayments(options?: { features?: BILLING_FEATURE[] | undefined; } | undefined) => Promise<{ canMakePayments: boolean; }>
```

Check if billing is supported for the current user (meaning IN-APP purchases are supported)
and optionally, whether a list of specified feature types are supported.

Note: Billing features are only relevant to Google Play Android users.
For other stores and platforms, billing features won't be checked.

| Param         | Type                                           | Description                                                                                                                                                                   |
| ------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ features?: BILLING_FEATURE[]; }</code> | An array of feature types to check for support. Feature types must be one of [BILLING_FEATURE]. By default, is an empty list and no specific feature support will be checked. |

**Returns:** <code>Promise&lt;{ canMakePayments: boolean; }&gt;</code>

--------------------


### beginRefundRequestForActiveEntitlement()

```typescript
beginRefundRequestForActiveEntitlement() => Promise<{ refundRequestStatus: REFUND_REQUEST_STATUS; }>
```

iOS 15+ only. Presents a refund request sheet in the current window scene for
the latest transaction associated with the active entitlement.

If the request was unsuccessful, no active entitlements could be found for
the user, or multiple active entitlements were found for the user,
the promise will return an error.
If called in an unsupported platform (Android or iOS &lt; 15), an `UnsupportedPlatformException` will be thrown.

Important: This method should only be used if your user can only have a single active entitlement at a given time.
If a user could have more than one entitlement at a time, use `beginRefundRequestForEntitlement` instead.

**Returns:** <code>Promise&lt;{ refundRequestStatus: <a href="#refund_request_status">REFUND_REQUEST_STATUS</a>; }&gt;</code>

--------------------


### beginRefundRequestForEntitlement(...)

```typescript
beginRefundRequestForEntitlement(options: { entitlementInfo: PurchasesEntitlementInfo; }) => Promise<{ refundRequestStatus: REFUND_REQUEST_STATUS; }>
```

iOS 15+ only. Presents a refund request sheet in the current window scene for
the latest transaction associated with the `entitlement`.

If the request was unsuccessful, the promise will return an error.
If called in an unsupported platform (Android or iOS &lt; 15), an `UnsupportedPlatformException` will be thrown.

| Param         | Type                                                                                                | Description                                    |
| ------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **`options`** | <code>{ entitlementInfo: <a href="#purchasesentitlementinfo">PurchasesEntitlementInfo</a>; }</code> | The entitlement to begin a refund request for. |

**Returns:** <code>Promise&lt;{ refundRequestStatus: <a href="#refund_request_status">REFUND_REQUEST_STATUS</a>; }&gt;</code>

--------------------


### beginRefundRequestForProduct(...)

```typescript
beginRefundRequestForProduct(options: { storeProduct: PurchasesStoreProduct; }) => Promise<{ refundRequestStatus: REFUND_REQUEST_STATUS; }>
```

iOS 15+ only. Presents a refund request sheet in the current window scene for
the latest transaction associated with the `product`.

If the request was unsuccessful, the promise will return an error.
If called in an unsupported platform (Android or iOS &lt; 15), an `UnsupportedPlatformException` will be thrown.

| Param         | Type                                                                                       | Description                                     |
| ------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| **`options`** | <code>{ storeProduct: <a href="#purchasesstoreproduct">PurchasesStoreProduct</a>; }</code> | The StoreProduct to begin a refund request for. |

**Returns:** <code>Promise&lt;{ refundRequestStatus: <a href="#refund_request_status">REFUND_REQUEST_STATUS</a>; }&gt;</code>

--------------------


### showInAppMessages(...)

```typescript
showInAppMessages(options?: { messageTypes?: IN_APP_MESSAGE_TYPE[] | undefined; } | undefined) => Promise<void>
```

Shows in-app messages available from the App <a href="#store">Store</a> or Google Play. You need to disable messages from showing
automatically using [PurchasesConfiguration.shouldShowInAppMessagesAutomatically].

Note: In iOS, this requires version 16+. In older versions the promise will be resolved successfully
immediately.

| Param         | Type                                                   | Description                                                                                                                                                                       |
| ------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`options`** | <code>{ messageTypes?: IN_APP_MESSAGE_TYPE[]; }</code> | An array of message types that the stores can display inside your app. Values must be one of [IN_APP_MESSAGE_TYPE]. By default, is undefined and all message types will be shown. |

--------------------


### isConfigured()

```typescript
isConfigured() => Promise<{ isConfigured: boolean; }>
```

Check if configure has finished and Purchases has been configured.

**Returns:** <code>Promise&lt;{ isConfigured: boolean; }&gt;</code>

--------------------


### overridePreferredUILocale(...)

```typescript
overridePreferredUILocale(options: { locale: string | null; }) => Promise<void>
```

Override the preferred UI locale for RevenueCat UI components at runtime. This affects both API requests
and UI rendering. If the locale changes, this will automatically clear the offerings cache and trigger
a background refetch to get paywall templates with the correct localizations.

| Param         | Type                                     | Description                                                               |
| ------------- | ---------------------------------------- | ------------------------------------------------------------------------- |
| **`options`** | <code>{ locale: string \| null; }</code> | The locale string (e.g., "es-ES", "en-US") or null to use system default. |

--------------------


### trackCustomPaywallImpression(...)

```typescript
trackCustomPaywallImpression(options?: TrackCustomPaywallImpressionOptions | undefined) => Promise<void>
```

Tracks an impression of a custom paywall. Use this to record when a user views your custom paywall
so that RevenueCat can track paywall analytics.

Call this method once per paywall display, ideally when the paywall first becomes visible to the user,
not in callbacks that may fire multiple times for the same display.

| Param         | Type                                                                                                | Description                                                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`options`** | <code><a href="#trackcustompaywallimpressionoptions">TrackCustomPaywallImpressionOptions</a></code> | Optional parameters for the impression. Include `paywallId` to identify which paywall was shown, and pass `offering` when available so the SDK can derive placement and targeting context. |

--------------------


### Interfaces


#### PurchasesConfiguration

Holds parameters to initialize the SDK.

| Prop                                             | Type                                                                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`apiKey`**                                     | <code>string</code>                                                                             | RevenueCat API Key. Needs to be a string                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **`appUserID`**                                  | <code>string \| null</code>                                                                     | A unique id for identifying the user                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **`purchasesAreCompletedBy`**                    | <code><a href="#purchasesarecompletedby">PurchasesAreCompletedBy</a></code>                     | Set this to MY_APP and provide a <a href="#storekit_version">STOREKIT_VERSION</a> if you have your own IAP implementation and want to only use RevenueCat's backend. Defaults to <a href="#purchases_are_completed_by_type">PURCHASES_ARE_COMPLETED_BY_TYPE.REVENUECAT</a>. If you are on Android and setting this to MY_APP, will have to acknowledge the purchases yourself. If your app is only on Android, you may specify any StoreKit version, as it is ignored by the Android SDK.                                                                                                              |
| **`userDefaultsSuiteName`**                      | <code>string</code>                                                                             | An optional string. iOS-only, will be ignored for Android. Set this if you would like the RevenueCat SDK to store its preferences in a different NSUserDefaults suite, otherwise it will use standardUserDefaults. Default is null, which will make the SDK use standardUserDefaults.                                                                                                                                                                                                                                                                                                                  |
| **`storeKitVersion`**                            | <code><a href="#storekit_version">STOREKIT_VERSION</a></code>                                   | iOS-only, will be ignored for Android. By selecting the DEFAULT value, RevenueCat will automatically select the most appropriate StoreKit version for the app's runtime environment. - Warning: Make sure you have an In-App Purchase Key configured in your app. Please see https://rev.cat/in-app-purchase-key-configuration for more info. - Note: StoreKit 2 is only available on iOS 16+. StoreKit 1 will be used for previous iOS versions regardless of this setting.                                                                                                                           |
| **`useAmazon`**                                  | <code>boolean</code>                                                                            | An optional boolean. Android only. Required to configure the plugin to be used in the Amazon Appstore.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **`shouldShowInAppMessagesAutomatically`**       | <code>boolean</code>                                                                            | Whether we should show store in-app messages automatically. Both Google Play and the App <a href="#store">Store</a> provide in-app messages for some situations like billing issues. By default, those messages will be shown automatically. This allows to disable that behavior, so you can display those messages at your convenience. For more information, check: https://rev.cat/storekit-message and https://rev.cat/googleplayinappmessaging                                                                                                                                                   |
| **`entitlementVerificationMode`**                | <code><a href="#entitlement_verification_mode">ENTITLEMENT_VERIFICATION_MODE</a></code>         | Verification strictness levels for [EntitlementInfo]. See https://rev.cat/trusted-entitlements for more info.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **`pendingTransactionsForPrepaidPlansEnabled`**  | <code>boolean</code>                                                                            | Enable this setting if you want to allow pending purchases for prepaid subscriptions (only supported in Google Play). Note that entitlements are not granted until payment is done. Disabled by default.                                                                                                                                                                                                                                                                                                                                                                                               |
| **`diagnosticsEnabled`**                         | <code>boolean</code>                                                                            | Enabling diagnostics will send some performance and debugging information from the SDK to RevenueCat's servers. Examples of this information include response times, cache hits or error codes. No personal identifiable information will be collected. The default value is false.                                                                                                                                                                                                                                                                                                                    |
| **`adTrackingEnabled`**                          | <code>boolean</code>                                                                            | Initial setting for recording new ad events reported through RevenueCat's ad tracking APIs, either directly or through a RevenueCat ad integration. Defaults to `true`. Pass the app's current choice on each launch. Available on Android and on iOS 15 or later.                                                                                                                                                                                                                                                                                                                                     |
| **`automaticDeviceIdentifierCollectionEnabled`** | <code>boolean</code>                                                                            | Enable this setting to allow the collection of identifiers when setting the identifier for an attribution network. For example, when calling `Purchases.setAdjustID` or `Purchases.setAppsflyerID`, the SDK would collect some device identifiers, if available, and send them to RevenueCat. This is required by some attribution networks to attribute installs and re-installs. Enabling this setting does NOT mean we will always collect the identifiers. We will only do so when setting an attribution network ID AND the user has not limited ad tracking on their device. Default is enabled. |
| **`deviceIdentifierCollectionMode`**             | <code><a href="#device_identifier_collection_mode">DEVICE_IDENTIFIER_COLLECTION_MODE</a></code> | Which device identifiers the SDK collects and sends on its own. See {@link <a href="#device_identifier_collection_mode">DEVICE_IDENTIFIER_COLLECTION_MODE</a>}. Takes precedence over `automaticDeviceIdentifierCollectionEnabled`. Default is `AUTOMATIC`.                                                                                                                                                                                                                                                                                                                                            |
| **`preferredUILocaleOverride`**                  | <code>string</code>                                                                             | Override the preferred UI locale for RevenueCat UI components at runtime. This affects both API requests and UI rendering. This will automatically clear the offerings cache and trigger a background refetch to get paywall templates with the correct localizations.                                                                                                                                                                                                                                                                                                                                 |
| **`useExternalPurchaseCustomLinks`**             | <code>boolean</code>                                                                            | iOS-only, will be ignored for Android. Whether a web purchase button that opens its link in the external browser goes through Apple's external purchase custom link flow: the customer is shown Apple's disclosure notice, and the purchase is reported to Apple. Disabled by default. Enabling it requires the app to carry Apple's external purchase link entitlement, otherwise no purchase can be made outside the App <a href="#store">Store</a>.                                                                                                                                                 |
| **`enableExternalPurchasesInSimulator`**         | <code>boolean</code>                                                                            | iOS-only, will be ignored for Android. Whether the simulator offers external purchases in any storefront. When disabled, the simulator behaves as a device does for a customer who is not eligible. Enabled by default. Has no effect on a physical device, nor while `useExternalPurchaseCustomLinks` is disabled.                                                                                                                                                                                                                                                                                    |
| **`iamEnabled`**                                 | <code>boolean</code>                                                                            | Whether the SDK prefers token-based (IAM) user sessions. Required for logging in with an {@link IdentityCredential}. Disabled by default.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **`keychainAccessGroup`**                        | <code>string</code>                                                                             | iOS-only, will be ignored for Android. The keychain access group IAM tokens are stored in, to share them with app extensions. Ignored unless `iamEnabled` is `true`.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **`dangerousSettings`**                          | <code><a href="#dangeroussettings">DangerousSettings</a></code>                                 | Settings that turn off safeguards of the SDK. See {@link <a href="#dangeroussettings">DangerousSettings</a>}. Hybrid SDKs that don't pass these settings on to the native SDK yet ignore them.                                                                                                                                                                                                                                                                                                                                                                                                         |


#### DangerousSettings

Settings that turn off safeguards of the SDK. Only enable a setting in the situations its
documentation describes.

| Prop                                     | Type                 | Description                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`forceAllowTestStoreInReleaseBuilds`** | <code>boolean</code> | Forces the SDK to allow using a Test <a href="#store">Store</a> API key in release builds. By default, configuring the SDK with a Test <a href="#store">Store</a> API key in a release build crashes the app, so that no build using the Test <a href="#store">Store</a> reaches the stores. Avoid enabling this except when necessary, e.g. for internal builds compiled in release mode that are never uploaded to the stores. Disabled by default. |


#### PurchasesVirtualCurrencies

The VirtualCurrencies object contains all the virtual currencies associated to the user.

| Prop      | Type                                                                                              | Description                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **`all`** | <code>{ [key: string]: <a href="#purchasesvirtualcurrency">PurchasesVirtualCurrency</a>; }</code> | Map of all VirtualCurrency (<a href="#purchasesvirtualcurrency">`PurchasesVirtualCurrency`</a>) objects keyed by virtual currency code. |


#### PurchasesVirtualCurrency

The VirtualCurrency object represents information about a virtual currency in the app.
Use this object to access information about a virtual currency, such as its current balance.

| Prop                    | Type                        | Description                                                                                                                        |
| ----------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **`balance`**           | <code>number</code>         | The virtual currency's balance. The maximum supported balance is 2,000,000,000 (two billion). Negative balances are not supported. |
| **`name`**              | <code>string</code>         | The virtual currency's name.                                                                                                       |
| **`code`**              | <code>string</code>         | The virtual currency's code.                                                                                                       |
| **`serverDescription`** | <code>string \| null</code> | The virtual currency's description defined in the RevenueCat dashboard.                                                            |


#### CustomerInfo

Type containing all information regarding the customer

| Prop                                   | Type                                                                                                | Description                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`entitlements`**                     | <code><a href="#purchasesentitlementinfos">PurchasesEntitlementInfos</a></code>                     | Entitlements attached to this customer info                                                                                                                                                                                                                                                                                                                                                |
| **`activeSubscriptions`**              | <code>string[]</code>                                                                               | Set of active subscription skus                                                                                                                                                                                                                                                                                                                                                            |
| **`allPurchasedProductIdentifiers`**   | <code>string[]</code>                                                                               | Set of purchased skus, active and inactive                                                                                                                                                                                                                                                                                                                                                 |
| **`latestExpirationDate`**             | <code>string \| null</code>                                                                         | The latest expiration date of all purchased skus                                                                                                                                                                                                                                                                                                                                           |
| **`firstSeen`**                        | <code>string</code>                                                                                 | The date this user was first seen in RevenueCat.                                                                                                                                                                                                                                                                                                                                           |
| **`originalAppUserId`**                | <code>string</code>                                                                                 | The original App User Id recorded for this user.                                                                                                                                                                                                                                                                                                                                           |
| **`requestDate`**                      | <code>string</code>                                                                                 | Date when this info was requested                                                                                                                                                                                                                                                                                                                                                          |
| **`allExpirationDates`**               | <code>{ [key: string]: string \| null; }</code>                                                     | Map of skus to expiration dates                                                                                                                                                                                                                                                                                                                                                            |
| **`allPurchaseDates`**                 | <code>{ [key: string]: string \| null; }</code>                                                     | Map of skus to purchase dates                                                                                                                                                                                                                                                                                                                                                              |
| **`originalApplicationVersion`**       | <code>string \| null</code>                                                                         | Returns the version number for the version of the application when the user bought the app. Use this for grandfathering users when migrating to subscriptions. This corresponds to the value of CFBundleVersion (in iOS) in the Info.plist file when the purchase was originally made. This is always null in Android                                                                      |
| **`originalPurchaseDate`**             | <code>string \| null</code>                                                                         | Returns the purchase date for the version of the application when the user bought the app. Use this for grandfathering users when migrating to subscriptions.                                                                                                                                                                                                                              |
| **`managementURL`**                    | <code>string \| null</code>                                                                         | URL to manage the active subscription of the user. If this user has an active iOS subscription, this will point to the App <a href="#store">Store</a>, if the user has an active Play <a href="#store">Store</a> subscription it will point there. If there are no active subscriptions it will be null. If there are multiple for different platforms, it will point to the device store. |
| **`nonSubscriptionTransactions`**      | <code>PurchasesStoreTransaction[]</code>                                                            | List of all non subscription transactions. Use this to fetch the history of non-subscription purchases                                                                                                                                                                                                                                                                                     |
| **`subscriptionsByProductIdentifier`** | <code>{ [key: string]: <a href="#purchasessubscriptioninfo">PurchasesSubscriptionInfo</a>; }</code> | Information about the customer's subscriptions for each product identifier.                                                                                                                                                                                                                                                                                                                |


#### PurchasesEntitlementInfos

Contains all the entitlements associated to the user.

| Prop               | Type                                                                                              | Description                                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`all`**          | <code>{ [key: string]: <a href="#purchasesentitlementinfo">PurchasesEntitlementInfo</a>; }</code> | Map of all EntitlementInfo (<a href="#purchasesentitlementinfo">`PurchasesEntitlementInfo`</a>) objects (active and inactive) keyed by entitlement identifier. |
| **`active`**       | <code>{ [key: string]: <a href="#purchasesentitlementinfo">PurchasesEntitlementInfo</a>; }</code> | Map of active EntitlementInfo (<a href="#purchasesentitlementinfo">`PurchasesEntitlementInfo`</a>) objects keyed by entitlement identifier.                    |
| **`verification`** | <code><a href="#verification_result">VERIFICATION_RESULT</a></code>                               | If entitlement verification was enabled, the result of that verification. If not, VerificationResult.NOT_REQUESTED                                             |


#### PurchasesEntitlementInfo

The EntitlementInfo object gives you access to all of the information about the status of a user entitlement.

| Prop                               | Type                                                                | Description                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`identifier`**                   | <code>string</code>                                                 | The entitlement identifier configured in the RevenueCat dashboard                                                                                                                                                                                                                                                                    |
| **`isActive`**                     | <code>boolean</code>                                                | True if the user has access to this entitlement                                                                                                                                                                                                                                                                                      |
| **`willRenew`**                    | <code>boolean</code>                                                | True if the underlying subscription is set to renew at the end of the billing period (expirationDate).                                                                                                                                                                                                                               |
| **`periodType`**                   | <code><a href="#periodtype">PeriodType</a></code>                   | The last period type this entitlement was in. Either: NORMAL, INTRO, TRIAL, PREPAID.                                                                                                                                                                                                                                                 |
| **`latestPurchaseDate`**           | <code>string</code>                                                 | The latest purchase or renewal date for the entitlement in ISO8601 format.                                                                                                                                                                                                                                                           |
| **`latestPurchaseDateMillis`**     | <code>number</code>                                                 | The latest purchase or renewal date for the entitlement in milliseconds.                                                                                                                                                                                                                                                             |
| **`originalPurchaseDate`**         | <code>string</code>                                                 | The first date this entitlement was purchased in ISO8601 format.                                                                                                                                                                                                                                                                     |
| **`originalPurchaseDateMillis`**   | <code>number</code>                                                 | The first date this entitlement was purchased in milliseconds.                                                                                                                                                                                                                                                                       |
| **`expirationDate`**               | <code>string \| null</code>                                         | The expiration date for the entitlement in ISO8601, can be `null` for lifetime access. If the `periodType` is `TRIAL`, this is the trial expiration date.                                                                                                                                                                            |
| **`expirationDateMillis`**         | <code>number \| null</code>                                         | The expiration date for the entitlement in milliseconds, can be `null` for lifetime access. If the `periodType` is `TRIAL`, this is the trial expiration date.                                                                                                                                                                       |
| **`store`**                        | <code><a href="#store">Store</a></code>                             | The store where this entitlement was unlocked from.                                                                                                                                                                                                                                                                                  |
| **`productIdentifier`**            | <code>string</code>                                                 | The product identifier that unlocked this entitlement                                                                                                                                                                                                                                                                                |
| **`productPlanIdentifier`**        | <code>string \| null</code>                                         | The product plan identifier that unlocked this entitlement. Android subscriptions only, null on consumables and iOS.                                                                                                                                                                                                                 |
| **`isSandbox`**                    | <code>boolean</code>                                                | False if this entitlement is unlocked via a production purchase                                                                                                                                                                                                                                                                      |
| **`unsubscribeDetectedAt`**        | <code>string \| null</code>                                         | The date an unsubscribe was detected in ISO8601 format. Can be `null`. Entitlement may still be active even if user has unsubscribed. Check the `isActive` property.                                                                                                                                                                 |
| **`unsubscribeDetectedAtMillis`**  | <code>number \| null</code>                                         | The date an unsubscribe was detected in milliseconds. Can be `null`. Entitlement may still be active even if user has unsubscribed. Check the `isActive` property.                                                                                                                                                                   |
| **`billingIssueDetectedAt`**       | <code>string \| null</code>                                         | The date a billing issue was detected in ISO8601 format. Can be `null` if there is no billing issue or an issue has been resolved Entitlement may still be active even if there is a billing issue. Check the `isActive` property.                                                                                                   |
| **`billingIssueDetectedAtMillis`** | <code>number \| null</code>                                         | The date a billing issue was detected in milliseconds. Can be `null` if there is no billing issue or an issue has been resolved Entitlement may still be active even if there is a billing issue. Check the `isActive` property.                                                                                                     |
| **`ownershipType`**                | <code><a href="#ownershiptype">OwnershipType</a></code>             | Supported ownership types for an entitlement. PURCHASED if the purchase was made directly by this user. FAMILY_SHARED if the purchase has been shared to this user by a family member. ASSIGNED if the purchase has been assigned to this user through an organization. UNKNOWN if the purchase has no or an unknown ownership type. |
| **`verification`**                 | <code><a href="#verification_result">VERIFICATION_RESULT</a></code> | If entitlement verification was enabled, the result of that verification. If not, VerificationResult.NOT_REQUESTED                                                                                                                                                                                                                   |


#### PurchasesStoreTransaction

Represents a non-subscription transaction in the <a href="#store">Store</a>.

| Prop                        | Type                        | Description                                                                                              |
| --------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------- |
| **`transactionIdentifier`** | <code>string</code>         | Id of the transaction.                                                                                   |
| **`productIdentifier`**     | <code>string</code>         | Product Id associated with the transaction.                                                              |
| **`purchaseDate`**          | <code>string</code>         | Purchase date of the transaction in ISO 8601 format.                                                     |
| **`purchaseToken`**         | <code>string \| null</code> | Purchase token of the transaction. Android only.                                                         |
| **`originalJson`**          | <code>string \| null</code> | The original purchase JSON provided by the store as a string. Android only, null on iOS and some stores. |
| **`signature`**             | <code>string \| null</code> | The purchase signature. Google Play only, null on iOS and other stores.                                  |


#### PurchasesSubscriptionInfo

Subscription purchases of the Customer.

| Prop                          | Type                                                    | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`productIdentifier`**       | <code>string</code>                                     | The product identifier.                                                                                                                                                                                                                                                                                                       |
| **`purchaseDate`**            | <code>string</code>                                     | Date when the last subscription period started.                                                                                                                                                                                                                                                                               |
| **`originalPurchaseDate`**    | <code>string \| null</code>                             | Date when this subscription first started. This property does not update with renewals. This property also does not update for product changes within a subscription group or re-subscriptions by lapsed subscribers.                                                                                                         |
| **`expiresDate`**             | <code>string \| null</code>                             | Date when the subscription expires/expired                                                                                                                                                                                                                                                                                    |
| **`store`**                   | <code><a href="#store">Store</a></code>                 | <a href="#store">Store</a> where the subscription was purchased.                                                                                                                                                                                                                                                              |
| **`unsubscribeDetectedAt`**   | <code>string \| null</code>                             | Date when RevenueCat detected that auto-renewal was turned off for this subscription. Note the subscription may still be active, check the `expiresDate` attribute.                                                                                                                                                           |
| **`isSandbox`**               | <code>boolean</code>                                    | Whether or not the purchase was made in sandbox mode.                                                                                                                                                                                                                                                                         |
| **`billingIssuesDetectedAt`** | <code>string \| null</code>                             | Date when RevenueCat detected any billing issues with this subscription. If and when the billing issue gets resolved, this field is set to nil.                                                                                                                                                                               |
| **`gracePeriodExpiresDate`**  | <code>string \| null</code>                             | Date when any grace period for this subscription expires/expired. nil if the customer has never been in a grace period.                                                                                                                                                                                                       |
| **`ownershipType`**           | <code><a href="#ownershiptype">OwnershipType</a></code> | How the Customer received access to this subscription: - [OwnershipType.PURCHASED]: The customer bought the subscription. - [OwnershipType.FAMILY_SHARED]: The Customer has access to the product via their family. - [OwnershipType.ASSIGNED]: The Customer has been assigned access to the product through an organization. |
| **`periodType`**              | <code><a href="#periodtype">PeriodType</a></code>       | Type of the current subscription period: - [PeriodType.NORMAL]: The product is in a normal period (default) - [PeriodType.TRIAL]: The product is in a free trial period - [PeriodType.INTRO]: The product is in an introductory pricing period - [PeriodType.PREPAID]: The product is in a prepaid pricing period             |
| **`refundedAt`**              | <code>string \| null</code>                             | Date when RevenueCat detected a refund of this subscription.                                                                                                                                                                                                                                                                  |
| **`storeTransactionId`**      | <code>string \| null</code>                             | The transaction id in the store of the subscription.                                                                                                                                                                                                                                                                          |
| **`isActive`**                | <code>boolean</code>                                    | Whether the subscription is currently active.                                                                                                                                                                                                                                                                                 |
| **`willRenew`**               | <code>boolean</code>                                    | Whether the subscription will renew at the next billing period.                                                                                                                                                                                                                                                               |
| **`autoResumeDate`**          | <code>string \| null</code>                             | Date when a paused subscription is expected to automatically resume. Only set for Google Play subscriptions that have been paused; null otherwise.                                                                                                                                                                            |
| **`displayName`**             | <code>string \| null</code>                             | The display name of the subscription as configured in the RevenueCat dashboard.                                                                                                                                                                                                                                               |
| **`managementURL`**           | <code>string \| null</code>                             | The management URL for this subscription.                                                                                                                                                                                                                                                                                     |
| **`productPlanIdentifier`**   | <code>string \| null</code>                             | The base plan identifier that unlocked this subscription (Google Play base plans and Apple purchases with non-upfront billing plans).                                                                                                                                                                                         |


#### PurchasesError

Type encapsulating an error in an SDK operation.

| Prop                         | Type                                                                  |
| ---------------------------- | --------------------------------------------------------------------- |
| **`code`**                   | <code><a href="#purchases_error_code">PURCHASES_ERROR_CODE</a></code> |
| **`message`**                | <code>string</code>                                                   |
| **`readableErrorCode`**      | <code>string</code>                                                   |
| **`userInfo`**               | <code><a href="#errorinfo">ErrorInfo</a></code>                       |
| **`underlyingErrorMessage`** | <code>string</code>                                                   |
| **`userCancelled`**          | <code>boolean \| null</code>                                          |


#### ErrorInfo

Type encapsulating extra info on an error in an SDK operation.

| Prop                    | Type                |
| ----------------------- | ------------------- |
| **`readableErrorCode`** | <code>string</code> |


#### PurchasesOfferings

Contains all the offerings configured in RevenueCat dashboard.
For more info see https://docs.revenuecat.com/docs/entitlements

| Prop          | Type                                                                                | Description                                                                 |
| ------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **`all`**     | <code>{ [key: string]: <a href="#purchasesoffering">PurchasesOffering</a>; }</code> | Map of all Offerings [PurchasesOffering] objects keyed by their identifier. |
| **`current`** | <code><a href="#purchasesoffering">PurchasesOffering</a> \| null</code>             | Current offering configured in the RevenueCat dashboard.                    |


#### PurchasesOffering

An offering is a collection of Packages (<a href="#purchasespackage">`PurchasesPackage`</a>) available for the user to purchase.
For more info see https://docs.revenuecat.com/docs/entitlements

| Prop                    | Type                                                                  | Description                                                                                                                                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`identifier`**        | <code>string</code>                                                   | Unique identifier defined in RevenueCat dashboard.                                                                                                                                                                                                                                                         |
| **`serverDescription`** | <code>string</code>                                                   | Offering description defined in RevenueCat dashboard.                                                                                                                                                                                                                                                      |
| **`metadata`**          | <code>{ [key: string]: unknown; }</code>                              | Offering metadata defined in RevenueCat dashboard. To access values, you need to check the type beforehand. For example: const my_unknown_value: unknown = offering.metadata['my_key']; const my_string_value: string \| undefined = typeof(my_unknown_value) === 'string' ? my_unknown_value : undefined; |
| **`availablePackages`** | <code>PurchasesPackage[]</code>                                       | Array of `Package` objects available for purchase.                                                                                                                                                                                                                                                         |
| **`lifetime`**          | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Lifetime package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                                |
| **`annual`**            | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Annual package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                                  |
| **`sixMonth`**          | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Six month package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                               |
| **`threeMonth`**        | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Three month package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                             |
| **`twoMonth`**          | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Two month package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                               |
| **`monthly`**           | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Monthly package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                                 |
| **`weekly`**            | <code><a href="#purchasespackage">PurchasesPackage</a> \| null</code> | Weekly package type configured in the RevenueCat dashboard, if available.                                                                                                                                                                                                                                  |
| **`webCheckoutUrl`**    | <code>string \| null</code>                                           | URL to use for web checkout for this offering. iOS and Android only. Null if not available.                                                                                                                                                                                                                |


#### PurchasesPackage

Contains information about the product available for the user to purchase.
For more info see https://docs.revenuecat.com/docs/entitlements

| Prop                           | Type                                                                          | Description                                                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **`identifier`**               | <code>string</code>                                                           | Unique identifier for this package. Can be one a predefined package type or a custom one.                                |
| **`packageType`**              | <code><a href="#package_type">PACKAGE_TYPE</a></code>                         | Package type for the product. Will be one of [PACKAGE_TYPE].                                                             |
| **`product`**                  | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code>       | Product assigned to this package.                                                                                        |
| **`offeringIdentifier`**       | <code>string</code>                                                           | Offering this package belongs to.                                                                                        |
| **`presentedOfferingContext`** | <code><a href="#presentedofferingcontext">PresentedOfferingContext</a></code> | Offering context this package belongs to. Null if not using offerings or if fetched directly from store via getProducts. |
| **`webCheckoutUrl`**           | <code>string \| null</code>                                                   | URL to use for web checkout for this package. iOS and Android only. Null if not available.                               |


#### PurchasesStoreProduct

Type representing a product from the <a href="#store">Store</a>.

| Prop                              | Type                                                                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`identifier`**                  | <code>string</code>                                                                   | Product Id. For Google Play subscriptions with a base plan, this is `productId:basePlanId`. For App <a href="#store">Store</a> products with a billing plan (like monthly subscriptions with a 12-month commitment), this is `productId:billingPlan` (like `productId:monthly`).                                                                                                                                                                                                                                                                                                     |
| **`description`**                 | <code>string</code>                                                                   | Description of the product. This can be an empty string. - **App <a href="#store">Store</a>** uses the localized description from App <a href="#store">Store</a> Connect (`SKProduct.localizedDescription` in StoreKit 1 or `Product.description` in StoreKit 2). - **Google Play** uses `ProductDetails.getDescription()`, which returns an empty string when no description is set in Play Console. - **RevenueCat Test <a href="#store">Store</a>** always returns an empty string. - **Web (RevenueCat Billing)** uses the product's configured description, which can be empty. |
| **`title`**                       | <code>string</code>                                                                   | Title of the product.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **`price`**                       | <code>number</code>                                                                   | <a href="#price">Price</a> of the product in the local currency. Contains the price value of defaultOption for Google Play. For monthly subscriptions with a 12-month commitment on the Apple App <a href="#store">Store</a>, the price will reflect the total amount paid across the commitment.                                                                                                                                                                                                                                                                                    |
| **`priceString`**                 | <code>string</code>                                                                   | Formatted price of the item, including its currency sign. Contains the formatted price value of defaultOption for Google Play. For monthly subscriptions with a 12-month commitment on the Apple App <a href="#store">Store</a>, the price string will reflect the total amount paid across the commitment.                                                                                                                                                                                                                                                                          |
| **`pricePerWeek`**                | <code>number \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> in a weekly recurrence. This means that, for example, if the period is monthly, the price will be divided by 4. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                                                                                                                                |
| **`pricePerMonth`**               | <code>number \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> in a monthly recurrence. This means that, for example, if the period is annual, the price will be divided by 12. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                                                                                                                               |
| **`pricePerYear`**                | <code>number \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> in a yearly recurrence. This means that, for example, if the period is monthly, the price will be multiplied by 12. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                                                                                                                            |
| **`pricePerWeekString`**          | <code>string \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> formatted for the current locale in a weekly recurrence. This means that, for example, if the period is monthly, the price will be divided by 4. It uses a currency formatter to format the price in the given locale. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                         |
| **`pricePerMonthString`**         | <code>string \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> formatted for the current locale in a monthly recurrence. This means that, for example, if the period is annual, the price will be divided by 12. It uses a currency formatter to format the price in the given locale. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                        |
| **`pricePerYearString`**          | <code>string \| null</code>                                                           | Null for INAPP products. The price of the <a href="#purchasesstoreproduct">PurchasesStoreProduct</a> formatted for the current locale in a yearly recurrence. This means that, for example, if the period is monthly, the price will be multiplied by 12. It uses a currency formatter to format the price in the given locale. Note that this value may be an approximation. For Google subscriptions, this value will use the basePlan to calculate the value.                                                                                                                     |
| **`currencyCode`**                | <code>string</code>                                                                   | Currency code for price and original price. Contains the currency code value of defaultOption for Google Play.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **`introPrice`**                  | <code><a href="#purchasesintroprice">PurchasesIntroPrice</a> \| null</code>           | Introductory price.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **`discounts`**                   | <code>PurchasesStoreProductDiscount[] \| null</code>                                  | Collection of discount offers for a product. Null for Android.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **`productCategory`**             | <code><a href="#product_category">PRODUCT_CATEGORY</a> \| null</code>                 | Product category.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **`productType`**                 | <code><a href="#product_type">PRODUCT_TYPE</a></code>                                 | The specific type of subscription or one time purchase this product represents. Important: In iOS, if using StoreKit 1, we cannot determine the type.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **`subscriptionPeriod`**          | <code>string \| null</code>                                                           | Subscription period, specified in ISO 8601 format. For example, P1W equates to one week, P1M equates to one month, P3M equates to three months, P6M equates to six months, and P1Y equates to one year. Note: Not available for Amazon.                                                                                                                                                                                                                                                                                                                                              |
| **`defaultOption`**               | <code><a href="#subscriptionoption">SubscriptionOption</a> \| null</code>             | Default subscription option for a product. Google Play only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **`subscriptionOptions`**         | <code>SubscriptionOption[] \| null</code>                                             | Collection of subscription options for a product. Google Play only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **`presentedOfferingIdentifier`** | <code>string \| null</code>                                                           | Offering identifier the store product was presented from. Null if not using offerings or if fetched directly from store via getProducts.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **`presentedOfferingContext`**    | <code><a href="#presentedofferingcontext">PresentedOfferingContext</a> \| null</code> | Offering context this package belongs to. Null if not using offerings or if fetched directly from store via getProducts.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **`installmentsInfo`**            | <code><a href="#installmentsinfo">InstallmentsInfo</a> \| null</code>                 | For installment subscriptions, the details of the installment plan the customer commits to. Null for non-installment subscriptions. iOS only. Always null on Android, use the installmentsInfo of the defaultOption or subscriptionOptions instead.                                                                                                                                                                                                                                                                                                                                  |


#### PurchasesIntroPrice

Contains information about the introductory price for a product

| Prop                      | Type                | Description                                                                                      |
| ------------------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| **`price`**               | <code>number</code> | <a href="#price">Price</a> in the local currency.                                                |
| **`priceString`**         | <code>string</code> | Formatted price, including its currency sign, such as €3.99.                                     |
| **`cycles`**              | <code>number</code> | Number of subscription billing periods for which the user will be given the discount, such as 3. |
| **`period`**              | <code>string</code> | Billing period of the discount, specified in ISO 8601 format.                                    |
| **`periodUnit`**          | <code>string</code> | Unit for the billing period of the discount, can be DAY, WEEK, MONTH or YEAR.                    |
| **`periodNumberOfUnits`** | <code>number</code> | Number of units for the billing period of the discount.                                          |


#### PurchasesStoreProductDiscount

Contains information about a discount offer for a product

| Prop                      | Type                | Description                                                                                      |
| ------------------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| **`identifier`**          | <code>string</code> | Identifier of the discount.                                                                      |
| **`price`**               | <code>number</code> | <a href="#price">Price</a> in the local currency.                                                |
| **`priceString`**         | <code>string</code> | Formatted price, including its currency sign, such as €3.99.                                     |
| **`cycles`**              | <code>number</code> | Number of subscription billing periods for which the user will be given the discount, such as 3. |
| **`period`**              | <code>string</code> | Billing period of the discount, specified in ISO 8601 format.                                    |
| **`periodUnit`**          | <code>string</code> | Unit for the billing period of the discount, can be DAY, WEEK, MONTH or YEAR.                    |
| **`periodNumberOfUnits`** | <code>number</code> | Number of units for the billing period of the discount.                                          |


#### SubscriptionOption

Contains all details associated with a SubscriptionOption
Used only for Google

| Prop                              | Type                                                                                  | Description                                                                                                                                                                                                                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`id`**                          | <code>string</code>                                                                   | Identifier of the subscription option If this <a href="#subscriptionoption">SubscriptionOption</a> represents a base plan, this will be the basePlanId. If it represents an offer, it will be basePlanId:offerId                                                                                                                           |
| **`storeProductId`**              | <code>string</code>                                                                   | Identifier of the StoreProduct associated with this SubscriptionOption This will be subId:basePlanId                                                                                                                                                                                                                                       |
| **`productId`**                   | <code>string</code>                                                                   | Identifier of the subscription associated with this SubscriptionOption This will be subId                                                                                                                                                                                                                                                  |
| **`pricingPhases`**               | <code>PricingPhase[]</code>                                                           | Pricing phases defining a user's payment plan for the product over time.                                                                                                                                                                                                                                                                   |
| **`tags`**                        | <code>string[]</code>                                                                 | Tags defined on the base plan or offer. Empty for Amazon.                                                                                                                                                                                                                                                                                  |
| **`isBasePlan`**                  | <code>boolean</code>                                                                  | True if this <a href="#subscriptionoption">SubscriptionOption</a> represents a subscription base plan (rather than an offer).                                                                                                                                                                                                              |
| **`billingPeriod`**               | <code><a href="#period">Period</a> \| null</code>                                     | The subscription period of fullPricePhase (after free and intro trials).                                                                                                                                                                                                                                                                   |
| **`isPrepaid`**                   | <code>boolean</code>                                                                  | True if the subscription is pre-paid.                                                                                                                                                                                                                                                                                                      |
| **`fullPricePhase`**              | <code><a href="#pricingphase">PricingPhase</a> \| null</code>                         | The full price <a href="#pricingphase">PricingPhase</a> of the subscription. Looks for the last price phase of the <a href="#subscriptionoption">SubscriptionOption</a>.                                                                                                                                                                   |
| **`freePhase`**                   | <code><a href="#pricingphase">PricingPhase</a> \| null</code>                         | The free trial <a href="#pricingphase">PricingPhase</a> of the subscription. Looks for the first pricing phase of the <a href="#subscriptionoption">SubscriptionOption</a> where amountMicros is 0. There can be a freeTrialPhase and an introductoryPhase in the same <a href="#subscriptionoption">SubscriptionOption</a>.               |
| **`introPhase`**                  | <code><a href="#pricingphase">PricingPhase</a> \| null</code>                         | The intro trial <a href="#pricingphase">PricingPhase</a> of the subscription. Looks for the first pricing phase of the <a href="#subscriptionoption">SubscriptionOption</a> where amountMicros is greater than 0. There can be a freeTrialPhase and an introductoryPhase in the same <a href="#subscriptionoption">SubscriptionOption</a>. |
| **`presentedOfferingIdentifier`** | <code>string \| null</code>                                                           | Offering identifier the subscription option was presented from                                                                                                                                                                                                                                                                             |
| **`presentedOfferingContext`**    | <code><a href="#presentedofferingcontext">PresentedOfferingContext</a> \| null</code> | Offering context this package belongs to. Null if not using offerings or if fetched directly from store via getProducts.                                                                                                                                                                                                                   |
| **`installmentsInfo`**            | <code><a href="#installmentsinfo">InstallmentsInfo</a> \| null</code>                 | For installment subscriptions, the details of the installment plan the customer commits to. Null for non-installment subscriptions. Installment plans are only available for Google Play subscriptions.                                                                                                                                    |


#### PricingPhase

Contains all the details associated with a <a href="#pricingphase">PricingPhase</a>

| Prop                    | Type                                                                      | Description                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **`billingPeriod`**     | <code><a href="#period">Period</a></code>                                 | Billing period for which the <a href="#pricingphase">PricingPhase</a> applies                                         |
| **`recurrenceMode`**    | <code><a href="#recurrence_mode">RECURRENCE_MODE</a> \| null</code>       | Recurrence mode of the <a href="#pricingphase">PricingPhase</a>                                                       |
| **`billingCycleCount`** | <code>number \| null</code>                                               | Number of cycles for which the pricing phase applies. Null for infiniteRecurring or finiteRecurring recurrence modes. |
| **`price`**             | <code><a href="#price">Price</a></code>                                   | <a href="#price">Price</a> of the <a href="#pricingphase">PricingPhase</a>                                            |
| **`offerPaymentMode`**  | <code><a href="#offer_payment_mode">OFFER_PAYMENT_MODE</a> \| null</code> | Indicates how the pricing phase is charged for finiteRecurring pricing phases                                         |


#### Period

Contains all the details associated with a <a href="#period">Period</a>

| Prop          | Type                                                | Description                                                                                                                                                                       |
| ------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`unit`**    | <code><a href="#period_unit">PERIOD_UNIT</a></code> | The number of period units: day, week, month, year, unknown                                                                                                                       |
| **`value`**   | <code>number</code>                                 | The increment of time that a subscription period is specified in                                                                                                                  |
| **`iso8601`** | <code>string</code>                                 | Specified in ISO 8601 format. For example, P1W equates to one week, P1M equates to one month, P3M equates to three months, P6M equates to six months, and P1Y equates to one year |


#### Price

Contains all the details associated with a <a href="#price">Price</a>

| Prop               | Type                | Description                                                                                                                                                                                                                                              |
| ------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`formatted`**    | <code>string</code> | Formatted price of the item, including its currency sign. For example $3.00                                                                                                                                                                              |
| **`amountMicros`** | <code>number</code> | <a href="#price">Price</a> in micro-units, where 1,000,000 micro-units equal one unit of the currency. For example, if price is "€7.99", price_amount_micros is 7,990,000. This value represents the localized, rounded price for a particular currency. |
| **`currencyCode`** | <code>string</code> | Returns ISO 4217 currency code for price and original price. For example, if price is specified in British pounds sterling, price_currency_code is "GBP". If currency code cannot be determined, currency symbol is returned.                            |


#### PresentedOfferingContext

Contains data about the context in which an offering was presented.

| Prop                      | Type                                                                                                    | Description                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **`offeringIdentifier`**  | <code>string</code>                                                                                     | The identifier of the offering used to obtain this object.  |
| **`placementIdentifier`** | <code>string \| null</code>                                                                             | The identifier of the placement used to obtain this object. |
| **`targetingContext`**    | <code><a href="#presentedofferingtargetingcontext">PresentedOfferingTargetingContext</a> \| null</code> | The revision of the targeting used to obtain this object.   |


#### PresentedOfferingTargetingContext

Contains data about the context in which an offering was presented.

| Prop           | Type                | Description                                                |
| -------------- | ------------------- | ---------------------------------------------------------- |
| **`revision`** | <code>number</code> | The revision of the targeting used to obtain this object.  |
| **`ruleId`**   | <code>string</code> | The rule id from the targeting used to obtain this object. |


#### InstallmentsInfo

Type containing information of installment subscriptions.
Supported in Google Play (via <a href="#subscriptionoption">SubscriptionOption</a>) and iOS (via <a href="#purchasesstoreproduct">PurchasesStoreProduct</a>).

| Prop                                 | Type                                                                    | Description                                                                                                                                                    |
| ------------------------------------ | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`commitmentPaymentsCount`**        | <code>number</code>                                                     | Number of payments the customer commits to in order to purchase the subscription.                                                                              |
| **`renewalCommitmentPaymentsCount`** | <code>number</code>                                                     | After the commitment payments are complete, the number of payments the user commits to upon a renewal. On iOS this is always equal to commitmentPaymentsCount. |
| **`commitmentInstallmentPeriod`**    | <code>string \| null</code>                                             | Duration of each installment, specified in ISO 8601 format. For example, P1M equates to one month. iOS only. Null on Android.                                  |
| **`installmentBillingPrice`**        | <code>number \| null</code>                                             | <a href="#price">Price</a> charged for each installment billing period. iOS only. Null on Android.                                                             |
| **`installmentBillingPriceString`**  | <code>string \| null</code>                                             | Formatted price charged for each installment billing period, including its currency sign. iOS only. Null on Android.                                           |
| **`commitmentTotalPeriod`**          | <code>string \| null</code>                                             | Total duration of the customer's installment commitment, specified in ISO 8601 format. iOS only. Null on Android.                                              |
| **`commitmentTotalPrice`**           | <code>number \| null</code>                                             | Total price the customer commits to paying across all installments. iOS only. Null on Android.                                                                 |
| **`commitmentTotalPriceString`**     | <code>string \| null</code>                                             | Formatted total price the customer commits to paying across all installments, including its currency sign. iOS only. Null on Android.                          |
| **`billingPlanType`**                | <code><a href="#billing_plan_type">BILLING_PLAN_TYPE</a> \| null</code> | The billing plan used for the installments. iOS only. Null on Android.                                                                                         |


#### GetProductOptions

| Prop                     | Type                                                          | Description                                                                                                           |
| ------------------------ | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **`productIdentifiers`** | <code>string[]</code>                                         | Array of product identifiers to obtain                                                                                |
| **`type`**               | <code><a href="#product_category">PRODUCT_CATEGORY</a></code> | Optional type of products to fetch, can be SUBSCRIPTION or NON_SUBSCRIPTION. SUBSCRIPTION by default. Ignored in iOS. |


#### PurchaseStoreProductOptions

| Prop                            | Type                                                                                | Description                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`product`**                   | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code>             | The product you want to purchase                                                                                                                                                                                                                                                                                                                      |
| **`googleProductChangeInfo`**   | <code><a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> \| null</code> | Android only. Optional <a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional prorationMode. If both googleProductChangeInfo and storeProductChangeInfo are provided, storeProductChangeInfo is used and googleProductChangeInfo is ignored.                    |
| **`storeProductChangeInfo`**    | <code><a href="#storeproductchangeinfo">StoreProductChangeInfo</a> \| null</code>   | Android only. Optional <a href="#storeproductchangeinfo">StoreProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional replacementMode.                                                                                                                                                                    |
| **`googleIsPersonalizedPrice`** | <code>boolean \| null</code>                                                        | Android and Google only. Optional boolean indicates personalized pricing on products available for purchase in the EU. For compliance with EU regulations. User will see "This price has been customized for you" in the purchase dialog when true. See https://developer.android.com/google/play/billing/integrate#personalized-price for more info. |


#### GoogleProductChangeInfo

Holds the information used when upgrading from another sku. For Android use only.

| Prop                       | Type                                                      | Description                                                  |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| **`oldProductIdentifier`** | <code>string</code>                                       | The old product identifier to upgrade from.                  |
| **`prorationMode`**        | <code><a href="#proration_mode">PRORATION_MODE</a></code> | The [PRORATION_MODE] to use when upgrading the given oldSKU. |


#### StoreProductChangeInfo

Holds the information used when upgrading from another sku. For use on the Play <a href="#store">Store</a> and Galaxy <a href="#store">Store</a> on Android only.

| Prop                       | Type                                                                      | Description                                                          |
| -------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **`oldProductIdentifier`** | <code>string</code>                                                       | The old product identifier to upgrade from.                          |
| **`replacementMode`**      | <code><a href="#store_replacement_mode">STORE_REPLACEMENT_MODE</a></code> | The [STORE_REPLACEMENT_MODE] to use when upgrading the given oldSKU. |


#### PurchaseDiscountedProductOptions

| Prop           | Type                                                                            | Description                                                                          |
| -------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **`product`**  | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code>         | The product you want to purchase                                                     |
| **`discount`** | <code><a href="#purchasespromotionaloffer">PurchasesPromotionalOffer</a></code> | Discount to apply to this package. Retrieve this discount using getPromotionalOffer. |


#### PurchasesPromotionalOffer

Holds the information about a PromotionalOffer in Apple's App <a href="#store">Store</a>.

| Prop                | Type                |
| ------------------- | ------------------- |
| **`identifier`**    | <code>string</code> |
| **`keyIdentifier`** | <code>string</code> |
| **`nonce`**         | <code>string</code> |
| **`signature`**     | <code>string</code> |
| **`timestamp`**     | <code>number</code> |


#### PurchasePackageOptions

| Prop                            | Type                                                                                | Description                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`aPackage`**                  | <code><a href="#purchasespackage">PurchasesPackage</a></code>                       | The Package you wish to purchase. You can get the Packages by calling getOfferings                                                                                                                                                                                                                                                                    |
| **`googleProductChangeInfo`**   | <code><a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> \| null</code> | Android only. Optional <a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional prorationMode. If both googleProductChangeInfo and storeProductChangeInfo are provided, storeProductChangeInfo is used and googleProductChangeInfo is ignored.                    |
| **`storeProductChangeInfo`**    | <code><a href="#storeproductchangeinfo">StoreProductChangeInfo</a> \| null</code>   | Android only. Optional <a href="#storeproductchangeinfo">StoreProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional replacementMode.                                                                                                                                                                    |
| **`googleIsPersonalizedPrice`** | <code>boolean \| null</code>                                                        | Android and Google only. Optional boolean indicates personalized pricing on products available for purchase in the EU. For compliance with EU regulations. User will see "This price has been customized for you" in the purchase dialog when true. See https://developer.android.com/google/play/billing/integrate#personalized-price for more info. |


#### PurchaseSubscriptionOptionOptions

| Prop                            | Type                                                                                | Description                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`subscriptionOption`**        | <code><a href="#subscriptionoption">SubscriptionOption</a></code>                   | The <a href="#subscriptionoption">SubscriptionOption</a> you wish to purchase. You can get the <a href="#subscriptionoption">SubscriptionOption</a> from StoreProducts by calling getOfferings                                                                                                                                                        |
| **`googleProductChangeInfo`**   | <code><a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> \| null</code> | Android only. Optional <a href="#googleproductchangeinfo">GoogleProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional prorationMode. If both googleProductChangeInfo and storeProductChangeInfo are provided, storeProductChangeInfo is used and googleProductChangeInfo is ignored.                    |
| **`storeProductChangeInfo`**    | <code><a href="#storeproductchangeinfo">StoreProductChangeInfo</a> \| null</code>   | Android only. Optional <a href="#storeproductchangeinfo">StoreProductChangeInfo</a> you wish to upgrade from containing the oldProductIdentifier and the optional replacementMode.                                                                                                                                                                    |
| **`googleIsPersonalizedPrice`** | <code>boolean \| null</code>                                                        | Android and Google only. Optional boolean indicates personalized pricing on products available for purchase in the EU. For compliance with EU regulations. User will see "This price has been customized for you" in the purchase dialog when true. See https://developer.android.com/google/play/billing/integrate#personalized-price for more info. |


#### PurchaseDiscountedPackageOptions

| Prop           | Type                                                                            | Description                                                                          |
| -------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **`aPackage`** | <code><a href="#purchasespackage">PurchasesPackage</a></code>                   | The Package you wish to purchase. You can get the Packages by calling getOfferings   |
| **`discount`** | <code><a href="#purchasespromotionaloffer">PurchasesPromotionalOffer</a></code> | Discount to apply to this package. Retrieve this discount using getPromotionalOffer. |


#### Storefront

Contains the information about the current store account.

| Prop              | Type                | Description                                |
| ----------------- | ------------------- | ------------------------------------------ |
| **`countryCode`** | <code>string</code> | Country code of the current store account. |


#### LogInResult

Holds the logIn result

| Prop               | Type                                                  | Description                                                                        |
| ------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **`customerInfo`** | <code><a href="#customerinfo">CustomerInfo</a></code> | The Customer Info for the user.                                                    |
| **`created`**      | <code>boolean</code>                                  | True if the call resulted in a new user getting created in the RevenueCat backend. |


#### SyncObserverModeAmazonPurchaseOptions

| Prop                  | Type                        | Description                                                                     |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------- |
| **`productID`**       | <code>string</code>         | Product ID associated to the purchase.                                          |
| **`receiptID`**       | <code>string</code>         | ReceiptId that represents the Amazon purchase.                                  |
| **`amazonUserID`**    | <code>string</code>         | Amazon's userID. This parameter will be ignored when syncing a Google purchase. |
| **`isoCurrencyCode`** | <code>string \| null</code> | Product's currency code in ISO 4217 format.                                     |
| **`price`**           | <code>number \| null</code> | Product's price.                                                                |


#### SyncAmazonPurchaseOptions

| Prop                  | Type                        | Description                                                                                                                                                   |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`productID`**       | <code>string</code>         | Product ID associated to the purchase.                                                                                                                        |
| **`receiptID`**       | <code>string</code>         | ReceiptId that represents the Amazon purchase.                                                                                                                |
| **`amazonUserID`**    | <code>string</code>         | Amazon's userID. This parameter will be ignored when syncing a Google purchase.                                                                               |
| **`isoCurrencyCode`** | <code>string \| null</code> | Product's currency code in ISO 4217 format.                                                                                                                   |
| **`price`**           | <code>number \| null</code> | Product's price.                                                                                                                                              |
| **`purchaseTime`**    | <code>number</code>         | Time the product was purchased, in milliseconds since the epoch. Can be obtained from Amazon's PurchaseResponse &gt; Receipt &gt; purchaseTime. Android only. |


#### IntroEligibility

Holds the introductory price status

| Prop              | Type                                                                          | Description                               |
| ----------------- | ----------------------------------------------------------------------------- | ----------------------------------------- |
| **`status`**      | <code><a href="#intro_eligibility_status">INTRO_ELIGIBILITY_STATUS</a></code> | The introductory price eligibility status |
| **`description`** | <code>string</code>                                                           | Description of the status                 |


#### GetPromotionalOfferOptions

| Prop           | Type                                                                                    | Description                                                                                               |
| -------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **`product`**  | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code>                 | The <a href="#purchasesstoreproduct">`PurchasesStoreProduct`</a> the user intends to purchase.            |
| **`discount`** | <code><a href="#purchasesstoreproductdiscount">PurchasesStoreProductDiscount</a></code> | The <a href="#purchasesstoreproductdiscount">`PurchasesStoreProductDiscount`</a> to apply to the product. |


#### PurchasesWinBackOffer

Holds the information about a Win-Back Offer in Apple's App <a href="#store">Store</a>.


#### GetEligibleWinBackOffersForProductOptions

| Prop          | Type                                                                    | Description                                                |
| ------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------- |
| **`product`** | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code> | The product you want to fetch eligible win-back offers for |


#### GetEligibleWinBackOffersForPackageOptions

| Prop           | Type                                                          | Description                                                |
| -------------- | ------------------------------------------------------------- | ---------------------------------------------------------- |
| **`aPackage`** | <code><a href="#purchasespackage">PurchasesPackage</a></code> | The package you want to fetch eligible win-back offers for |


#### PurchaseProductWithWinBackOfferOptions

| Prop               | Type                                                                    | Description                                                                                       |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **`product`**      | <code><a href="#purchasesstoreproduct">PurchasesStoreProduct</a></code> | The product you want to purchase                                                                  |
| **`winBackOffer`** | <code><a href="#purchaseswinbackoffer">PurchasesWinBackOffer</a></code> | Win-back offer to apply to this purchase. Retrieve this using getEligibleWinBackOffersForProduct. |


#### PurchasePackageWithWinBackOfferOptions

| Prop               | Type                                                                    | Description                                                                                       |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **`aPackage`**     | <code><a href="#purchasespackage">PurchasesPackage</a></code>           | The package you want to purchase                                                                  |
| **`winBackOffer`** | <code><a href="#purchaseswinbackoffer">PurchasesWinBackOffer</a></code> | Win-back offer to apply to this purchase. Retrieve this using getEligibleWinBackOffersForPackage. |


#### TrackCustomPaywallImpressionOptions

Options for tracking a custom paywall impression.

| Prop             | Type                                                                    | Description                                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`paywallId`**  | <code>string \| null</code>                                             | The identifier of the paywall that was shown.                                                                                                                            |
| **`offering`**   | <code><a href="#purchasesoffering">PurchasesOffering</a> \| null</code> | The offering associated with the custom paywall. Pass the offering object so RevenueCat can track placement and targeting context for placement-resolved offerings.      |
| **`offeringId`** | <code>string \| null</code>                                             | Deprecated. Pass `offering` instead so RevenueCat can track placement and targeting context. An optional identifier for the offering associated with the custom paywall. |


### Type Aliases


#### PurchasesAreCompletedBy

Allows you to specify whether you want RevenueCat to complete your app's purchases
or if your app will do so.

You can configure RevenueCat to complete your purchases like so:
```typescript
Purchases.configure({
 apiKey: "123",
 purchasesAreCompletedBy: PURCHASES_ARE_COMPLETED_BY.REVENUECAT,
});
```

You can specify that purchase are completed by your app like so:
```typescript
Purchases.configure({
 apiKey: "123",
 purchasesAreCompletedBy: {
   type: PURCHASES_ARE_COMPLETED_BY.MY_APP,
   storeKitVersion: <a href="#storekit_version">STOREKIT_VERSION</a>.STOREKIT_1
 },
});
```

<code><a href="#purchases_are_completed_by_type">PURCHASES_ARE_COMPLETED_BY_TYPE.REVENUECAT</a> | <a href="#purchasesarecompletedbymyapp">PurchasesAreCompletedByMyApp</a></code>


#### PurchasesAreCompletedByMyApp

Configuration option that specifies that your app will complete purchases.

<code>{ type: <a href="#purchases_are_completed_by_type">PURCHASES_ARE_COMPLETED_BY_TYPE.MY_APP</a>; /** * The version of StoreKit that your app is using to make purchases. This value is ignored * on Android, so if your app is Android-only, you may provide any value. */ storeKitVersion: <a href="#storekit_version">STOREKIT_VERSION</a>; }</code>


#### WebPurchaseRedemption

An object containing the redemption link to be redeemed.

<code>{ /** * The redemption link to be redeemed. */ redemptionLink: string; }</code>


#### WebPurchaseRedemptionResult

The result of a redemption attempt.

<code>{ result: <a href="#webpurchaseredemptionresulttype">WebPurchaseRedemptionResultType.SUCCESS</a>; customerInfo: <a href="#customerinfo">CustomerInfo</a>; } | { result: <a href="#webpurchaseredemptionresulttype">WebPurchaseRedemptionResultType.ERROR</a>; error: <a href="#purchaseserror">PurchasesError</a>; } | { result: <a href="#webpurchaseredemptionresulttype">WebPurchaseRedemptionResultType.PURCHASE_BELONGS_TO_OTHER_USER</a>; } | { result: <a href="#webpurchaseredemptionresulttype">WebPurchaseRedemptionResultType.INVALID_TOKEN</a>; } | { result: <a href="#webpurchaseredemptionresulttype">WebPurchaseRedemptionResultType.EXPIRED</a>; obfuscatedEmail: string; }</code>


#### PeriodType

The supported period types for an entitlement.

<code>"NORMAL" | "INTRO" | "TRIAL" | "PREPAID"</code>


#### Store

The supported stores for purchases.

<code>"PLAY_STORE" | "APP_STORE" | "STRIPE" | "MAC_APP_STORE" | "PROMOTIONAL" | "AMAZON" | "RC_BILLING" | "EXTERNAL" | "PADDLE" | "TEST_STORE" | "GALAXY" | "ROKU" | "PAYPAL" | "UNKNOWN_STORE"</code>


#### OwnershipType

The supported ownership types for an entitlement.

<code>"PURCHASED" | "FAMILY_SHARED" | "ASSIGNED" | "UNKNOWN"</code>


#### CustomerInfoUpdateListener

Listener used on updated customer info

<code>(customerInfo: <a href="#customerinfo">CustomerInfo</a>): void</code>


#### PurchasesCallbackId

<code>string</code>


#### ShouldPurchasePromoProductListener

Listener used to determine if a user should be able to purchase a promo product.

<code>(deferredPurchase: () =&gt; Promise&lt;<a href="#makepurchaseresult">MakePurchaseResult</a>&gt;): void</code>


#### MakePurchaseResult

Result of a successful purchase

<code>{ /** * The product identifier of the purchased product */ productIdentifier: string; /** * The Customer Info for the user. */ customerInfo: <a href="#customerinfo">CustomerInfo</a>; /** * The transaction object for the purchase */ transaction: <a href="#purchasesstoretransaction">PurchasesStoreTransaction</a>; }</code>


#### LogHandler

Listener used to receive log messages from the SDK.

<code>(logLevel: <a href="#log_level">LOG_LEVEL</a>, message: string): void</code>


### Enums


#### PURCHASES_ARE_COMPLETED_BY_TYPE

| Members          | Value                     | Description                                                                                                                                                                                                                                                                                                                                |
| ---------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`MY_APP`**     | <code>"MY_APP"</code>     | RevenueCat will **not** automatically acknowledge any purchases. You will have to do so manually. **Note:** failing to acknowledge a purchase within 3 days will lead to Google Play automatically issuing a refund to the user. For more info, see [revenuecat.com](https://docs.revenuecat.com/docs/observer-mode#option-2-client-side). |
| **`REVENUECAT`** | <code>"REVENUECAT"</code> | RevenueCat will automatically acknowledge verified purchases. No action is required by you.                                                                                                                                                                                                                                                |


#### STOREKIT_VERSION

| Members          | Value                     | Description                                                                                                                                                                                                                                                    |
| ---------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`STOREKIT_1`** | <code>"STOREKIT_1"</code> | Always use StoreKit 1.                                                                                                                                                                                                                                         |
| **`STOREKIT_2`** | <code>"STOREKIT_2"</code> | Always use StoreKit 2 (StoreKit 1 will be used if StoreKit 2 is not available in the current device.) - Warning: Make sure you have an In-App Purchase Key configured in your app. Please see https://rev.cat/in-app-purchase-key-configuration for more info. |
| **`DEFAULT`**    | <code>"DEFAULT"</code>    | Let RevenueCat use the most appropriate version of StoreKit                                                                                                                                                                                                    |


#### ENTITLEMENT_VERIFICATION_MODE

| Members             | Value                        | Description                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`DISABLED`**      | <code>"DISABLED"</code>      | The SDK will not perform any entitlement verification.                                                                                                                                                                                                                                                                                                                                                                              |
| **`INFORMATIONAL`** | <code>"INFORMATIONAL"</code> | Enable entitlement verification. If verification fails, this will be indicated with [VerificationResult.FAILED] in the [EntitlementInfos.verification] and [EntitlementInfo.verification] properties but parsing will not fail (i.e. Entitlements will still be granted). This can be useful if you want to handle verification failures to display an error/warning to the user or to track this situation but still grant access. |


#### DEVICE_IDENTIFIER_COLLECTION_MODE

| Members           | Value                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`AUTOMATIC`**   | <code>"AUTOMATIC"</code>   | When setting the identifier for an attribution network, for example with `Purchases.setAdjustID` or `Purchases.setAppsflyerID`, the SDK also collects device identifiers like the IDFA, IDFV, Android advertising ID or IP, if available, and sends them to RevenueCat. Some attribution networks need them to attribute installs and re-installs. On iOS, the SDK also sends the IDFV in the `X-Apple-Device-Identifier` header of its requests. This is the default. |
| **`FUNCTIONAL`**  | <code>"FUNCTIONAL"</code>  | iOS only: the SDK only sends the IDFV in the `X-Apple-Device-Identifier` header of its requests, and only collects device identifiers when calling `Purchases.collectDeviceIdentifiers`. Same as `MANUAL_ONLY` on Android.                                                                                                                                                                                                                                             |
| **`MANUAL_ONLY`** | <code>"MANUAL_ONLY"</code> | The SDK sends no device identifiers on its own, and only collects them when calling `Purchases.collectDeviceIdentifiers`. On iOS, StoreKit 1 purchases made with a StoreKit Configuration file fail in this mode: RevenueCat needs the `X-Apple-Device-Identifier` header to validate those receipts. Use `FUNCTIONAL` to keep sending it.                                                                                                                             |


#### WebPurchaseRedemptionResultType

| Members                              | Value                                         | Description                                                                                  |
| ------------------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **`SUCCESS`**                        | <code>"SUCCESS"</code>                        | The redemption was successful.                                                               |
| **`ERROR`**                          | <code>"ERROR"</code>                          | The redemption failed.                                                                       |
| **`PURCHASE_BELONGS_TO_OTHER_USER`** | <code>"PURCHASE_BELONGS_TO_OTHER_USER"</code> | The purchase associated to the link belongs to another user.                                 |
| **`INVALID_TOKEN`**                  | <code>"INVALID_TOKEN"</code>                  | The token is invalid.                                                                        |
| **`EXPIRED`**                        | <code>"EXPIRED"</code>                        | The token has expired. A new Redemption Link will be sent to the email used during purchase. |


#### VERIFICATION_RESULT

| Members                  | Value                             | Description                                                                                                                                       |
| ------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`NOT_REQUESTED`**      | <code>"NOT_REQUESTED"</code>      | No verification was done. This value is returned when verification is not enabled in <a href="#purchasesconfiguration">PurchasesConfiguration</a> |
| **`VERIFIED`**           | <code>"VERIFIED"</code>           | Verification with our server was performed successfully.                                                                                          |
| **`FAILED`**             | <code>"FAILED"</code>             | Verification failed, possibly due to a MiTM attack.                                                                                               |
| **`VERIFIED_ON_DEVICE`** | <code>"VERIFIED_ON_DEVICE"</code> | Verification was performed on device.                                                                                                             |


#### PURCHASES_ERROR_CODE

| Members                                                             | Value             |
| ------------------------------------------------------------------- | ----------------- |
| **`UNKNOWN_ERROR`**                                                 | <code>"0"</code>  |
| **`PURCHASE_CANCELLED_ERROR`**                                      | <code>"1"</code>  |
| **`STORE_PROBLEM_ERROR`**                                           | <code>"2"</code>  |
| **`PURCHASE_NOT_ALLOWED_ERROR`**                                    | <code>"3"</code>  |
| **`PURCHASE_INVALID_ERROR`**                                        | <code>"4"</code>  |
| **`PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR`**                      | <code>"5"</code>  |
| **`PRODUCT_ALREADY_PURCHASED_ERROR`**                               | <code>"6"</code>  |
| **`RECEIPT_ALREADY_IN_USE_ERROR`**                                  | <code>"7"</code>  |
| **`INVALID_RECEIPT_ERROR`**                                         | <code>"8"</code>  |
| **`MISSING_RECEIPT_FILE_ERROR`**                                    | <code>"9"</code>  |
| **`NETWORK_ERROR`**                                                 | <code>"10"</code> |
| **`INVALID_CREDENTIALS_ERROR`**                                     | <code>"11"</code> |
| **`UNEXPECTED_BACKEND_RESPONSE_ERROR`**                             | <code>"12"</code> |
| **`RECEIPT_IN_USE_BY_OTHER_SUBSCRIBER_ERROR`**                      | <code>"13"</code> |
| **`INVALID_APP_USER_ID_ERROR`**                                     | <code>"14"</code> |
| **`OPERATION_ALREADY_IN_PROGRESS_ERROR`**                           | <code>"15"</code> |
| **`UNKNOWN_BACKEND_ERROR`**                                         | <code>"16"</code> |
| **`INVALID_APPLE_SUBSCRIPTION_KEY_ERROR`**                          | <code>"17"</code> |
| **`INELIGIBLE_ERROR`**                                              | <code>"18"</code> |
| **`INSUFFICIENT_PERMISSIONS_ERROR`**                                | <code>"19"</code> |
| **`PAYMENT_PENDING_ERROR`**                                         | <code>"20"</code> |
| **`INVALID_SUBSCRIBER_ATTRIBUTES_ERROR`**                           | <code>"21"</code> |
| **`LOG_OUT_ANONYMOUS_USER_ERROR`**                                  | <code>"22"</code> |
| **`CONFIGURATION_ERROR`**                                           | <code>"23"</code> |
| **`UNSUPPORTED_ERROR`**                                             | <code>"24"</code> |
| **`EMPTY_SUBSCRIBER_ATTRIBUTES_ERROR`**                             | <code>"25"</code> |
| **`PRODUCT_DISCOUNT_MISSING_IDENTIFIER_ERROR`**                     | <code>"26"</code> |
| **`PRODUCT_DISCOUNT_MISSING_SUBSCRIPTION_GROUP_IDENTIFIER_ERROR`**  | <code>"28"</code> |
| **`CUSTOMER_INFO_ERROR`**                                           | <code>"29"</code> |
| **`SYSTEM_INFO_ERROR`**                                             | <code>"30"</code> |
| **`BEGIN_REFUND_REQUEST_ERROR`**                                    | <code>"31"</code> |
| **`PRODUCT_REQUEST_TIMED_OUT_ERROR`**                               | <code>"32"</code> |
| **`API_ENDPOINT_BLOCKED`**                                          | <code>"33"</code> |
| **`INVALID_PROMOTIONAL_OFFER_ERROR`**                               | <code>"34"</code> |
| **`OFFLINE_CONNECTION_ERROR`**                                      | <code>"35"</code> |
| **`FEATURE_NOT_AVAILABLE_IN_CUSTOM_ENTITLEMENTS_COMPUTATION_MODE`** | <code>"36"</code> |
| **`SIGNATURE_VERIFICATION_ERROR`**                                  | <code>"37"</code> |
| **`FEATURE_NOT_SUPPORTED_WITH_STORE_KIT_1`**                        | <code>"38"</code> |
| **`INVALID_WEB_PURCHASE_TOKEN`**                                    | <code>"39"</code> |
| **`PURCHASE_BELONGS_TO_OTHER_USER`**                                | <code>"40"</code> |
| **`EXPIRED_WEB_PURCHASE_TOKEN`**                                    | <code>"41"</code> |
| **`TEST_STORE_SIMULATED_PURCHASE_ERROR`**                           | <code>"42"</code> |
| **`ITEM_NOT_PURCHASED_ERROR`**                                      | <code>"43"</code> |


#### PACKAGE_TYPE

| Members           | Value                      | Description                                                      |
| ----------------- | -------------------------- | ---------------------------------------------------------------- |
| **`UNKNOWN`**     | <code>"UNKNOWN"</code>     | A package that was defined with a custom identifier.             |
| **`CUSTOM`**      | <code>"CUSTOM"</code>      | A package that was defined with a custom identifier.             |
| **`LIFETIME`**    | <code>"LIFETIME"</code>    | A package configured with the predefined lifetime identifier.    |
| **`ANNUAL`**      | <code>"ANNUAL"</code>      | A package configured with the predefined annual identifier.      |
| **`SIX_MONTH`**   | <code>"SIX_MONTH"</code>   | A package configured with the predefined six month identifier.   |
| **`THREE_MONTH`** | <code>"THREE_MONTH"</code> | A package configured with the predefined three month identifier. |
| **`TWO_MONTH`**   | <code>"TWO_MONTH"</code>   | A package configured with the predefined two month identifier.   |
| **`MONTHLY`**     | <code>"MONTHLY"</code>     | A package configured with the predefined monthly identifier.     |
| **`WEEKLY`**      | <code>"WEEKLY"</code>      | A package configured with the predefined weekly identifier.      |


#### PRODUCT_CATEGORY

| Members                | Value                           | Description                             |
| ---------------------- | ------------------------------- | --------------------------------------- |
| **`NON_SUBSCRIPTION`** | <code>"NON_SUBSCRIPTION"</code> | A type of product for non-subscription. |
| **`SUBSCRIPTION`**     | <code>"SUBSCRIPTION"</code>     | A type of product for subscriptions.    |
| **`UNKNOWN`**          | <code>"UNKNOWN"</code>          | A type of product for unknowns.         |


#### PRODUCT_TYPE

| Members                           | Value                                      | Description                                                                                  |
| --------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **`CONSUMABLE`**                  | <code>"CONSUMABLE"</code>                  | A consumable in-app purchase.                                                                |
| **`NON_CONSUMABLE`**              | <code>"NON_CONSUMABLE"</code>              | A non-consumable in-app purchase. Only applies to Apple <a href="#store">Store</a> products. |
| **`NON_RENEWABLE_SUBSCRIPTION`**  | <code>"NON_RENEWABLE_SUBSCRIPTION"</code>  | A non-renewing subscription. Only applies to Apple <a href="#store">Store</a> products.      |
| **`AUTO_RENEWABLE_SUBSCRIPTION`** | <code>"AUTO_RENEWABLE_SUBSCRIPTION"</code> | An auto-renewable subscription.                                                              |
| **`PREPAID_SUBSCRIPTION`**        | <code>"PREPAID_SUBSCRIPTION"</code>        | A subscription that is pre-paid. Only applies to Google Play products.                       |
| **`UNKNOWN`**                     | <code>"UNKNOWN"</code>                     | Unable to determine product type.                                                            |


#### PERIOD_UNIT

| Members       | Value                  |
| ------------- | ---------------------- |
| **`DAY`**     | <code>"DAY"</code>     |
| **`WEEK`**    | <code>"WEEK"</code>    |
| **`MONTH`**   | <code>"MONTH"</code>   |
| **`YEAR`**    | <code>"YEAR"</code>    |
| **`UNKNOWN`** | <code>"UNKNOWN"</code> |


#### RECURRENCE_MODE

| Members                  | Value          | Description                                                 |
| ------------------------ | -------------- | ----------------------------------------------------------- |
| **`INFINITE_RECURRING`** | <code>1</code> | Pricing phase repeats infinitely until cancellation         |
| **`FINITE_RECURRING`**   | <code>2</code> | Pricing phase repeats for a fixed number of billing periods |
| **`NON_RECURRING`**      | <code>3</code> | Pricing phase does not repeat                               |


#### OFFER_PAYMENT_MODE

| Members                            | Value                                       | Description                                                           |
| ---------------------------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| **`FREE_TRIAL`**                   | <code>"FREE_TRIAL"</code>                   | Subscribers don't pay until the specified period ends                 |
| **`SINGLE_PAYMENT`**               | <code>"SINGLE_PAYMENT"</code>               | Subscribers pay up front for a specified period                       |
| **`DISCOUNTED_RECURRING_PAYMENT`** | <code>"DISCOUNTED_RECURRING_PAYMENT"</code> | Subscribers pay a discounted amount for a specified number of periods |


#### BILLING_PLAN_TYPE

| Members        | Value                   | Description                                            |
| -------------- | ----------------------- | ------------------------------------------------------ |
| **`UP_FRONT`** | <code>"UP_FRONT"</code> | The customer pays in full when purchasing the product. |
| **`MONTHLY`**  | <code>"MONTHLY"</code>  | The customer pays in monthly installments.             |
| **`UNKNOWN`**  | <code>"UNKNOWN"</code>  | Unable to determine the billing plan type.             |


#### PRORATION_MODE

| Members                                             | Value          | Description                                                                                                                                                                               |
| --------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY`** | <code>0</code> |                                                                                                                                                                                           |
| **`IMMEDIATE_WITH_TIME_PRORATION`**                 | <code>1</code> | Replacement takes effect immediately, and the remaining time will be prorated and credited to the user.                                                                                   |
| **`IMMEDIATE_AND_CHARGE_PRORATED_PRICE`**           | <code>2</code> | Replacement takes effect immediately, and the billing cycle remains the same. The price for the remaining period will be charged. This option is only available for subscription upgrade. |
| **`IMMEDIATE_WITHOUT_PRORATION`**                   | <code>3</code> | Replacement takes effect immediately, and the new price will be charged on next recurrence time. The billing cycle stays the same. This is the current default behavior.                  |
| **`DEFERRED`**                                      | <code>6</code> | Replacement takes effect when the old plan expires, and the new price will be charged at the same time.                                                                                   |
| **`IMMEDIATE_AND_CHARGE_FULL_PRICE`**               | <code>5</code> | Replacement takes effect immediately, and the user is charged full price of new plan and is given a full billing cycle of subscription, plus remaining prorated time from the old plan.   |


#### STORE_REPLACEMENT_MODE

| Members                     | Value                                | Description                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`WITHOUT_PRORATION`**     | <code>"WITHOUT_PRORATION"</code>     | Old subscription is cancelled, and new subscription takes effect immediately. User is charged for the full price of the new subscription on the old subscription's expiration date. This is the default behavior for the Galaxy and Play stores.                                                                                                |
| **`WITH_TIME_PRORATION`**   | <code>"WITH_TIME_PRORATION"</code>   | Replacement takes effect immediately, and the remaining time will be prorated and credited to the user. This is the current default behavior.                                                                                                                                                                                                   |
| **`CHARGE_FULL_PRICE`**     | <code>"CHARGE_FULL_PRICE"</code>     | Replacement takes effect immediately, and the user is charged full price of new plan and is given a full billing cycle of subscription, plus remaining prorated time from the old plan. This mode is not supported by the Galaxy <a href="#store">Store</a>. If it is passed to the Galaxy <a href="#store">Store</a>, an error will be thrown. |
| **`CHARGE_PRORATED_PRICE`** | <code>"CHARGE_PRORATED_PRICE"</code> | Replacement takes effect immediately, and the billing cycle remains the same. The price for the remaining period will be charged. This option is only available for subscription upgrade.                                                                                                                                                       |
| **`DEFERRED`**              | <code>"DEFERRED"</code>              | Replacement takes effect when the old plan expires, and the new price will be charged at the same time.                                                                                                                                                                                                                                         |


#### LOG_LEVEL

| Members       | Value                  |
| ------------- | ---------------------- |
| **`VERBOSE`** | <code>"VERBOSE"</code> |
| **`DEBUG`**   | <code>"DEBUG"</code>   |
| **`INFO`**    | <code>"INFO"</code>    |
| **`WARN`**    | <code>"WARN"</code>    |
| **`ERROR`**   | <code>"ERROR"</code>   |


#### INTRO_ELIGIBILITY_STATUS

| Members                                              | Value          | Description                                                                  |
| ---------------------------------------------------- | -------------- | ---------------------------------------------------------------------------- |
| **`INTRO_ELIGIBILITY_STATUS_UNKNOWN`**               | <code>0</code> | RevenueCat doesn't have enough information to determine eligibility.         |
| **`INTRO_ELIGIBILITY_STATUS_INELIGIBLE`**            | <code>1</code> | The user is not eligible for a free trial or intro pricing for this product. |
| **`INTRO_ELIGIBILITY_STATUS_ELIGIBLE`**              | <code>2</code> | The user is eligible for a free trial or intro pricing for this product.     |
| **`INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS`** | <code>3</code> | There is no free trial or intro pricing for this product.                    |


#### BILLING_FEATURE

| Members                         | Value          | Description                              |
| ------------------------------- | -------------- | ---------------------------------------- |
| **`SUBSCRIPTIONS`**             | <code>0</code> | Purchase/query for subscriptions.        |
| **`SUBSCRIPTIONS_UPDATE`**      | <code>1</code> | Subscriptions update/replace.            |
| **`IN_APP_ITEMS_ON_VR`**        | <code>2</code> | Purchase/query for in-app items on VR.   |
| **`SUBSCRIPTIONS_ON_VR`**       | <code>3</code> | Purchase/query for subscriptions on VR.  |
| **`PRICE_CHANGE_CONFIRMATION`** | <code>4</code> | Launch a price change confirmation flow. |


#### REFUND_REQUEST_STATUS

| Members              | Value          | Description                                                        |
| -------------------- | -------------- | ------------------------------------------------------------------ |
| **`SUCCESS`**        | <code>0</code> | Apple has received the refund request.                             |
| **`USER_CANCELLED`** | <code>1</code> | User canceled submission of the refund request.                    |
| **`ERROR`**          | <code>2</code> | There was an error with the request. See message for more details. |


#### IN_APP_MESSAGE_TYPE

| Members                      | Value          | Description                                                                                                                                 |
| ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **`BILLING_ISSUE`**          | <code>0</code> | In-app messages to indicate there has been a billing issue charging the user.                                                               |
| **`PRICE_INCREASE_CONSENT`** | <code>1</code> | iOS-only. This message will show if you increase the price of a subscription and the user needs to opt-in to the increase.                  |
| **`GENERIC`**                | <code>2</code> | iOS-only. StoreKit generic messages.                                                                                                        |
| **`WIN_BACK_OFFER`**         | <code>3</code> | iOS-only. This message will show if the subscriber is eligible for an iOS win-back offer and will allow the subscriber to redeem the offer. |

</docgen-api>
