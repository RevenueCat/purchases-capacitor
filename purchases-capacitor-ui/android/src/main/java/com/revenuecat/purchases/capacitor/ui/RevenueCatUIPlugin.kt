package com.revenuecat.purchases.capacitor.ui

import android.content.Intent
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.fragment.app.FragmentActivity
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.revenuecat.purchases.PresentedOfferingContext
import com.revenuecat.purchases.hybridcommon.ui.CheckpointListener
import com.revenuecat.purchases.hybridcommon.ui.cancelErrorDialogs
import com.revenuecat.purchases.hybridcommon.ui.completePaywallPresentation as completeNativePaywallPresentation
import com.revenuecat.purchases.hybridcommon.ui.detachCheckpoint
import com.revenuecat.purchases.hybridcommon.ui.invalidateCheckpointPresentations
import com.revenuecat.purchases.hybridcommon.ui.presentCheckpoint
import com.revenuecat.purchases.hybridcommon.ui.resolveErrorDialog as resolveNativeErrorDialog
import com.revenuecat.purchases.hybridcommon.ui.PaywallListenerWrapper
import com.revenuecat.purchases.hybridcommon.ui.PaywallResultListener
import com.revenuecat.purchases.hybridcommon.ui.PaywallSource
import com.revenuecat.purchases.hybridcommon.ui.PresentPaywallOptions
import com.revenuecat.purchases.hybridcommon.ui.HybridPurchaseLogicBridge
import com.revenuecat.purchases.hybridcommon.ui.presentPaywallFromFragment
import com.revenuecat.purchases.ui.revenuecatui.customercenter.ShowCustomerCenter
import org.json.JSONObject

private const val PAYWALL_PRESENTATION_EVENT = "checkpointPaywallPresentation"
private const val ERROR_DIALOG_REQUESTED_EVENT = "checkpointErrorDialogRequested"

@CapacitorPlugin(name = "RevenueCatUI")
class RevenueCatUIPlugin : Plugin(), PaywallResultListener {

    @Volatile private var destroyed = false

    private var savedCall: PluginCall? = null
    private var customerCenterLauncher: ActivityResultLauncher<Intent>? = null

    override fun load() {
        super.load()

        // Register an ActivityResultLauncher for the Customer Center flow
        customerCenterLauncher = activity.registerForActivityResult(
            ActivityResultContracts.StartActivityForResult()
        ) {
            // Regardless of the result we just resolve the call
            savedCall?.resolve()
            savedCall = null
        }
    }

    @PluginMethod
    fun checkpoint(call: PluginCall) {
        val identifier = call.getString("identifier")
        val callId = call.getString("callId")
        if (identifier == null || callId == null) {
            call.reject("Missing checkpoint identifier or callId", "BAD_ARGS")
            return
        }
        val currentActivity = activity
        if (currentActivity == null) {
            call.reject("No activity available for checkpoint presentation", "MISSING_ACTIVITY")
            return
        }
        currentActivity.runOnUiThread {
            if (destroyed) {
                call.reject("Plugin was destroyed", "CHECKPOINT_ERROR")
                return@runOnUiThread
            }
            val variables = call.getObject("customVariables")?.let { values ->
                values.keys().asSequence().associateWith { values.opt(it) }
            }
            var setupFailed = false
            presentCheckpoint(
                identifier = identifier,
                callId = callId,
                customVariables = variables,
                presentationMode = call.getString("presentationMode"),
                useCustomPaywallPresenter = call.getBoolean("useCustomPresenter") ?: false,
                hasErrorDialogFactory = call.getBoolean("hasErrorDialogFactory") ?: false,
                listener = object : CheckpointListener {
                    override fun onCheckpointPassed(result: Map<String, Any?>) {
                        if (!destroyed) {
                            notifyListeners("checkpointPassed", JSObject().apply {
                                put("callId", callId)
                                put("result", JSONObject(result))
                            })
                        }
                    }

                    override fun onCheckpointError(code: String, message: String) {
                        setupFailed = true
                        call.reject(message, code)
                    }

                    // A page reload removes every listener, so nothing in JS can answer these requests anymore.
                    override fun onPaywallPresentationRequested(requestId: String, params: Map<String, Any?>) {
                        if (destroyed || !hasListeners(PAYWALL_PRESENTATION_EVENT)) {
                            completeNativePaywallPresentation(requestId, "NAVIGATED_BACK")
                            return
                        }
                        notifyListeners(PAYWALL_PRESENTATION_EVENT, JSObject().apply {
                            put("callId", callId)
                            put("requestId", requestId)
                            put("params", JSONObject(params))
                        })
                    }

                    override fun onErrorDialogRequested(requestId: String, error: Map<String, Any?>) {
                        if (destroyed || !hasListeners(ERROR_DIALOG_REQUESTED_EVENT)) {
                            resolveNativeErrorDialog(requestId, mapOf("type" to "useDefault"))
                            return
                        }
                        notifyListeners(ERROR_DIALOG_REQUESTED_EVENT, JSObject().apply {
                            put("callId", callId)
                            put("requestId", requestId)
                            put("error", JSONObject(error))
                        })
                    }
                }
            )
            // PHC reports startup failures synchronously. Passing the checkpoint is a separate event.
            if (!setupFailed) call.resolve()
        }
    }

    @PluginMethod
    fun completePaywallPresentation(call: PluginCall) {
        val requestId = call.getString("requestId") ?: return call.reject("Missing requestId", "BAD_ARGS")
        val result = call.getString("result") ?: "NAVIGATED_BACK"
        bridge.executeOnMainThread {
            completeNativePaywallPresentation(requestId, result)
            call.resolve()
        }
    }

    @PluginMethod
    fun resolveErrorDialog(call: PluginCall) {
        val requestId = call.getString("requestId") ?: return call.reject("Missing requestId", "BAD_ARGS")
        val message = call.getString("message")
        val buttonTitle = call.getString("buttonTitle")
        val outcome = mapOf(
            "type" to (call.getString("type") ?: "useDefault"),
            "dialog" to if (message != null && buttonTitle != null) {
                mapOf("message" to message, "buttonTitle" to buttonTitle)
            } else {
                null
            },
        )
        bridge.executeOnMainThread {
            resolveNativeErrorDialog(requestId, outcome)
            call.resolve()
        }
    }

    @PluginMethod
    fun detachPaywallPresenter(call: PluginCall) {
        val callId = call.getString("callId") ?: return call.reject("Missing callId", "BAD_ARGS")
        val activeRequestId = call.getString("activeRequestId")
        bridge.executeOnMainThread {
            detachCheckpoint(callId, activeRequestId)
            call.resolve()
        }
    }

    @PluginMethod
    fun detachErrorDialogFactory(call: PluginCall) {
        val callId = call.getString("callId") ?: return call.reject("Missing callId", "BAD_ARGS")
        bridge.executeOnMainThread {
            cancelErrorDialogs(callId)
            call.resolve()
        }
    }

    // The bridge calls this when the page navigates or reloads. Nothing in the old page can answer
    // pending presenter requests, so back them out or later checkpoints are ignored.
    override fun removeAllListeners() {
        super.removeAllListeners()
        invalidateCheckpointPresentations()
    }

    override fun handleOnDestroy() {
        destroyed = true
        // Nothing will answer pending presentation requests once the plugin is gone.
        invalidateCheckpointPresentations()
        super.handleOnDestroy()
    }

    @PluginMethod
    fun presentPaywall(call: PluginCall) {
        val offering = call.getObject("offering")
        val offeringIdentifier = offering?.getString("identifier")
        val presentedOfferingContext = offering?.optJSONArray("availablePackages")
            ?.optJSONObject(0)
            ?.optJSONObject("presentedOfferingContext")
        val displayCloseButton = call.getBoolean("displayCloseButton") ?: false

        presentPaywallInternal(
            call = call,
            offeringIdentifier = offeringIdentifier,
            presentedOfferingContext = presentedOfferingContext,
            displayCloseButton = displayCloseButton,
            requiredEntitlementIdentifier = null
        )
    }

    @PluginMethod
    fun presentPaywallIfNeeded(call: PluginCall) {
        val requiredEntitlementIdentifier = call.getString("requiredEntitlementIdentifier")
        if (requiredEntitlementIdentifier.isNullOrEmpty()) {
            call.reject(
                "Required entitlement identifier is required",
                "PAYWALL_ERROR"
            )
            return
        }

        val offering = call.getObject("offering")
        val offeringIdentifier = offering?.getString("identifier")
        val presentedOfferingContext = offering?.optJSONArray("availablePackages")
            ?.optJSONObject(0)
            ?.optJSONObject("presentedOfferingContext")
        val displayCloseButton = call.getBoolean("displayCloseButton") ?: false

        presentPaywallInternal(
            call = call,
            offeringIdentifier = offeringIdentifier,
            presentedOfferingContext = presentedOfferingContext,
            displayCloseButton = displayCloseButton,
            requiredEntitlementIdentifier = requiredEntitlementIdentifier
        )
    }

    @PluginMethod
    fun resumePurchaseInitiated(call: PluginCall) {
        call.withRequiredRequestId { requestId ->
            val shouldProceed = call.getBoolean("shouldProceed") ?: true
            PaywallListenerWrapper.resumePurchasePackageInitiated(requestId, shouldProceed)
        }
    }

    @PluginMethod
    fun resumePurchaseLogicPurchase(call: PluginCall) {
        resolvePurchaseLogicResult(call)
    }

    @PluginMethod
    fun resumePurchaseLogicRestore(call: PluginCall) {
        resolvePurchaseLogicResult(call)
    }

    private fun resolvePurchaseLogicResult(call: PluginCall) {
        val requestId = call.getString("requestId")
        if (requestId == null) {
            call.reject("Missing requestId", "PAYWALL_ERROR")
            return
        }
        val resultString = call.getString("result")
        if (resultString == null) {
            call.reject("Missing result", "PAYWALL_ERROR")
            return
        }
        val errorMessage = call.getObject("error")?.optString("message")
        HybridPurchaseLogicBridge.resolveResult(requestId, resultString, errorMessage)
        call.resolve()
    }

    private fun PluginCall.withRequiredRequestId(block: (String) -> Unit) {
        val requestId = getString("requestId")
        if (requestId == null) {
            reject("Missing requestId", "PAYWALL_ERROR")
            return
        }
        block(requestId)
        resolve()
    }

    /**
     * Shared implementation for presenting a paywall
     */
    private fun presentPaywallInternal(
        call: PluginCall,
        offeringIdentifier: String?,
        presentedOfferingContext: JSONObject?,
        displayCloseButton: Boolean,
        requiredEntitlementIdentifier: String?
    ) {
        // Check if there's already a presentation in progress
        if (savedCall != null) {
            call.reject(
                "A paywall presentation is already in progress",
                "PAYWALL_ERROR"
            )
            return
        }

        savedCall = call

        val currentActivity = activity
        if (currentActivity !is FragmentActivity) {
            call.reject(
                "Paywalls require your activity to subclass FragmentActivity",
                "PAYWALL_ERROR"
            )
            return
        }

        val hasPaywallListener = call.getBoolean("hasPaywallListener") ?: false
        val hasPurchaseLogic = call.getBoolean("hasPurchaseLogic") ?: false

        val presentedOfferingContext = presentedOfferingContext?.let { jsContext ->
            val offeringId = jsContext.optString("offeringIdentifier").takeUnless { it.isNullOrEmpty() }
            if (offeringId == null) { return@let null }
            val placementIdentifier = jsContext.optString("placementIdentifier").takeUnless { it.isNullOrEmpty() }
            val targetingContext = jsContext.optJSONObject("targetingContext")?.let { targetingContext ->
                val revision = targetingContext.optInt("revision", -1).takeUnless { it == -1 }
                val ruleId = targetingContext.optString("ruleId").takeUnless { it.isNullOrEmpty() }
                if (revision == null || ruleId == null) { return@let null }
                PresentedOfferingContext.TargetingContext(
                    revision = revision,
                    ruleId = ruleId,
                )
            }
            PresentedOfferingContext(
                offeringIdentifier = offeringId,
                placementIdentifier = placementIdentifier,
                targetingContext = targetingContext,
            )
        }

        val paywallSource = if (offeringIdentifier != null && presentedOfferingContext != null) {
            PaywallSource.OfferingIdentifierWithPresentedOfferingContext(
                offeringIdentifier = offeringIdentifier,
                presentedOfferingContext = presentedOfferingContext,
            )
        } else {
            PaywallSource.DefaultOffering
        }

        val listener = if (hasPaywallListener) createPaywallListenerWrapper() else null
        val purchaseLogic = if (hasPurchaseLogic) createPurchaseLogicBridge() else null

        val customVariables = call.getObject("customVariables")?.let { jsObj ->
            jsObj.keys().asSequence().associateWith { key -> jsObj.get(key) }
        }

        val options = PresentPaywallOptions(
            paywallSource = paywallSource,
            requiredEntitlementIdentifier = requiredEntitlementIdentifier,
            shouldDisplayDismissButton = displayCloseButton,
            paywallResultListener = this,
            paywallListener = listener,
            purchaseLogic = purchaseLogic,
            customVariables = customVariables,
        )

        presentPaywallFromFragment(currentActivity, options)
        notifyListeners("paywallDisplayed", JSObject())
    }

    private fun createPaywallListenerWrapper(): PaywallListenerWrapper {
        return object : PaywallListenerWrapper() {
            override fun onPurchaseStarted(rcPackage: Map<String, Any?>) {
                notifyListeners("onPurchaseStarted", JSObject().apply {
                    put("packageBeingPurchased", JSONObject(rcPackage))
                })
            }

            override fun onPurchaseCompleted(
                customerInfo: Map<String, Any?>,
                storeTransaction: Map<String, Any?>,
            ) {
                notifyListeners("onPurchaseCompleted", JSObject().apply {
                    put("customerInfo", JSONObject(customerInfo))
                    put("storeTransaction", JSONObject(storeTransaction))
                })
            }

            override fun onPurchaseError(error: Map<String, Any?>) {
                notifyListeners("onPurchaseError", JSObject().apply {
                    put("error", JSONObject(error))
                })
            }

            override fun onPurchaseCancelled() {
                notifyListeners("onPurchaseCancelled", JSObject())
            }

            override fun onRestoreStarted() {
                notifyListeners("onRestoreStarted", JSObject())
            }

            override fun onRestoreCompleted(customerInfo: Map<String, Any?>) {
                notifyListeners("onRestoreCompleted", JSObject().apply {
                    put("customerInfo", JSONObject(customerInfo))
                })
            }

            override fun onRestoreError(error: Map<String, Any?>) {
                notifyListeners("onRestoreError", JSObject().apply {
                    put("error", JSONObject(error))
                })
            }

            override fun onWebCheckoutOpened() {
                notifyListeners("onWebCheckoutOpened", JSObject())
            }

            override fun onUrlOpened(url: String) {
                notifyListeners("onUrlOpened", JSObject().apply {
                    put("url", url)
                })
            }

            override fun onInteraction(event: Map<String, Any>) {
                notifyListeners("onInteraction", JSObject.fromJSONObject(JSONObject(event)))
            }

            override fun onPurchasePackageInitiated(rcPackage: Map<String, Any?>, requestId: String) {
                notifyListeners("onPurchaseInitiated", JSObject().apply {
                    put("package", JSONObject(rcPackage))
                    put("requestId", requestId)
                })
            }
        }
    }

    private fun createPurchaseLogicBridge(): HybridPurchaseLogicBridge {
        return HybridPurchaseLogicBridge(
            onPerformPurchase = { eventData ->
                notifyListeners("onPerformPurchaseRequest", JSObject(JSONObject(eventData).toString()))
            },
            onPerformRestore = { eventData ->
                notifyListeners("onPerformRestoreRequest", JSObject(JSONObject(eventData).toString()))
            },
        )
    }

    @PluginMethod
    fun presentCustomerCenter(call: PluginCall) {
        val currentActivity = activity
        if (currentActivity == null) {
            call.reject(
                "Could not present Customer Center. There's no activity",
                "CUSTOMER_CENTER_ERROR"
            )
            return
        }

        // Check if there's already a presentation in progress
        if (savedCall != null) {
            call.reject(
                "A customer center presentation is already in progress",
                "CUSTOMER_CENTER_ERROR"
            )
            return
        }

        savedCall = call

        val intent = ShowCustomerCenter().createIntent(currentActivity, Unit)
        customerCenterLauncher?.launch(intent)
    }

    // region PaywallResultListener
    override fun onPaywallResult(paywallResult: String) {
        val jsObject = JSObject().apply {
            put("result", paywallResult)
        }

        savedCall?.resolve(jsObject)
        notifyListeners("paywallDismissed", JSObject())
        savedCall = null
    }
    // endregion
}
