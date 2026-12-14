import Foundation
import Capacitor
import PurchasesHybridCommonUI

private let paywallPresentationEvent = "checkpointPaywallPresentation"
private let errorDialogRequestedEvent = "checkpointErrorDialogRequested"

extension RevenueCatUIPlugin {
    // The bridge calls this with a nil call when the page navigates or reloads. Nothing in the old page can
    // answer pending presenter requests, so back them out or later checkpoints are ignored.
    // Inlines CAPPlugin's implementation because Swift can't forward the nil call to super.
    override public func removeAllListeners(_ call: CAPPluginCall?) {
        eventListeners?.removeAllObjects()
        guard let call else {
            Task { @MainActor in
                CheckpointProxy.invalidateCheckpointPresentations()
            }
            return
        }
        call.resolve()
    }

    @objc func checkpoint(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self else {
                call.reject("Plugin instance was deallocated", "CHECKPOINT_ERROR")
                return
            }
            guard let identifier = call.getString("identifier"),
                  let callId = call.getString("callId") else {
                call.reject("Missing checkpoint identifier or callId", "BAD_ARGS")
                return
            }
#if targetEnvironment(macCatalyst)
            call.reject("Checkpoints require iOS", "UNSUPPORTED_PLATFORM")
            return
#else
            // A page reload removes every listener, so nothing in JS can answer these requests anymore.
            let onPaywallPresentationRequested: ((String, [String: Any]) -> Void)? =
                call.getBool("useCustomPresenter") == true ? { [weak self] requestId, params in
                    guard let self, self.hasListeners(paywallPresentationEvent) else {
                        Task { @MainActor in
                            CheckpointProxy.completePaywallPresentation(requestId: requestId, result: "NAVIGATED_BACK")
                        }
                        return
                    }
                    self.notifyListeners(paywallPresentationEvent,
                                         data: ["callId": callId, "requestId": requestId, "params": params])
                } : nil
            let onErrorDialogRequested: ((String, [String: Any]) -> Void)? =
                call.getBool("hasErrorDialogFactory") == true ? { [weak self] requestId, error in
                    guard let self, self.hasListeners(errorDialogRequestedEvent) else {
                        Task { @MainActor in
                            CheckpointProxy.resolveErrorDialog(requestId: requestId, outcome: ["type": "useDefault"])
                        }
                        return
                    }
                    self.notifyListeners(errorDialogRequestedEvent,
                                         data: ["callId": callId, "requestId": requestId, "error": error])
                } : nil
            var setupFailed = false
            CheckpointProxy.present(
                identifier: identifier,
                callId: callId,
                customVariables: call.getObject("customVariables"),
                presentationMode: call.getString("presentationMode"),
                onPassed: { [weak self] result in
                    self?.notifyListeners("checkpointPassed", data: ["callId": callId, "result": result])
                },
                onError: { code, message in
                    setupFailed = true
                    call.reject(message, code)
                },
                onPaywallPresentationRequested: onPaywallPresentationRequested,
                onErrorDialogRequested: onErrorDialogRequested
            )
            // PHC reports startup failures synchronously. Passing the checkpoint is a separate event.
            if !setupFailed { call.resolve() }
#endif
        }
    }

    @objc func completePaywallPresentation(_ call: CAPPluginCall) {
        guard let requestId = call.getString("requestId") else {
            call.reject("Missing requestId", "BAD_ARGS")
            return
        }
        let result = call.getString("result") ?? "NAVIGATED_BACK"
        Task { @MainActor in
            CheckpointProxy.completePaywallPresentation(requestId: requestId, result: result)
            call.resolve()
        }
    }

    @objc func resolveErrorDialog(_ call: CAPPluginCall) {
        guard let requestId = call.getString("requestId") else {
            call.reject("Missing requestId", "BAD_ARGS")
            return
        }
        var outcome: [String: Any] = ["type": call.getString("type") ?? "useDefault"]
        if let message = call.getString("message"), let buttonTitle = call.getString("buttonTitle") {
            outcome["dialog"] = ["message": message, "buttonTitle": buttonTitle]
        }
        let resolvedOutcome = outcome
        Task { @MainActor in
            CheckpointProxy.resolveErrorDialog(requestId: requestId, outcome: resolvedOutcome)
            call.resolve()
        }
    }

    @objc func detachPaywallPresenter(_ call: CAPPluginCall) {
        guard let callId = call.getString("callId") else {
            call.reject("Missing callId", "BAD_ARGS")
            return
        }
        let activeRequestId = call.getString("activeRequestId")
        Task { @MainActor in
            CheckpointProxy.detachCheckpoint(callId: callId, activePaywallRequestId: activeRequestId)
            call.resolve()
        }
    }

    @objc func detachErrorDialogFactory(_ call: CAPPluginCall) {
        guard let callId = call.getString("callId") else {
            call.reject("Missing callId", "BAD_ARGS")
            return
        }
        Task { @MainActor in
            CheckpointProxy.cancelErrorDialogs(callId: callId)
            call.resolve()
        }
    }
}
