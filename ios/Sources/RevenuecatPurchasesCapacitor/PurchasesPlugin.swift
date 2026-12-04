// swiftlint:disable file_length type_body_length

import Foundation
import Capacitor
import PurchasesHybridCommon
import RevenueCat

/**
 * Please read the Capacitor iOS Plugin Development Guide
 * here: https://capacitorjs.com/docs/plugins/ios
 */
@objc(PurchasesPlugin)
public class PurchasesPlugin: CAPPlugin, PurchasesDelegate, CAPBridgedPlugin {
    public let identifier = "PurchasesPlugin" 
    public let jsName = "Purchases" 
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "configure", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getVirtualCurrencies", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "invalidateVirtualCurrenciesCache", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCachedVirtualCurrencies", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "parseAsWebPurchaseRedemption", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "redeemWebPurchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setMockWebResults", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setFinishTransactions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSimulatesAskToBuyInSandbox", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getOfferings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCurrentOfferingForPlacement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncAttributesAndOfferingsIfNeeded", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseStoreProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseDiscountedProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchasePackage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseSubscriptionOption", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseDiscountedPackage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restorePurchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "recordPurchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getAppUserID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getStorefront", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logOut", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLogLevel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCustomerInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncPurchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncObserverModeAmazonPurchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "syncAmazonPurchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enableAdServicesAttributionTokenCollection", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isAnonymous", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkTrialOrIntroductoryPriceEligibility", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getPromotionalOffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getEligibleWinBackOffersForProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getEligibleWinBackOffersForPackage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseProductWithWinBackOffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchasePackageWithWinBackOffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "invalidateCustomerInfoCache", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "presentCodeRedemptionSheet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAttributes", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setEmail", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setPhoneNumber", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setDisplayName", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setPushToken", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setProxyURL", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "collectDeviceIdentifiers", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAdjustID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAppsflyerID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setFBAnonymousID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setMparticleID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCleverTapID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setMixpanelDistinctID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setFirebaseAppInstanceID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setOnesignalID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setOnesignalUserID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSingularDeviceID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAirshipChannelID", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setMediaSource", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCampaign", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAdGroup", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAd", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setKeyword", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCreative", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "canMakePayments", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "beginRefundRequestForActiveEntitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "beginRefundRequestForEntitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "beginRefundRequestForProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showInAppMessages", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isConfigured", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLogHandler", returnType: CAPPluginReturnCallback),
        CAPPluginMethod(name: "addCustomerInfoUpdateListener", returnType: CAPPluginReturnCallback),
        CAPPluginMethod(name: "removeCustomerInfoUpdateListener", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "addShouldPurchasePromoProductListener", returnType: CAPPluginReturnCallback),
        CAPPluginMethod(name: "removeShouldPurchasePromoProductListener", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "makeDeferredPurchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "overridePreferredUILocale", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "trackCustomPaywallImpression", returnType: CAPPluginReturnPromise),
    ]
    private let platformFlavor = "capacitor"
    private let platformVersion = "15.1.0"

    private let customerInfoKey = "customerInfo"
    private let transactionKey = "transaction"

    private enum RefundRequestStatus: Int {
        case success = 0
        case userCancelled
        case error
    }

    // WIP: Need to handle concurrency for these...
    private var customerInfoUpdateListeners: [String] = []
    private var lastReceivedCustomerInfo: CustomerInfo?

    // Accessed only on the main queue, including calls arriving from Capacitor's plugin queue.
    private final class PromotedPurchaseListener {
        weak var call: CAPPluginCall?
        init(_ call: CAPPluginCall) { self.call = call }
    }
    // The bridge owns listener calls and releases them on WebView navigation/reset.
    private var promotedPurchaseListeners: [String: PromotedPurchaseListener] = [:]
    private var pendingPromotedPurchases: [String: StartPurchaseBlock] = [:]

    @objc func configure(_ call: CAPPluginCall) {
        guard let apiKey = call.getOrRejectString("apiKey") else { return }
        let appUserID = call.getString("appUserID")
        var storeKitVersion = call.getString("storeKitVersion") ?? StoreKitVersion.default.name
        let purchasesAreCompletedByString = call.getString("purchasesAreCompletedBy")
        var purchasesAreCompletedBy: String? = nil
        if purchasesAreCompletedByString == PurchasesAreCompletedBy.revenueCat.name {
            purchasesAreCompletedBy = PurchasesAreCompletedBy.revenueCat.name
        } else {
            if let purchasesAreCompletedByObject = call.getObject("purchasesAreCompletedBy") {
                purchasesAreCompletedBy = purchasesAreCompletedByObject["type"] as? String
                if let newStoreKitVersion = purchasesAreCompletedByObject["storeKitVersion"] as? String,
                   newStoreKitVersion != storeKitVersion {
                    NSLog("""
                          [PurchasesCapacitor] Warning: storeKitVersion in purchasesAreCompletedBy object is
                          different from storeKitVersion in configure call. Using storeKitVersion from
                          purchasesAreCompletedBy object.
                          """)
                    storeKitVersion = newStoreKitVersion
                }
            }
        }
        let userDefaultsSuiteName = call.getString("userDefaultsSuiteName")
        let shouldShowInAppMessagesAutomatically = call.getBool("shouldShowInAppMessagesAutomatically") ?? true
        let entitlementVerificationMode = call.getString("entitlementVerificationMode")
        let diagnosticsEnabled = call.getBool("diagnosticsEnabled") ?? false
        let automaticDeviceIdentifierCollectionEnabled = call.getBool("automaticDeviceIdentifierCollectionEnabled")
            .map { NSNumber(value: $0) }
        let deviceIdentifierCollectionMode = call.getString("deviceIdentifierCollectionMode")
        let preferredLocale = call.getString("preferredUILocaleOverride")
        let useExternalPurchaseCustomLinks = call.getBool("useExternalPurchaseCustomLinks") ?? false
        let enableExternalPurchasesInSimulator = call.getBool("enableExternalPurchasesInSimulator") ?? true
        let forceAllowTestStoreInReleaseBuilds = call.getObject("dangerousSettings")?["forceAllowTestStoreInReleaseBuilds"] as? Bool ?? false
        let dangerousSettings = DangerousSettings(
            autoSyncPurchases: true,
            forceAllowTestStoreInReleaseBuilds: forceAllowTestStoreInReleaseBuilds
        )

        let purchases = Purchases.configure(apiKey: apiKey,
                                            appUserID: appUserID,
                                            purchasesAreCompletedBy: purchasesAreCompletedBy,
                                            userDefaultsSuiteName: userDefaultsSuiteName,
                                            platformFlavor: self.platformFlavor,
                                            platformFlavorVersion: self.platformVersion,
                                            storeKitVersion: storeKitVersion,
                                            dangerousSettings: dangerousSettings,
                                            shouldShowInAppMessagesAutomatically: shouldShowInAppMessagesAutomatically,
                                            verificationMode: entitlementVerificationMode,
                                            diagnosticsEnabled: diagnosticsEnabled,
                                            automaticDeviceIdentifierCollectionEnabled: automaticDeviceIdentifierCollectionEnabled,
                                            preferredLocale: preferredLocale,
                                            useExternalPurchaseCustomLinks: useExternalPurchaseCustomLinks,
                                            enableExternalPurchasesInSimulator: enableExternalPurchasesInSimulator,
                                            iamEnabled: false,
                                            keychainAccessGroup: nil,
                                            deviceIdentifierCollectionMode: deviceIdentifierCollectionMode)
        purchases.delegate = self
        call.resolve()
    }

    @objc func getVirtualCurrencies(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.getVirtualCurrencies(
            completion: self.getCompletionBlockHandler(
                call, 
                wrapperKey: "virtualCurrencies"
            )
        )
    }

    @objc func invalidateVirtualCurrenciesCache(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.invalidateVirtualCurrenciesCache()
        call.resolve()
    }

    @objc func getCachedVirtualCurrencies(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        call.resolve([
            "cachedVirtualCurrencies": CommonFunctionality.getCachedVirtualCurrencies() ?? NSNull()
        ])
    }

    @objc func parseAsWebPurchaseRedemption(_ call: CAPPluginCall) {
        guard let urlString = call.getOrRejectString("urlString") else { return }
        let result: PluginCallResultData
        if CommonFunctionality.isWebPurchaseRedemptionURL(urlString: urlString) {
            result = ["webPurchaseRedemption": ["redemptionLink": urlString]]
        } else {
            result = [
                "webPurchaseRedemption": NSNull()
            ]
        }
        call.resolve(result)
    }

    @objc func redeemWebPurchase(_ call: CAPPluginCall) {
        guard let webPurchaseRedemption = call.getOrRejectObject("webPurchaseRedemption") else { return }
        guard let redemptionLink = webPurchaseRedemption["redemptionLink"] as? String else {
            call.reject("WebPurchaseRedemption parameter did not have a redemptionLink key")
            return
        }
        CommonFunctionality.redeemWebPurchase(urlString: redemptionLink,
                                              completion: self.getCompletionBlockHandler(call))
    }

    @objc func setMockWebResults(_ call: CAPPluginCall) {
        NSLog("Cannot enable mock web results in iOS.")
        call.resolve()
    }

    @objc func setSimulatesAskToBuyInSandbox(_ call: CAPPluginCall) {
        guard let simulatesAskToBuyInSandbox = call.getOrRejectBool("simulatesAskToBuyInSandbox") else { return }
        CommonFunctionality.simulatesAskToBuyInSandbox = simulatesAskToBuyInSandbox
        call.resolve()
    }

    @objc func addCustomerInfoUpdateListener(_ call: CAPPluginCall) {
        call.keepAlive = true
        self.customerInfoUpdateListeners.append(call.callbackId)
        if let lastReceivedCustomerInfo {
            call.resolve(CommonFunctionality.encode(customerInfo: lastReceivedCustomerInfo))
        }
    }

    @objc func removeCustomerInfoUpdateListener(_ call: CAPPluginCall) {
        guard let callbackId = call.getOrRejectString("listenerToRemove") else { return }

        var wasRemoved = false
        if let index = self.customerInfoUpdateListeners.firstIndex(of: callbackId) {
            self.customerInfoUpdateListeners.remove(at: index)
            self.bridge?.savedCall(withID: callbackId)?.keepAlive = false
            wasRemoved = true
        }
        call.resolve([
            "wasRemoved": wasRemoved
        ])
    }

    @objc func getOfferings(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.getOfferings(completion: self.getCompletionBlockHandler(call))
    }

    @objc func addShouldPurchasePromoProductListener(_ call: CAPPluginCall) {
        call.keepAlive = true
        DispatchQueue.main.async {
            self.promotedPurchaseListeners = self.promotedPurchaseListeners.filter { $0.value.call != nil }
            self.promotedPurchaseListeners[call.callbackId] = PromotedPurchaseListener(call)
            for callbackID in Array(self.pendingPromotedPurchases.keys) {
                call.resolve(["callbackID": callbackID])
            }
        }
    }

    @objc func removeShouldPurchasePromoProductListener(_ call: CAPPluginCall) {
        guard let callbackID = call.getOrRejectString("listenerToRemove") else { return }
        DispatchQueue.main.async {
            let listener = self.promotedPurchaseListeners.removeValue(forKey: callbackID)?.call
            listener?.keepAlive = false
            // A terminal response also releases Capacitor's JS callback/closure.
            listener?.resolve()
            self.bridge?.releaseCall(withID: callbackID)
            call.resolve(["wasRemoved": listener != nil])
        }
    }

    @objc func makeDeferredPurchase(_ call: CAPPluginCall) {
        guard let callbackID = call.getOrRejectString("callbackID") else { return }
        DispatchQueue.main.async {
            // Consume before invoking app/native code, including when the purchase fails or is cancelled.
            guard let purchase = self.pendingPromotedPurchases.removeValue(forKey: callbackID) else {
                call.reject("No pending promoted purchase for callbackID (it may already have been used).")
                return
            }
            CommonFunctionality.makeDeferredPurchase(purchase,
                                                       completion: self.getCompletionBlockHandler(call))
        }
    }

    func receivePromotedPurchase(_ startPurchase: @escaping StartPurchaseBlock) {
        DispatchQueue.main.async {
            let callbackID = UUID().uuidString
            self.pendingPromotedPurchases[callbackID] = startPurchase
            self.promotedPurchaseListeners = self.promotedPurchaseListeners.filter { $0.value.call != nil }
            for listener in Array(self.promotedPurchaseListeners.values) {
                listener.call?.resolve(["callbackID": callbackID])
            }
        }
    }

    @objc func getCurrentOfferingForPlacement(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let placementIdentifier = call.getOrRejectString("placementIdentifier") else { return }
        CommonFunctionality.getCurrentOffering(forPlacement: placementIdentifier, completion: self.getNullableCompletionBlockHandler(call))
    }

    @objc func syncAttributesAndOfferingsIfNeeded(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.syncAttributesAndOfferingsIfNeeded(completion: self.getCompletionBlockHandler(call))
    }

    @objc func getProducts(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let productIds = call.getOrRejectStringArray("productIdentifiers") else { return }
        CommonFunctionality.getProductInfo(productIds) { products in
            call.resolve([
                "products": products
            ])
        }
    }

    @objc func purchaseStoreProduct(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let storeProduct = call.getOrRejectObject("product") else { return }
        guard let productId = storeProduct["identifier"] as? String else {
            call.reject("Product parameter did not have identifier key")
            return
        }
        CommonFunctionality.purchase(product: productId,
                                     signedDiscountTimestamp: nil,
                                     completion: self.getCompletionBlockHandler(call))
    }

    @objc func purchaseDiscountedProduct(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let storeProduct = call.getOrRejectObject("product") else { return }
        guard let productId = storeProduct["identifier"] as? String else {
            call.reject("Product parameter did not have identifier key")
            return
        }
        guard let discount = call.getOrRejectObject("discount") else { return }
        guard let signedDiscountTimestamp = discount["timestamp"] as? Int else {
            call.reject("Discount parameter did not have timestamp key")
            return
        }
        CommonFunctionality.purchase(product: productId,
                                     signedDiscountTimestamp: String(signedDiscountTimestamp),
                                     completion: self.getCompletionBlockHandler(call))
    }

    @objc func purchasePackage(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let package = call.getOrRejectObject("aPackage") else { return }
        guard let packageId = package["identifier"] as? String else {
            call.reject("aPackage parameter did not have identifier key")
            return
        }
        guard let presentedOfferingContext = package["presentedOfferingContext"] as? [String: Any] else {
            call.reject("aPackage parameter did not have presentedOfferingContext key")
            return
        }
        CommonFunctionality.purchase(package: packageId,
                                     presentedOfferingContext: presentedOfferingContext,
                                     signedDiscountTimestamp: nil,
                                     completion: self.getCompletionBlockHandler(call))
    }

    @objc func purchaseSubscriptionOption(_ call: CAPPluginCall) {
        self.rejectUnsupportedInIOS(call)
    }

    @objc func purchaseDiscountedPackage(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let package = call.getOrRejectObject("aPackage") else { return }
        guard let packageId = package["identifier"] as? String else {
            call.reject("aPackage parameter did not have identifier key")
            return
        }
        guard let presentedOfferingContext = package["presentedOfferingContext"] as? [String: Any] else {
            call.reject("aPackage parameter did not have presentedOfferingContext key")
            return
        }
        guard let discount = call.getOrRejectObject("discount") else { return }
        guard let signedDiscountTimestamp = discount["timestamp"] as? Int else {
            call.reject("Discount parameter did not have timestamp key")
            return
        }
        CommonFunctionality.purchase(package: packageId,
                                     presentedOfferingContext: presentedOfferingContext,
                                     signedDiscountTimestamp: String(signedDiscountTimestamp),
                                     completion: self.getCompletionBlockHandler(call))
    }

    @objc func restorePurchases(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.restorePurchases(completion:
                                                self.getCompletionBlockHandler(call, wrapperKey: self.customerInfoKey))
    }

    @objc func recordPurchase(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let productID = call.getOrRejectString("productID") else { return }
        if #available(iOS 15.0, macOS 12.0, tvOS 15.0, watchOS 8.0, *) {
            CommonFunctionality.recordPurchase(productID: productID,
                                               completion: self.getCompletionBlockHandler(call,
                                                                                          wrapperKey: self.transactionKey))
        } else {
            NSLog("[Purchases] Warning: tried to record purchase, but it's only available on iOS 15.0+")
            call.unavailable()
        }
    }

    @objc func getAppUserID(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        call.resolve([
            "appUserID": CommonFunctionality.appUserID
        ])
    }

    @objc func getStorefront(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.getStorefront { storefront in
            if let storefront = storefront {
                call.resolve(storefront)
            } else {
                call.reject("Storefront info could not be obtained for account.")
            }
        }
    }

    @objc func logIn(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let appUserID = call.getOrRejectString("appUserID") else { return }
        CommonFunctionality.logIn(appUserID: appUserID, completion: self.getCompletionBlockHandler(call))
    }

    @objc func logOut(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.logOut(completion: self.getCompletionBlockHandler(call, wrapperKey: self.customerInfoKey))
    }

    @objc func setLogLevel(_ call: CAPPluginCall) {
        guard let logLevel = call.getOrRejectString("level") else { return }
        CommonFunctionality.setLogLevel(logLevel)
        call.resolve()
    }

    @objc func setLogHandler(_ call: CAPPluginCall) {
        // WIP: Need to clear previous call if calling setLogHandler multiple times.
        call.keepAlive = true
        CommonFunctionality.setLogHander { log in
            call.resolve(log)
        }
    }

    @objc func getCustomerInfo(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.customerInfo(completion: self.getCompletionBlockHandler(call,
                                                                                    wrapperKey: self.customerInfoKey))
    }

    @objc func syncPurchases(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.syncPurchases(completion: self.getCompletionBlockHandler(call))
    }

    @objc func syncObserverModeAmazonPurchase(_ call: CAPPluginCall) {
        self.rejectUnsupportedInIOS(call)
    }

    @objc func syncAmazonPurchase(_ call: CAPPluginCall) {
        self.rejectUnsupportedInIOS(call)
    }

    @objc func enableAdServicesAttributionTokenCollection(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        if #available(iOS 14.3, *) {
            CommonFunctionality.enableAdServicesAttributionTokenCollection()
        }
        call.resolve()
    }

    @objc func isAnonymous(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        call.resolve([
            "isAnonymous": CommonFunctionality.isAnonymous
        ])
    }

    @objc func checkTrialOrIntroductoryPriceEligibility(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let productIds = call.getOrRejectStringArray("productIdentifiers") else { return }

        CommonFunctionality.checkTrialOrIntroductoryPriceEligibility(for: productIds) { eligibilityResults in
            call.resolve(eligibilityResults)
        }
    }

    @objc func getPromotionalOffer(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let storeProduct = call.getOrRejectObject("product") else { return }
        guard let productId = storeProduct["identifier"] as? String else {
            call.reject("Product parameter did not have identifier key")
            return
        }
        guard let discount = call.getOrRejectObject("discount") else { return }
        guard let discountIdentifier = discount["identifier"] as? String else {
            call.reject("Discount parameter did not have identifier key")
            return
        }

        CommonFunctionality.promotionalOffer(for: productId,
                                             discountIdentifier: discountIdentifier,
                                             completion: self.getCompletionBlockHandler(call))
    }

    @objc func getEligibleWinBackOffersForProduct(_ call: CAPPluginCall) {
        guard #available(iOS 18.0, macOS 15.0, tvOS 18.0, watchOS 11.0, visionOS 2.0, *) else {
            NSLog("[Purchases] Warning: iOS win-back offers are only available on iOS 18.0+")
            call.unavailable()
            return
        }

        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let product = call.getOrRejectObject("product"),
              let productID = product["identifier"] as? String else {
            call.reject("Product does not contain an identifier.")
            return
        }

        CommonFunctionality.eligibleWinBackOffers(
            for: productID,
            completion: self.getCompletionBlockHandlerForArrayResponse(
                call,
                wrapperKey: "eligibleWinBackOffers"
            )
        )
    }

    @objc func getEligibleWinBackOffersForPackage(_ call: CAPPluginCall) {
        guard #available(iOS 18.0, macOS 15.0, tvOS 18.0, watchOS 11.0, visionOS 2.0, *) else {
            NSLog("[Purchases] Warning: iOS win-back offers are only available on iOS 18.0+")
            call.unavailable()
            return
        }

        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let aPackage = call.getOrRejectObject("aPackage"),
              let product = aPackage["product"] as? [String: Any],
              let productID = product["identifier"] as? String else {
            call.reject("Package did not contain a product with a product identifier.")
            return
        }

        CommonFunctionality.eligibleWinBackOffers(
            for: productID,
            completion: self.getCompletionBlockHandlerForArrayResponse(
                call,
                wrapperKey: "eligibleWinBackOffers"
            )
        )
    }

    @objc func purchaseProductWithWinBackOffer(_ call: CAPPluginCall) {
        guard #available(iOS 18.0, macOS 15.0, tvOS 18.0, watchOS 11.0, visionOS 2.0, *) else {
            NSLog("[Purchases] Warning: iOS win-back offers are only available on iOS 18.0+")
            call.unavailable()
            return
        }

        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let product = call.getOrRejectObject("product") else { return }
        guard let productID = product["identifier"] as? String else {
            call.reject("Product does not contain an identifier.")
            return
        }

        guard let winBackOffer = call.getOrRejectObject("winBackOffer") else { return }
        guard let winBackOfferID = winBackOffer["identifier"] as? String else {
            call.reject("Win-back offer does not contain an identifier.")
            return
        }

        CommonFunctionality.purchase(
            product: productID,
            winBackOfferID: winBackOfferID,
            completion: self.getCompletionBlockHandler(call)
        )
    }

    @objc func purchasePackageWithWinBackOffer(_ call: CAPPluginCall) {
        guard #available(iOS 18.0, macOS 15.0, tvOS 18.0, watchOS 11.0, visionOS 2.0, *) else {
            NSLog("[Purchases] Warning: iOS win-back offers are only available on iOS 18.0+")
            call.unavailable()
            return
        }

        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let aPackage = call.getOrRejectObject("aPackage") else { return }
        guard let packageID = aPackage["identifier"] as? String else {
            call.reject("Package does not contain an identifier.")
            return
        }

        guard let winBackOffer = call.getOrRejectObject("winBackOffer") else { return }
        guard let winBackOfferID = winBackOffer["identifier"] as? String else {
            call.reject("Win-back offer does not contain an identifier.")
            return
        }

        guard let presentedOfferingContext = aPackage["presentedOfferingContext"] as? [String: Any] else {
            call.reject("aPackage parameter did not have presentedOfferingContext key")
            return
        }

        CommonFunctionality.purchase(
            package: packageID,
            presentedOfferingContext: presentedOfferingContext,
            winBackOfferID: winBackOfferID,
            completion: self.getCompletionBlockHandler(call)
        )
    }

    @objc func invalidateCustomerInfoCache(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.invalidateCustomerInfoCache()
        call.resolve()
    }

    @objc func presentCodeRedemptionSheet(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        if #available(iOS 14.0, *) {
            CommonFunctionality.presentCodeRedemptionSheet()
        }
        call.resolve()
    }

    @objc func setProxyURL(_ call: CAPPluginCall) {
        let url = call.getString("url")
        CommonFunctionality.proxyURLString = url
        call.resolve()
    }

    @objc func collectDeviceIdentifiers(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        CommonFunctionality.collectDeviceIdentifiers()
        call.resolve()
    }

    @objc func canMakePayments(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        let features = call.getArray("features", []) as? [Int] ?? []
        let canMakePayments = CommonFunctionality.canMakePaymentsWithFeatures(features)
        call.resolve([
            "canMakePayments": canMakePayments
        ])
    }

    @objc func beginRefundRequestForActiveEntitlement(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        if #available(iOS 15.0, *) {
            CommonFunctionality.beginRefundRequestForActiveEntitlement(completion:
                                                                        self.getBeginRefundRequestCompletion(call))
        } else {
            call.unavailable()
        }
    }

    @objc func beginRefundRequestForEntitlement(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let entitlementInfo = call.getOrRejectObject("entitlementInfo") else { return }
        guard let entitlementId = entitlementInfo["identifier"] as? String else {
            call.reject("entitlementInfo parameter did not have identifier field")
            return
        }

        if #available(iOS 15.0, *) {
            CommonFunctionality.beginRefundRequest(entitlementId: entitlementId,
                                                   completion: self.getBeginRefundRequestCompletion(call))
        } else {
            call.unavailable()
        }
    }

    @objc func beginRefundRequestForProduct(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        guard let storeProduct = call.getOrRejectObject("storeProduct") else { return }
        guard let productId = storeProduct["identifier"] as? String else {
            call.reject("storeProduct parameter did not have identifier field")
            return
        }

        if #available(iOS 15.0, *) {
            CommonFunctionality.beginRefundRequest(productId: productId,
                                                   completion: self.getBeginRefundRequestCompletion(call))
        } else {
            call.unavailable()
        }
    }

    @objc func showInAppMessages(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        let intMessageTypes = call.getArray("messageTypes") as? [Int]
        #if os(iOS) || targetEnvironment(macCatalyst) || VISION_OS
        if #available(iOS 16.0, *) {
            if let intMessageTypes {
                let messageTypes = intMessageTypes.map({ intNumber in
                    NSNumber(integerLiteral: intNumber)
                })
                CommonFunctionality.showStoreMessages(forRawValues: Set(messageTypes)) {
                    call.resolve()
                }
            } else {
                CommonFunctionality.showStoreMessages {
                    call.resolve()
                }
            }
        } else {
            NSLog("[Purchases] Warning: tried to show in app messages, but it's only available on iOS 16.0+")
            call.resolve()
        }
        #else
        NSLog("[Purchases] Warning: tried to show in app messages, but it's only available on iOS or macCatalyst")
        call.resolve()
        #endif
    }

    @objc func isConfigured(_ call: CAPPluginCall) {
        call.resolve([
            "isConfigured": Purchases.isConfigured
        ])
    }

    @objc func overridePreferredUILocale(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        let locale = call.getString("locale")
        CommonFunctionality.overridePreferredLocale(locale)
        call.resolve()
    }

    @objc func trackCustomPaywallImpression(_ call: CAPPluginCall) {
        guard self.rejectIfPurchasesNotConfigured(call) else { return }
        let data = (call.options as? [String: Any] ?? [:]).mappingNSNullToNil()
        CommonFunctionality.trackCustomPaywallImpression(data)
        call.resolve()
    }

    public func purchases(_ purchases: Purchases, receivedUpdated customerInfo: CustomerInfo) {
        self.customerInfoUpdateListeners.forEach { [weak self] callbackId in
            self?.bridge?.savedCall(withID: callbackId)?.resolve(CommonFunctionality.encode(customerInfo: customerInfo))
        }
        self.lastReceivedCustomerInfo = customerInfo
    }

    public func purchases(_ purchases: Purchases, readyForPromotedProduct product: StoreProduct,
                          purchase startPurchase: @escaping StartPurchaseBlock) {
        self.receivePromotedPurchase(startPurchase)
    }

}

private extension Dictionary where Key == String, Value == Any {
    func mappingNSNullToNil() -> [String: Any] {
        compactMapValues { valueByMappingNSNullToNil($0) }
    }
}

private func valueByMappingNSNullToNil(_ value: Any) -> Any? {
    switch value {
    case is NSNull:
        return nil
    case let dictionary as [String: Any]:
        return dictionary.mappingNSNullToNil()
    case let array as [Any]:
        return array.compactMap { valueByMappingNSNullToNil($0) }
    default:
        return value
    }
}
