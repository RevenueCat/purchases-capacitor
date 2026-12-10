package com.revenuecat.purchases.capacitor

import android.app.Activity
import android.util.Log
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.DangerousSettings
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.PurchasesAreCompletedBy
import com.revenuecat.purchases.Store
import com.revenuecat.purchases.common.PlatformInfo
import com.revenuecat.purchases.hybridcommon.ErrorContainer
import com.revenuecat.purchases.hybridcommon.OnNullableResult
import com.revenuecat.purchases.hybridcommon.OnResult
import com.revenuecat.purchases.hybridcommon.OnResultAny
import com.revenuecat.purchases.hybridcommon.OnResultList
import com.revenuecat.purchases.hybridcommon.configure
import com.revenuecat.purchases.hybridcommon.getProductInfo
import com.revenuecat.purchases.hybridcommon.isWebPurchaseRedemptionURL
import com.revenuecat.purchases.hybridcommon.mappers.convertToMap
import com.revenuecat.purchases.hybridcommon.mappers.mapAsync
import com.revenuecat.purchases.hybridcommon.purchaseProduct
import com.revenuecat.purchases.hybridcommon.showInAppMessagesIfNeeded
import com.revenuecat.purchases.interfaces.UpdatedCustomerInfoListener
import com.revenuecat.purchases.models.InAppMessageType
import org.json.JSONArray
import org.json.JSONObject
import com.revenuecat.purchases.hybridcommon.canMakePayments as canMakePaymentsCommon
import com.revenuecat.purchases.hybridcommon.checkTrialOrIntroductoryPriceEligibility as checkTrialOrIntroductoryPriceEligibilityCommon
import com.revenuecat.purchases.hybridcommon.collectDeviceIdentifiers as collectDeviceIdentifiersCommon
import com.revenuecat.purchases.hybridcommon.getAppUserID as getAppUserIDCommon
import com.revenuecat.purchases.hybridcommon.getCachedVirtualCurrencies as getCachedVirtualCurrenciesCommon
import com.revenuecat.purchases.hybridcommon.getCurrentOfferingForPlacement as getCurrentOfferingForPlacementCommon
import com.revenuecat.purchases.hybridcommon.getCustomerInfo as getCustomerInfoCommon
import com.revenuecat.purchases.hybridcommon.getOfferings as getOfferingsCommon
import com.revenuecat.purchases.hybridcommon.getStorefront as getStorefrontCommon
import com.revenuecat.purchases.hybridcommon.getVirtualCurrencies as getVirtualCurrenciesCommon
import com.revenuecat.purchases.hybridcommon.invalidateCustomerInfoCache as invalidateCustomerInfoCacheCommon
import com.revenuecat.purchases.hybridcommon.invalidateVirtualCurrenciesCache as invalidateVirtualCurrenciesCacheCommon
import com.revenuecat.purchases.hybridcommon.isAnonymous as isAnonymousCommon
import com.revenuecat.purchases.hybridcommon.logIn as logInCommon
import com.revenuecat.purchases.hybridcommon.logOut as logOutCommon
import com.revenuecat.purchases.hybridcommon.purchasePackage as purchasePackageCommon
import com.revenuecat.purchases.hybridcommon.purchaseSubscriptionOption as purchaseSubscriptionOptionCommon
import com.revenuecat.purchases.hybridcommon.redeemWebPurchase as redeemWebPurchaseCommon
import com.revenuecat.purchases.hybridcommon.restorePurchases as restorePurchasesCommon
import com.revenuecat.purchases.hybridcommon.setAd as setAdCommon
import com.revenuecat.purchases.hybridcommon.setAdGroup as setAdGroupCommon
import com.revenuecat.purchases.hybridcommon.setAdjustID as setAdjustIDCommon
import com.revenuecat.purchases.hybridcommon.setAirshipChannelID as setAirshipChannelIDCommon
import com.revenuecat.purchases.hybridcommon.setAppsflyerID as setAppsflyerIDCommon
import com.revenuecat.purchases.hybridcommon.setAttributes as setAttributesCommon
import com.revenuecat.purchases.hybridcommon.setCampaign as setCampaignCommon
import com.revenuecat.purchases.hybridcommon.setCleverTapID as setCleverTapIDCommon
import com.revenuecat.purchases.hybridcommon.setCreative as setCreativeCommon
import com.revenuecat.purchases.hybridcommon.setDisplayName as setDisplayNameCommon
import com.revenuecat.purchases.hybridcommon.setEmail as setEmailCommon
import com.revenuecat.purchases.hybridcommon.setFBAnonymousID as setFBAnonymousIDCommon
import com.revenuecat.purchases.hybridcommon.setFirebaseAppInstanceID as setFirebaseAppInstanceIDCommon
import com.revenuecat.purchases.hybridcommon.setKeyword as setKeywordCommon
import com.revenuecat.purchases.hybridcommon.setLogHandler as setLogHandlerCommon
import com.revenuecat.purchases.hybridcommon.setLogLevel as setLogLevelCommon
import com.revenuecat.purchases.hybridcommon.setMediaSource as setMediaSourceCommon
import com.revenuecat.purchases.hybridcommon.setMixpanelDistinctID as setMixpanelDistinctIDCommon
import com.revenuecat.purchases.hybridcommon.setMparticleID as setMparticleIDCommon
import com.revenuecat.purchases.hybridcommon.setOnesignalID as setOnesignalIDCommon
import com.revenuecat.purchases.hybridcommon.setOnesignalUserID as setOnesignalUserIDCommon
import com.revenuecat.purchases.hybridcommon.setPhoneNumber as setPhoneNumberCommon
import com.revenuecat.purchases.hybridcommon.setProxyURLString as setProxyURLStringCommon
import com.revenuecat.purchases.hybridcommon.setPushToken as setPushTokenCommon
import com.revenuecat.purchases.hybridcommon.setSingularDeviceID as setSingularDeviceIDCommon
import com.revenuecat.purchases.hybridcommon.syncAttributesAndOfferingsIfNeeded as syncAttributesAndOfferingsIfNeededCommon
import com.revenuecat.purchases.hybridcommon.syncPurchases as syncPurchasesCommon
import com.revenuecat.purchases.hybridcommon.overridePreferredLocale as overridePreferredLocaleCommon
import com.revenuecat.purchases.hybridcommon.trackCustomPaywallImpression as trackCustomPaywallImpressionCommon

@Suppress("unused")
@CapacitorPlugin(name = "Purchases")
class PurchasesPlugin : Plugin() {
    private val customerInfoListeners = mutableListOf<String>()
    @Volatile
    private var lastSeenCustomerInfo: CustomerInfo? = null
    private var logHandlerCallbackId: String? = null

    companion object {
        private const val PLATFORM_NAME = "capacitor"
        private const val PLUGIN_VERSION = "15.2.0"

        private const val CUSTOMER_INFO_KEY = "customerInfo"
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun configure(call: PluginCall) {
        val apiKey = call.getStringOrReject("apiKey") ?: return
        val appUserID = call.getString("appUserID")
        val purchasesAreCompletedByString = call.getString("purchasesAreCompletedBy")
        val purchasesAreCompletedBy = if (purchasesAreCompletedByString == PurchasesAreCompletedBy.REVENUECAT.name) {
            PurchasesAreCompletedBy.REVENUECAT.name
        } else {
            call.getObject("purchasesAreCompletedBy")?.getString("type")
        }
        val useAmazon = call.getBoolean("useAmazon")
        val store = if (useAmazon == true) Store.AMAZON else Store.PLAY_STORE
        val platformInfo = PlatformInfo(PLATFORM_NAME, PLUGIN_VERSION)
        val shouldShowInAppMessages = call.getBoolean("shouldShowInAppMessagesAutomatically")
        val entitlementVerificationMode = call.getString("entitlementVerificationMode")
        val pendingTransactionsForPrepaidPlansEnabled = call.getBoolean("pendingTransactionsForPrepaidPlansEnabled")
        val diagnosticsEnabled = call.getBoolean("diagnosticsEnabled")
        val automaticDeviceIdentifierCollectionEnabled = call.getBoolean("automaticDeviceIdentifierCollectionEnabled")
        val deviceIdentifierCollectionMode = call.getString("deviceIdentifierCollectionMode")
        val preferredLocale = call.getString("preferredUILocaleOverride")
        val dangerousSettings = DangerousSettings()
        val forceAllowTestStoreInReleaseBuilds = call.getObject("dangerousSettings")
            ?.optBoolean("forceAllowTestStoreInReleaseBuilds", false) ?: false
        if (forceAllowTestStoreInReleaseBuilds) {
            dangerousSettings.forceAllowTestStoreInReleaseBuilds()
        }

        configure(
            context.applicationContext,
            apiKey,
            appUserID,
            purchasesAreCompletedBy,
            platformInfo,
            store,
            dangerousSettings = dangerousSettings,
            shouldShowInAppMessagesAutomatically = shouldShowInAppMessages,
            verificationMode = entitlementVerificationMode,
            pendingTransactionsForPrepaidPlansEnabled = pendingTransactionsForPrepaidPlansEnabled,
            diagnosticsEnabled = diagnosticsEnabled,
            automaticDeviceIdentifierCollectionEnabled = automaticDeviceIdentifierCollectionEnabled,
            preferredLocale = preferredLocale,
            deviceIdentifierCollectionMode = deviceIdentifierCollectionMode,
        )
        Purchases.sharedInstance.updatedCustomerInfoListener = UpdatedCustomerInfoListener { customerInfo ->
            lastSeenCustomerInfo = customerInfo
            customerInfo.mapAsync { map ->
                for (callbackId in customerInfoListeners) {
                    bridge.getSavedCall(callbackId)?.resolveWithMap(map)
                }
            }
        }
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getVirtualCurrencies(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        getVirtualCurrenciesCommon(getOnResult(call, "virtualCurrencies"))
    }  

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun invalidateVirtualCurrenciesCache(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        invalidateVirtualCurrenciesCacheCommon()
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getCachedVirtualCurrencies(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        call.resolveWithMap(mapOf("cachedVirtualCurrencies" to getCachedVirtualCurrenciesCommon()))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun parseAsWebPurchaseRedemption(call: PluginCall) {
        val urlString = call.getStringOrReject("urlString") ?: return
        if (isWebPurchaseRedemptionURL(urlString)) {
            call.resolveWithMap(mapOf("webPurchaseRedemption" to mapOf("redemptionLink" to urlString)))
        } else {
            call.resolveWithMap(mapOf("webPurchaseRedemption" to null))
        }
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun redeemWebPurchase(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val webPurchaseRedemption = call.getObjectOrReject("webPurchaseRedemption") ?: return
        val redemptionLink = webPurchaseRedemption.getStringOrReject(call, "redemptionLink") ?: return
        redeemWebPurchaseCommon(redemptionLink, getOnResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setMockWebResults(call: PluginCall) {
        Log.e(
            "PurchasesCapacitor",
            "Cannot enable mock web results in Android."
        )
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setSimulatesAskToBuyInSandbox(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("setSimulatesAskToBuyInSandbox")
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_CALLBACK)
    fun addCustomerInfoUpdateListener(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        customerInfoListeners.add(call.callbackId)
        call.setKeepAlive(true)
        lastSeenCustomerInfo?.let { it.mapAsync { map -> call.resolveWithMap(map) } }
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun removeCustomerInfoUpdateListener(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val callbackIDToRemove = call.getStringOrReject("listenerToRemove") ?: return
        val wasRemoved = customerInfoListeners.remove(callbackIDToRemove)
        bridge?.getSavedCall(callbackIDToRemove)?.setKeepAlive(false)
        call.resolveWithMap(mapOf("wasRemoved" to wasRemoved))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_CALLBACK)
    fun addShouldPurchasePromoProductListener(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("addShouldPurchasePromoProductListener")
        // Release the JS callback with a terminal response; the JS wrapper ignores empty events.
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun removeShouldPurchasePromoProductListener(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("removeShouldPurchasePromoProductListener")
        call.resolveWithMap(mapOf("wasRemoved" to false))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun makeDeferredPurchase(call: PluginCall) {
        call.unavailable("Promoted App Store purchases are only available on iOS")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getOfferings(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        getOfferingsCommon(getOnResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getCurrentOfferingForPlacement(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val placementIdentifier = call.getStringOrReject("placementIdentifier") ?: return
        getCurrentOfferingForPlacementCommon(placementIdentifier, getOnNullableResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun syncAttributesAndOfferingsIfNeeded(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        syncAttributesAndOfferingsIfNeededCommon(getOnResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getProducts(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val productIdentifiers = call.getArrayOrReject("productIdentifiers") ?: return
        val type = call.getString("type") ?: "SUBSCRIPTION"
        getProductInfo(productIdentifiers.toList(), type, object : OnResultList {
            override fun onReceived(map: List<Map<String, Any?>>) {
                val ret = JSObject()
                ret.put("products", convertListToJSArray(map))
                call.resolve(ret)
            }

            override fun onError(errorContainer: ErrorContainer) {
                rejectWithErrorContainer(call, errorContainer)
            }
        })
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchaseStoreProduct(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val storeProduct = call.getObjectOrReject("product") ?: return
        val productIdentifier = storeProduct.getStringOrReject(call, "identifier") ?: return
        val type = storeProduct.getStringOrReject(call, "productCategory") ?: return
        val presentedOfferingContext = storeProduct.optJSONObject("presentedOfferingContext")
        val optionalPurchaseParams = PurchaseOptionalInfoParams.fromCall(call)
        purchaseProduct(
            activity,
            productIdentifier,
            type,
            googleBasePlanId = null,
            optionalPurchaseParams.oldProductIdentifier,
            googleReplacementModeInt = null,
            optionalPurchaseParams.isPersonalizedPrice,
            presentedOfferingContext?.convertToAnyMap(),
            getOnResult(call),
            storeReplacementModeString = optionalPurchaseParams.replacementMode,
        )
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchaseDiscountedProduct(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "purchaseDiscountedProduct")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchaseDiscountedPackage(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "purchaseDiscountedPackage")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchasePackage(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val packageToPurchase = call.getObjectOrReject("aPackage") ?: return
        val packageIdentifier = packageToPurchase.getStringOrReject(call, "identifier") ?: return
        val presentedOfferingContext = packageToPurchase.getObjectOrReject(call, "presentedOfferingContext") ?: return
        val optionalPurchaseParams = PurchaseOptionalInfoParams.fromCall(call)

        purchasePackageCommon(
            activity,
            packageIdentifier,
            presentedOfferingContext.convertToAnyMap(),
            optionalPurchaseParams.oldProductIdentifier,
            googleReplacementModeInt = null,
            optionalPurchaseParams.isPersonalizedPrice,
            getOnResult(call),
            storeReplacementModeString = optionalPurchaseParams.replacementMode,
        )
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchaseSubscriptionOption(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val subscriptionOption = call.getObjectOrReject("subscriptionOption") ?: return
        val productId = subscriptionOption.getStringOrReject(call, "productId") ?: return
        val subscriptionOptionId = subscriptionOption.getStringOrReject(call, "id") ?: return
        val presentedOfferingContext = subscriptionOption.optJSONObject("presentedOfferingContext")
        val optionalPurchaseParams = PurchaseOptionalInfoParams.fromCall(call)

        purchaseSubscriptionOptionCommon(
            activity,
            productId,
            subscriptionOptionId,
            optionalPurchaseParams.oldProductIdentifier,
            googleReplacementModeInt = null,
            optionalPurchaseParams.isPersonalizedPrice,
            presentedOfferingContext?.convertToAnyMap(),
            getOnResult(call),
            storeReplacementModeString = optionalPurchaseParams.replacementMode,
        )
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun restorePurchases(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        restorePurchasesCommon(getOnResult(call, CUSTOMER_INFO_KEY))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun recordPurchase(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "recordPurchase")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getAppUserID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        call.resolveWithMap(mapOf("appUserID" to getAppUserIDCommon()))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getStorefront(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        getStorefrontCommon { storefront ->
            if (storefront == null) {
                call.reject("Storefront info could not be obtained for account.")
                return@getStorefrontCommon
            }
            call.resolveWithMap(storefront)
        }
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun logIn(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val appUserID = call.getStringOrReject("appUserID") ?: return
        logInCommon(appUserID, getOnResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun logOut(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        logOutCommon(getOnResult(call, CUSTOMER_INFO_KEY))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setLogLevel(call: PluginCall) {
        val logLevel = call.getStringOrReject("level") ?: return
        setLogLevelCommon(logLevel)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_CALLBACK)
    fun setLogHandler(call: PluginCall) {
        bridge.getSavedCall(logHandlerCallbackId)?.setKeepAlive(false)
        call.setKeepAlive(true)
        logHandlerCallbackId = call.callbackId
        setLogHandlerCommon {
            call.resolve(convertMapToJSObject(it))
        }
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getCustomerInfo(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        getCustomerInfoCommon(getOnResult(call, CUSTOMER_INFO_KEY))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun syncPurchases(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        syncPurchasesCommon(getOnResult(call))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun syncObserverModeAmazonPurchase(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val productID = call.getStringOrReject("productID") ?: return
        val receiptID = call.getStringOrReject("receiptID") ?: return
        val amazonUserID = call.getStringOrReject("amazonUserID") ?: return
        val isoCurrencyCode = call.getString("isoCurrencyCode")
        val price = call.getDouble("price")
        @Suppress("DEPRECATION")
        Purchases.sharedInstance.syncAmazonPurchase(
            productID,
            receiptID,
            amazonUserID,
            isoCurrencyCode,
            price,
        )
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun syncAmazonPurchase(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val productID = call.getStringOrReject("productID") ?: return
        val receiptID = call.getStringOrReject("receiptID") ?: return
        val amazonUserID = call.getStringOrReject("amazonUserID") ?: return
        val isoCurrencyCode = call.getString("isoCurrencyCode")
        val price = call.getDouble("price")
        val purchaseTime = call.getLongOrReject("purchaseTime") ?: return
        Purchases.sharedInstance.syncAmazonPurchase(
            productID,
            receiptID,
            amazonUserID,
            isoCurrencyCode,
            price,
            purchaseTime,
        )
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun enableAdServicesAttributionTokenCollection(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("enableAdServicesAttributionTokenCollection")
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun isAnonymous(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        call.resolveWithMap(mapOf("isAnonymous" to isAnonymousCommon()))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun checkTrialOrIntroductoryPriceEligibility(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val productIdentifiers = call.getArrayOrReject("productIdentifiers") ?: return
        val eligibilityMap = checkTrialOrIntroductoryPriceEligibilityCommon(productIdentifiers.toList())
        call.resolveWithMap(eligibilityMap)
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getPromotionalOffer(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("getPromotionalOffer")
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getEligibleWinBackOffersForProduct(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("getEligibleWinBackOffersForProduct")
        call.unavailable()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun getEligibleWinBackOffersForPackage(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("getEligibleWinBackOffersForPackage")
        call.unavailable()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchaseProductWithWinBackOffer(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("purchaseProductWithWinBackOffer")
        call.unavailable()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun purchasePackageWithWinBackOffer(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("purchasePackageWithWinBackOffer")
        call.unavailable()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun invalidateCustomerInfoCache(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        invalidateCustomerInfoCacheCommon()
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun presentCodeRedemptionSheet(call: PluginCall) {
        logNotSupportedFunctionalityInAndroid("presentCodeRedemptionSheet")
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAttributes(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val attributes = call.data.convertToMap()
        setAttributesCommon(attributes)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setEmail(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val email = call.getString("email")
        setEmailCommon(email)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setPhoneNumber(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val phoneNumber = call.getString("phoneNumber")
        setPhoneNumberCommon(phoneNumber)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setDisplayName(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val displayName = call.getString("displayName")
        setDisplayNameCommon(displayName)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setPushToken(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val pushToken = call.getString("pushToken")
        setPushTokenCommon(pushToken)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setProxyURL(call: PluginCall) {
        val urlString = call.getString("url")
        setProxyURLStringCommon(urlString)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun collectDeviceIdentifiers(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        collectDeviceIdentifiersCommon()
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAdjustID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val adjustID = call.getString("adjustID")
        setAdjustIDCommon(adjustID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAppsflyerID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val appsflyerID = call.getString("appsflyerID")
        setAppsflyerIDCommon(appsflyerID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setFBAnonymousID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val fbAnonymousID = call.getString("fbAnonymousID")
        setFBAnonymousIDCommon(fbAnonymousID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setMparticleID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val mparticleID = call.getString("mparticleID")
        setMparticleIDCommon(mparticleID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setCleverTapID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val cleverTapID = call.getString("cleverTapID")
        setCleverTapIDCommon(cleverTapID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setMixpanelDistinctID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val mixpanelDistinctID = call.getString("mixpanelDistinctID")
        setMixpanelDistinctIDCommon(mixpanelDistinctID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setFirebaseAppInstanceID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val firebaseAppInstanceID = call.getString("firebaseAppInstanceID")
        setFirebaseAppInstanceIDCommon(firebaseAppInstanceID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setOnesignalID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val onesignalID = call.getString("onesignalID")
        setOnesignalIDCommon(onesignalID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setOnesignalUserID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val onesignalUserID = call.getString("onesignalUserID")
        setOnesignalUserIDCommon(onesignalUserID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setSingularDeviceID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val singularDeviceID = call.getString("singularDeviceID")
        setSingularDeviceIDCommon(singularDeviceID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAirshipChannelID(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val airshipChannelID = call.getString("airshipChannelID")
        setAirshipChannelIDCommon(airshipChannelID)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setMediaSource(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val mediaSource = call.getString("mediaSource")
        setMediaSourceCommon(mediaSource)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setCampaign(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val campaign = call.getString("campaign")
        setCampaignCommon(campaign)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAdGroup(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val adGroup = call.getString("adGroup")
        setAdGroupCommon(adGroup)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setAd(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val ad = call.getString("ad")
        setAdCommon(ad)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setKeyword(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val keyword = call.getString("keyword")
        setKeywordCommon(keyword)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun setCreative(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val creative = call.getString("creative")
        setCreativeCommon(creative)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun canMakePayments(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val features = call.getArray("features")?.toList<Int>() ?: emptyList()
        canMakePaymentsCommon(
            activity,
            features,
            object : OnResultAny<Boolean> {
                override fun onError(errorContainer: ErrorContainer?) {
                    if (errorContainer == null) call.reject("Unknown error calculating if payments can be performed")
                    else rejectWithErrorContainer(call, errorContainer)
                }

                override fun onReceived(result: Boolean) {
                    call.resolveWithMap(mapOf("canMakePayments" to result))
                }
            }
        )
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun beginRefundRequestForActiveEntitlement(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "beginRefundRequestForActiveEntitlement")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun beginRefundRequestForEntitlement(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "beginRefundRequestForEntitlement")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun beginRefundRequestForProduct(call: PluginCall) {
        rejectNotSupportedInAndroid(call, "beginRefundRequestForProduct")
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun showInAppMessages(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val messageTypes = call.getArray("messageTypes")?.toList<Int>()?.mapNotNull {
            InAppMessageType.values().getOrNull(it)
        }
        showInAppMessagesIfNeeded(activity, messageTypes)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun isConfigured(call: PluginCall) {
        call.resolveWithMap(mapOf("isConfigured" to Purchases.isConfigured))
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun overridePreferredUILocale(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        val locale = call.getString("locale")
        overridePreferredLocaleCommon(locale)
        call.resolve()
    }

    @PluginMethod(returnType = PluginMethod.RETURN_PROMISE)
    fun trackCustomPaywallImpression(call: PluginCall) {
        if (rejectIfNotConfigured(call)) return
        trackCustomPaywallImpressionCommon(mapWithoutNullValues(call.data))
        call.resolve()
    }

    //================================================================================
    // Private methods
    //================================================================================

    private val activity: Activity
        get() = bridge.activity

    private fun mapWithoutNullValues(jsonObject: JSONObject): Map<String, Any> {
        return jsonObject.keys().asSequence<String>().mapNotNull { key ->
            valueWithoutNullValues(jsonObject.opt(key))?.let { key to it }
        }.toMap()
    }

    private fun mapWithoutNullValues(map: Map<String, Any?>): Map<String, Any> {
        return map.mapNotNull { (key, value) ->
            valueWithoutNullValues(value)?.let { key to it }
        }.toMap()
    }

    private fun valueWithoutNullValues(value: Any?): Any? {
        return when (value) {
            null, JSONObject.NULL -> null
            is JSONObject -> mapWithoutNullValues(value)
            is JSONArray -> (0 until value.length()).mapNotNull { index ->
                valueWithoutNullValues(value.opt(index))
            }
            is Map<*, *> -> value.mapNotNull { (key, entryValue) ->
                val filteredValue = valueWithoutNullValues(entryValue)
                if (key is String && filteredValue != null) key to filteredValue else null
            }.toMap()
            is List<*> -> value.mapNotNull { item ->
                valueWithoutNullValues(item)
            }
            else -> value
        }
    }

    private fun getOnResult(call: PluginCall, wrapperKey: String? = null): OnResult {
        return object : OnResult {
            override fun onReceived(map: Map<String, *>) {
                val mapToConvert = wrapperKey?.let { mapOf(wrapperKey to map) } ?: map
                call.resolve(convertMapToJSObject(mapToConvert))
            }

            override fun onError(errorContainer: ErrorContainer) {
                rejectWithErrorContainer(call, errorContainer)
            }
        }
    }

    private fun getOnNullableResult(call: PluginCall, wrapperKey: String? = null): OnNullableResult {
        return object : OnNullableResult {
            override fun onReceived(map: Map<String, *>?) {
                val mapToConvert = wrapperKey?.let { mapOf(wrapperKey to map) } ?: map
                if (mapToConvert != null) {
                    call.resolve(convertMapToJSObject(mapToConvert))
                } else {
                    call.resolve(null)
                }
            }

            override fun onError(errorContainer: ErrorContainer) {
                rejectWithErrorContainer(call, errorContainer)
            }
        }
    }

    @Suppress("UNCHECKED_CAST")
    private fun convertMapToJSObject(readableMap: Map<String, Any?>): JSObject {
        val jsObject = JSObject()
        for ((key, value) in readableMap) {
            when (value) {
                null -> jsObject.put(key, JSObject.NULL)
                is Map<*, *> -> jsObject.put(key, convertMapToJSObject(value as Map<String, Any?>))
                is List<*> -> jsObject.put(key, convertListToJSArray(value))
                else -> jsObject.put(key, value)
            }
        }
        return jsObject
    }

    @Suppress("UNCHECKED_CAST")
    private fun convertListToJSArray(array: List<*>): JSArray {
        val writableArray = JSArray()
        for (item in array) {
            when (item) {
                null -> writableArray.put(JSObject.NULL)
                is Map<*, *> -> writableArray.put(convertMapToJSObject(item as Map<String, *>))
                is List<*> -> writableArray.put(convertListToJSArray(item))
                else -> writableArray.put(item)
            }
        }
        return writableArray
    }

    private fun logNotSupportedFunctionalityInAndroid(functionName: String) {
        Log.e(
            "PurchasesCapacitor",
            "Functionality not supported in Android. Function: $functionName"
        )
    }

    private fun rejectIfNotConfigured(call: PluginCall): Boolean {
        val isConfigured = Purchases.isConfigured
        if (!isConfigured) {
            call.reject("Purchases must be configured before calling this function")
        }
        return !isConfigured
    }

    private fun rejectWithErrorContainer(call: PluginCall, errorContainer: ErrorContainer) {
        call.reject(
            errorContainer.message,
            errorContainer.code.toString(),
            convertMapToJSObject(errorContainer.info)
        )
    }

    private fun rejectNotSupportedInAndroid(call: PluginCall, functionName: String) {
        logNotSupportedFunctionalityInAndroid(functionName)
        call.reject("This operation is not supported in Android",
            "NOT_SUPPORTED",
            UnsupportedOperationException(),
        )
    }

    private fun PluginCall.resolveWithMap(map: Map<String, *>) {
        resolve(convertMapToJSObject(map))
    }

    private fun PluginCall.getStringOrReject(key: String): String? {
        val value = getString(key)
        if (value == null) {
            reject("Missing $key parameter")
            return null
        }
        return value
    }

    // PluginCall.getLong only accepts Long instances, so read through JSONObject to coerce any Number.
    private fun PluginCall.getLongOrReject(key: String): Long? {
        if (data.isNull(key)) {
            reject("Missing $key parameter")
            return null
        }
        return data.getLong(key)
    }

    private fun PluginCall.getObjectOrReject(key: String): JSObject? {
        val value = getObject(key)
        if (value == null) {
            reject("Missing $key parameter")
            return null
        }
        return value
    }

    private fun JSObject.getObjectOrReject(call: PluginCall, key: String): JSONObject? {
        val value = optJSONObject(key)
        if (value == null) {
            call.reject("Missing $key parameter in $this")
            return null
        }
        return value
    }

    private fun PluginCall.getArrayOrReject(key: String): JSArray? {
        val value = getArray(key)
        if (value == null) {
            reject("Missing $key parameter")
            return null
        }
        return value
    }

    private fun PluginCall.getBooleanOrReject(key: String): Boolean? {
        val value = getBoolean(key)
        if (value == null) {
            reject("Missing $key parameter")
            return null
        }
        return value
    }

    private fun JSObject.getStringOrReject(call: PluginCall, key: String): String? {
        val value = getString(key)
        if (value == null) {
            call.reject("Missing $key parameter in $this")
            return null
        }
        return value
    }

    private data class PurchaseOptionalInfoParams(
        val oldProductIdentifier: String?,
        val replacementMode: String?,
        val isPersonalizedPrice: Boolean?,
    ) {
        companion object {
            fun fromCall(call: PluginCall): PurchaseOptionalInfoParams {
                val googleProductChangeInfo = call.getObject("googleProductChangeInfo")
                val storeProductChangeInfo = call.getObject("storeProductChangeInfo")
                val productChangeInfo = storeProductChangeInfo ?: googleProductChangeInfo
                val googleIsPersonalizedPrice = call.getBoolean("googleIsPersonalizedPrice")
                return PurchaseOptionalInfoParams(
                    oldProductIdentifier = productChangeInfo?.getString("oldProductIdentifier"),
                    replacementMode = if (storeProductChangeInfo != null) {
                        storeProductChangeInfo.getString("replacementMode")
                    } else {
                        googleProductChangeInfo?.getInteger("prorationMode")?.toStoreReplacementMode()
                    },
                    isPersonalizedPrice = googleIsPersonalizedPrice,
                )
            }
        }
    }
}

private fun Int.toStoreReplacementMode(): String? =
    when (this) {
        1 -> "WITH_TIME_PRORATION"
        2 -> "CHARGE_PRORATED_PRICE"
        3 -> "WITHOUT_PRORATION"
        5 -> "CHARGE_FULL_PRICE"
        6 -> "DEFERRED"
        else -> null
    }

private fun JSONObject.convertToAnyMap(): Map<String, Any?> =
    this.keys().asSequence<String>().associate { key ->
        when (val value = this[key]) {
            is JSONObject -> {
                key to value.convertToAnyMap()
            }
            else -> {
                if (this.isNull(key)) {
                    key to null
                } else {
                    key to value
                }
            }
        }
    }
