import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { normalizePurchasesError } from '@revenuecat/purchases-typescript-internal-esm';
import type { PurchasesError } from '@revenuecat/purchases-typescript-internal-esm';

import type {
  CheckpointError,
  CheckpointErrorDialogFactory,
  CheckpointErrorDialogOutcome,
  CheckpointParams,
  CheckpointResult,
  PaywallListener,
  PaywallPresentationConfiguration,
  PaywallPresentationParams,
  PaywallPresenter,
  PaywallResult,
  PresentPaywallIfNeededOptions,
  PresentPaywallOptions,
  PurchaseLogic,
  PurchaseLogicResult,
  RevenueCatUIPlugin,
} from './definitions';
import {
  FLOW_PRESENTATION_MODE,
  IOS_PAYWALL_PRESENTATION_STYLE,
  ANDROID_PAYWALL_PRESENTATION_STYLE,
  PAYWALL_PRESENTATION_RESULT,
  PURCHASE_LOGIC_RESULT,
} from './definitions';

/**
 * Internal native plugin interface with native-only methods and events.
 * This is not exported to consumers.
 */
interface RevenueCatUINativePlugin {
  checkpoint(options: {
    identifier: string;
    callId: string;
    customVariables?: Record<string, string | number | boolean>;
    presentationMode: FLOW_PRESENTATION_MODE;
    hasErrorDialogFactory: boolean;
    useCustomPresenter: boolean;
  }): Promise<void>;
  completePaywallPresentation(options: { requestId: string; result: PAYWALL_PRESENTATION_RESULT }): Promise<void>;
  // The dialog is flattened so Android does not have to convert nested JSON objects.
  resolveErrorDialog(options: {
    requestId: string;
    type: CheckpointErrorDialogOutcome['type'];
    message?: string;
    buttonTitle?: string;
  }): Promise<void>;
  detachPaywallPresenter(options: { callId: string; activeRequestId: string | null }): Promise<void>;
  detachErrorDialogFactory(options: { callId: string }): Promise<void>;
  presentPaywall(options: {
    offering?: any;
    useFullScreenPresentation?: boolean;
    displayCloseButton?: boolean;
    hasPaywallListener?: boolean;
    hasPurchaseLogic?: boolean;
    customVariables?: Record<string, string | number | boolean>;
  }): Promise<PaywallResult>;
  presentPaywallIfNeeded(options: {
    offering?: any;
    useFullScreenPresentation?: boolean;
    displayCloseButton?: boolean;
    requiredEntitlementIdentifier: string;
    hasPaywallListener?: boolean;
    hasPurchaseLogic?: boolean;
    customVariables?: Record<string, string | number | boolean>;
  }): Promise<PaywallResult>;
  presentCustomerCenter(): Promise<void>;
  setMockWebResults?(options: { shouldMockWebResults: boolean }): Promise<void>;

  resumePurchaseInitiated(options: { requestId: string; shouldProceed: boolean }): Promise<void>;
  resumePurchaseLogicPurchase(options: {
    requestId: string;
    result: string;
    error?: { code?: string; message?: string };
  }): Promise<void>;
  resumePurchaseLogicRestore(options: {
    requestId: string;
    result: string;
    error?: { code?: string; message?: string };
  }): Promise<void>;

  addListener(eventName: string, listener: (data: any) => void): Promise<PluginListenerHandle>;
  removeAllListeners(): Promise<void>;
}

const nativePlugin = registerPlugin<RevenueCatUINativePlugin>('RevenueCatUI', {
  web: () => import('./web').then((m) => new m.RevenueCatUIWeb()),
});

function assertValidPresentationConfiguration(
  config: unknown,
): asserts config is PaywallPresentationConfiguration | undefined {
  if (config === undefined) {
    return;
  }
  if (typeof config !== 'object' || config === null) {
    throw new Error(`Invalid presentationConfiguration: expected an object or undefined.`);
  }
  const { ios, android } = config as Record<string, unknown>;
  const validIos = Object.values(IOS_PAYWALL_PRESENTATION_STYLE) as string[];
  const validAndroid = Object.values(ANDROID_PAYWALL_PRESENTATION_STYLE) as string[];
  if (ios !== undefined && !validIos.includes(ios as string)) {
    throw new Error(`Invalid presentationConfiguration.ios "${String(ios)}". Expected one of: ${validIos.join(', ')}.`);
  }
  if (android !== undefined && !validAndroid.includes(android as string)) {
    throw new Error(
      `Invalid presentationConfiguration.android "${String(android)}". Expected one of: ${validAndroid.join(', ')}.`,
    );
  }
}

function resolveNativePresentationOptions(config?: PaywallPresentationConfiguration): {
  useFullScreenPresentation?: boolean;
} {
  if (!config) {
    return {};
  }
  // iOS full-screen takes precedence as the flag that the native bridge understands
  if (config.ios === IOS_PAYWALL_PRESENTATION_STYLE.FULL_SCREEN) {
    return { useFullScreenPresentation: true };
  }
  return {};
}

function serializeResultForNative(result: PurchaseLogicResult): {
  result: string;
  error?: { code?: string; message?: string };
} {
  if (result.result === PURCHASE_LOGIC_RESULT.ERROR && 'error' in result && result.error) {
    return {
      result: result.result,
      error: {
        code: result.error.code,
        message: result.error.message,
      },
    };
  }
  return { result: result.result };
}

async function presentWithListenerSupport(
  nativeMethod: (options: any) => Promise<PaywallResult>,
  options: any,
  listener?: PaywallListener,
  purchaseLogic?: PurchaseLogic,
): Promise<PaywallResult> {
  const handles: PluginListenerHandle[] = [];

  try {
    // Register PaywallListener event handlers
    if (listener) {
      if (listener.onPurchaseStarted) {
        const cb = listener.onPurchaseStarted;
        handles.push(
          await nativePlugin.addListener('onPurchaseStarted', (data: any) => {
            cb({ packageBeingPurchased: data.packageBeingPurchased ?? data });
          }),
        );
      }
      if (listener.onPurchaseCompleted) {
        const cb = listener.onPurchaseCompleted;
        handles.push(
          await nativePlugin.addListener('onPurchaseCompleted', (data: any) => {
            cb({
              customerInfo: data.customerInfo,
              storeTransaction: data.storeTransaction,
            });
          }),
        );
      }
      if (listener.onPurchaseError) {
        const cb = listener.onPurchaseError;
        handles.push(
          await nativePlugin.addListener('onPurchaseError', (data: any) => {
            cb({ error: normalizePurchasesError(data.error ?? data) as PurchasesError });
          }),
        );
      }
      if (listener.onPurchaseCancelled) {
        const cb = listener.onPurchaseCancelled;
        handles.push(
          await nativePlugin.addListener('onPurchaseCancelled', () => {
            cb();
          }),
        );
      }
      if (listener.onRestoreStarted) {
        const cb = listener.onRestoreStarted;
        handles.push(
          await nativePlugin.addListener('onRestoreStarted', () => {
            cb();
          }),
        );
      }
      if (listener.onRestoreCompleted) {
        const cb = listener.onRestoreCompleted;
        handles.push(
          await nativePlugin.addListener('onRestoreCompleted', (data: any) => {
            cb({ customerInfo: data.customerInfo ?? data });
          }),
        );
      }
      if (listener.onRestoreError) {
        const cb = listener.onRestoreError;
        handles.push(
          await nativePlugin.addListener('onRestoreError', (data: any) => {
            cb({ error: normalizePurchasesError(data.error ?? data) as PurchasesError });
          }),
        );
      }
      if (listener.onWebCheckoutOpened) {
        const cb = listener.onWebCheckoutOpened;
        handles.push(
          await nativePlugin.addListener('onWebCheckoutOpened', () => {
            cb();
          }),
        );
      }
      if (listener.onUrlOpened) {
        const cb = listener.onUrlOpened;
        handles.push(
          await nativePlugin.addListener('onUrlOpened', (data: any) => {
            cb({ url: data.url });
          }),
        );
      }
      if (listener.onInteraction) {
        handles.push(await nativePlugin.addListener('onInteraction', listener.onInteraction));
      }
    }

    // Always register onPurchaseInitiated so we auto-resume when the user
    // doesn't provide an onPurchaseInitiated callback — otherwise the
    // purchase flow hangs waiting for a resume that never comes.
    // This must be outside the `if (listener)` block because the native
    // delegate adapter always fires this event (even with purchaseLogic only).
    const onPurchaseInitiatedCb = listener?.onPurchaseInitiated;
    handles.push(
      await nativePlugin.addListener('onPurchaseInitiated', (data: any) => {
        const requestId: string = data.requestId;
        const packageBeingPurchased = data.package ?? data.packageBeingPurchased;
        if (onPurchaseInitiatedCb) {
          onPurchaseInitiatedCb({
            packageBeingPurchased,
            resumable: {
              resume(shouldProceed = true) {
                nativePlugin.resumePurchaseInitiated({ requestId, shouldProceed });
              },
            },
          });
        } else {
          // No callback provided — auto-proceed with the purchase.
          nativePlugin.resumePurchaseInitiated({ requestId, shouldProceed: true });
        }
      }),
    );

    // Register PurchaseLogic event handlers
    if (purchaseLogic) {
      handles.push(
        await nativePlugin.addListener('onPerformPurchaseRequest', async (data: any) => {
          const requestId: string = data.requestId;
          const packageToPurchase = data.package ?? data.packageBeingPurchased ?? data.packageToPurchase;
          try {
            const result = await purchaseLogic.performPurchase({ packageToPurchase });
            await nativePlugin.resumePurchaseLogicPurchase({
              requestId,
              ...serializeResultForNative(result),
            });
          } catch (e: any) {
            await nativePlugin.resumePurchaseLogicPurchase({
              requestId,
              result: PURCHASE_LOGIC_RESULT.ERROR,
              error: { message: e?.message ?? 'Unknown error' },
            });
          }
        }),
      );
      handles.push(
        await nativePlugin.addListener('onPerformRestoreRequest', async (data: any) => {
          const requestId: string = data.requestId;
          try {
            const result = await purchaseLogic.performRestore();
            await nativePlugin.resumePurchaseLogicRestore({
              requestId,
              ...serializeResultForNative(result),
            });
          } catch (e: any) {
            await nativePlugin.resumePurchaseLogicRestore({
              requestId,
              result: PURCHASE_LOGIC_RESULT.ERROR,
              error: { message: e?.message ?? 'Unknown error' },
            });
          }
        }),
      );
    }

    // Call native with serializable-only options
    const nativeOptions = {
      ...options,
      hasPaywallListener: !!listener,
      hasPurchaseLogic: !!purchaseLogic,
    };
    // Remove non-serializable fields
    delete nativeOptions.listener;
    delete nativeOptions.purchaseLogic;

    return await nativeMethod(nativeOptions);
  } finally {
    // Clean up all registered listeners
    for (const handle of handles) {
      await handle.remove();
    }
  }
}

const checkpointCallIdPrefix = `${Date.now()}-${Math.random()}`;
let nextCheckpointCallId = 0;
let globalPaywallPresenter: PaywallPresenter | null = null;
let globalErrorDialogFactory: CheckpointErrorDialogFactory | null = null;

const warnCheckpoint = (message: string) => (error: unknown) => console.warn(`[RevenueCatUI] ${message}`, error);

function toErrorDialogOutcome(value: unknown): CheckpointErrorDialogOutcome {
  if (typeof value === 'object' && value !== null) {
    const outcome = value as { type?: unknown; dialog?: unknown };
    if (outcome.type === 'useDefault' || outcome.type === 'suppress') {
      return { type: outcome.type };
    }
    if (outcome.type === 'show' && typeof outcome.dialog === 'object' && outcome.dialog !== null) {
      const { message, primaryButtonTitle } = outcome.dialog as { message?: unknown; primaryButtonTitle?: unknown };
      if (
        typeof message === 'string' &&
        message.length > 0 &&
        typeof primaryButtonTitle === 'string' &&
        primaryButtonTitle.length > 0
      ) {
        return { type: 'show', dialog: { message, primaryButtonTitle } };
      }
    }
  }
  throw new Error(
    'errorDialogFactory must return a show outcome with non-empty message and primaryButtonTitle, useDefault, or suppress.',
  );
}

const RevenueCatUI: RevenueCatUIPlugin = {
  async checkpoint(
    identifier: string,
    onPassed: (result: CheckpointResult) => void,
    params: CheckpointParams = {},
  ): Promise<() => Promise<void>> {
    if (Capacitor.getPlatform() !== 'ios' && Capacitor.getPlatform() !== 'android') {
      throw new Error('[RevenueCatUI] Checkpoints require a native iOS or Android build.');
    }
    const callId = `${checkpointCallIdPrefix}-${++nextCheckpointCallId}`;
    const paywallPresenter = params.paywallPresenter === undefined ? globalPaywallPresenter : params.paywallPresenter;
    const errorDialogFactory = params.errorDialogFactory ?? globalErrorDialogFactory;
    let active = true;
    let detached = false;
    let activePaywallRequestId: string | null = null;
    const handles: PluginListenerHandle[] = [];
    let removal: Promise<void> | undefined;
    const removeListeners = (): Promise<void> => {
      active = false;
      return (removal ??= Promise.all(handles.map((handle) => handle.remove())).then(() => undefined));
    };
    const removeListenersLater = () =>
      void removeListeners().catch(warnCheckpoint('Failed to remove checkpoint listener:'));

    try {
      // Register before starting: an unconfigured checkpoint identifier may pass immediately.
      handles.push(
        await nativePlugin.addListener('checkpointPassed', (event: { callId: string; result: CheckpointResult }) => {
          if (!active || event.callId !== callId) return;
          removeListenersLater();
          onPassed(event.result);
        }),
      );
      if (errorDialogFactory) {
        handles.push(
          await nativePlugin.addListener(
            'checkpointErrorDialogRequested',
            async (event: { callId: string; requestId: string; error: CheckpointError }) => {
              if (detached || event.callId !== callId) return;
              let outcome: CheckpointErrorDialogOutcome = { type: 'useDefault' };
              try {
                outcome = toErrorDialogOutcome(await errorDialogFactory(event.error));
              } catch (error) {
                warnCheckpoint('Using the default checkpoint error dialog because errorDialogFactory failed:')(error);
              }
              if (detached) return;
              const dialog =
                outcome.type === 'show'
                  ? { message: outcome.dialog.message, buttonTitle: outcome.dialog.primaryButtonTitle }
                  : {};
              await nativePlugin
                .resolveErrorDialog({ requestId: event.requestId, type: outcome.type, ...dialog })
                .catch(warnCheckpoint('Failed to resolve checkpoint error dialog:'));
            },
          ),
        );
      }
      if (paywallPresenter) {
        handles.push(
          await nativePlugin.addListener(
            'checkpointPaywallPresentation',
            (event: { callId: string; requestId: string; params: PaywallPresentationParams }) => {
              // After detach, native already backed out requests that had not reached the presenter.
              if (detached || event.callId !== callId) return;
              activePaywallRequestId = event.requestId;
              let didComplete = false;
              const complete = (result: PAYWALL_PRESENTATION_RESULT) => {
                if (didComplete) return;
                didComplete = true;
                activePaywallRequestId = null;
                void nativePlugin
                  .completePaywallPresentation({ requestId: event.requestId, result })
                  .catch(warnCheckpoint('Failed to complete checkpoint paywall presentation:'));
                if (result === PAYWALL_PRESENTATION_RESULT.NAVIGATED_BACK) {
                  removeListenersLater();
                }
              };
              const presentationParams = { ...event.params, customVariables: event.params.customVariables ?? {} };
              try {
                Promise.resolve(paywallPresenter(presentationParams, complete)).catch(() =>
                  complete(PAYWALL_PRESENTATION_RESULT.NAVIGATED_BACK),
                );
              } catch {
                complete(PAYWALL_PRESENTATION_RESULT.NAVIGATED_BACK);
              }
            },
          ),
        );
      }
      await nativePlugin.checkpoint({
        identifier,
        callId,
        ...(params.customVariables !== undefined ? { customVariables: params.customVariables } : {}),
        presentationMode: params.presentationMode ?? FLOW_PRESENTATION_MODE.DEFAULT,
        hasErrorDialogFactory: errorDialogFactory != null,
        useCustomPresenter: paywallPresenter != null,
      });
    } catch (error) {
      detached = true;
      await removeListeners().catch(warnCheckpoint('Failed to remove checkpoint listener:'));
      throw error;
    }

    return async (): Promise<void> => {
      const detaching: Promise<void>[] = [];
      if (!detached) {
        detached = true;
        if (paywallPresenter) {
          detaching.push(nativePlugin.detachPaywallPresenter({ callId, activeRequestId: activePaywallRequestId }));
        }
        if (errorDialogFactory) {
          detaching.push(nativePlugin.detachErrorDialogFactory({ callId }));
        }
      }
      await Promise.all([removeListeners(), ...detaching]);
    };
  },

  setPaywallPresenter(presenter: PaywallPresenter | null): void {
    globalPaywallPresenter = presenter;
  },

  setErrorDialogFactory(factory: CheckpointErrorDialogFactory | null): void {
    globalErrorDialogFactory = factory;
  },

  async presentPaywall(options?: PresentPaywallOptions): Promise<PaywallResult> {
    assertValidPresentationConfiguration(options?.presentationConfiguration);

    const { presentationConfiguration, listener, purchaseLogic, ...rest } = options ?? {};
    const nativeOpts = {
      ...rest,
      ...resolveNativePresentationOptions(presentationConfiguration),
    };

    if (!listener && !purchaseLogic) {
      return nativePlugin.presentPaywall(nativeOpts);
    }

    return presentWithListenerSupport((opts) => nativePlugin.presentPaywall(opts), nativeOpts, listener, purchaseLogic);
  },

  async presentPaywallIfNeeded(options: PresentPaywallIfNeededOptions): Promise<PaywallResult> {
    assertValidPresentationConfiguration(options?.presentationConfiguration);

    const { presentationConfiguration, listener, purchaseLogic, ...rest } = options;
    const nativeOpts = {
      ...rest,
      ...resolveNativePresentationOptions(presentationConfiguration),
    };

    if (!listener && !purchaseLogic) {
      return nativePlugin.presentPaywallIfNeeded(nativeOpts);
    }

    return presentWithListenerSupport(
      (opts) => nativePlugin.presentPaywallIfNeeded(opts),
      nativeOpts,
      listener,
      purchaseLogic,
    );
  },

  async presentCustomerCenter(): Promise<void> {
    return nativePlugin.presentCustomerCenter();
  },

  setMockWebResults: nativePlugin.setMockWebResults
    ? async (options: { shouldMockWebResults: boolean }): Promise<void> => {
        return nativePlugin.setMockWebResults!(options);
      }
    : undefined,

  addListener(eventName: 'paywallDisplayed' | 'paywallDismissed', listener: () => void): Promise<PluginListenerHandle> {
    return nativePlugin.addListener(eventName, listener);
  },

  removeAllListeners(): Promise<void> {
    return nativePlugin.removeAllListeners();
  },
};

export * from './definitions';
export { hasEntitlement } from './checkpoints';
export { PAYWALL_RESULT } from '@revenuecat/purchases-typescript-internal-esm';
export { RevenueCatUI };
