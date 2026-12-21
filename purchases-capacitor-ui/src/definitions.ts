import type { PluginListenerHandle } from '@capacitor/core';
import type {
  CustomerInfo,
  PaywallInteractionEvent,
  PurchasesError,
  PurchasesOffering,
  PurchasesPackage,
  PurchasesStoreTransaction,
  PurchasesEntitlementInfo,
  PurchasesStoreProduct,
} from '@revenuecat/purchases-typescript-internal-esm';
import { PAYWALL_RESULT } from '@revenuecat/purchases-typescript-internal-esm';

/**
 * How the native SDK presents the flow selected by a checkpoint.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export enum FLOW_PRESENTATION_MODE {
  /** Let the native SDK choose how to present the flow. */
  DEFAULT = 'DEFAULT',
  /** Present the flow as a modal that covers the whole screen. */
  MODAL_FULL_SCREEN = 'MODAL_FULL_SCREEN',
  /** Present the flow as a modal sheet over the app's content. */
  MODAL_SHEET = 'MODAL_SHEET',
}

/**
 * An entitlement that became active during a checkpoint flow.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface ObtainedEntitlement {
  /** Details of the entitlement that became active. */
  entitlementInfo: PurchasesEntitlementInfo;
}

/**
 * A product whose purchase was newly reported during a checkpoint flow.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface ObtainedProduct {
  /** Store details of the product. */
  product: PurchasesStoreProduct;
}

/**
 * Entitlements and products obtained during a completed checkpoint flow.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface FlowResult {
  /** Entitlements active after the flow that were not active before it started. */
  obtainedEntitlements: ObtainedEntitlement[];
  /** Products from the flow's offerings with new purchases reported, including renewals and repeat purchases. */
  obtainedProducts: ObtainedProduct[];
}

/**
 * The flow result and customer information delivered when a checkpoint passes.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface CheckpointResult {
  /** Result of the completed flow, or null if no flow needed to be presented. */
  flow: FlowResult | null;
  /** Customer information after passing the checkpoint. */
  customer: CustomerInfo;
}

/**
 * Optional settings for a checkpoint flow.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface CheckpointParams {
  /** Custom values for checkpoint targeting and the presented flow. Supports strings, numbers and booleans. */
  customVariables?: Record<string, string | number | boolean>;
  /** How to present the flow. Defaults to FLOW_PRESENTATION_MODE.DEFAULT. */
  presentationMode?: FLOW_PRESENTATION_MODE;
  /**
   * Overrides the app-wide error dialog factory for this checkpoint. Omit this option or
   * pass `undefined` to inherit the app-wide factory.
   *
   * @experimental This API is experimental and may be changed or removed in a future release.
   */
  errorDialogFactory?: CheckpointErrorDialogFactory | undefined;
  /**
   * Overrides the global presenter. Use `undefined` for the global default or `null` for the SDK presenter.
   *
   * @experimental This API is experimental and may be changed or removed in a future release.
   */
  paywallPresenter?: PaywallPresenter | null;
}

export interface RevenueCatUIPlugin {
  /**
   * Starts a checkpoint configured in the RevenueCat dashboard.
   * Requires Purchases to be configured and a native iOS 15+ or Android build.
   *
   * Continue your app inside the callback passed as the second argument.
   * The callback runs at most once, when the checkpoint lets the user continue.
   * It is not called if the user dismisses the flow, an error blocks it, or another checkpoint is already presenting.
   * The native SDK handles error dialogs using the factory selected for this call, if any.
   *
   * Await this method to finish setup and receive a function that stops listening for the callback.
   * Call that function when the screen closes. It is safe to call more than once.
   * Stopping the callback does not dismiss the flow or pass the checkpoint. Setup errors reject the promise.
   *
   * @experimental This API is experimental and may be changed or removed in a future release.
   *
   * @param identifier - Checkpoint identifier configured in the RevenueCat dashboard.
   * @param onPassed - Callback to continue the app, with customer information and any completed flow result.
   * @param params - Optional custom variables, presentation mode, and per-call overrides.
   * @returns A promise that resolves after setup with an async function to stop listening for the callback.
   */
  checkpoint(
    identifier: string,
    onPassed: (result: CheckpointResult) => void,
    params?: CheckpointParams,
  ): Promise<() => Promise<void>>;

  /**
   * Sets the default app-owned presenter for checkpoint-selected offerings. A per-checkpoint
   * `paywallPresenter` overrides this handler. Pass `null` to restore the SDK presenter.
   * Changes affect future checkpoint calls. Each call captures its presenter when `checkpoint` is called,
   * even if presentation starts after the global presenter changes.
   *
   * @experimental This API is experimental and may be changed or removed in a future release.
   *
   * @param presenter - The presenter to use, or null for the SDK presenter.
   */
  setPaywallPresenter(presenter: PaywallPresenter | null): void;

  /**
   * Sets or replaces the app-wide error dialog factory for explicit `checkpoint()` calls.
   * Pass `null` to clear it. Each checkpoint captures its factory when called, so changes
   * affect only future calls. Use `CheckpointParams.errorDialogFactory` to override it.
   *
   * @experimental This API is experimental and may be changed or removed in a future release.
   * @param factory - The factory to use, or null to restore the SDK's default dialogs.
   */
  setErrorDialogFactory(factory: CheckpointErrorDialogFactory | null): void;

  /**
   * Presents a paywall configured in the RevenueCat dashboard.
   * @param options The options for presenting the paywall.
   * @returns A PaywallResult indicating what happened during the paywall presentation.
   */
  presentPaywall(options?: PresentPaywallOptions): Promise<PaywallResult>;

  /**
   * Presents a paywall only if the user does not have the specified entitlement.
   * @param options The options for presenting the paywall if needed.
   * @returns A PaywallResult indicating what happened during the paywall presentation.
   */
  presentPaywallIfNeeded(options: PresentPaywallIfNeededOptions): Promise<PaywallResult>;

  /**
   * Presents the customer center where users can manage their subscriptions.
   */
  presentCustomerCenter(): Promise<void>;

  /**
   * Used for web only. Enables or disables returning mock results instead of rejecting promises with "not supported".
   * For testing purposes only.
   * @param options Options for mock web results
   */
  setMockWebResults?(options: { shouldMockWebResults: boolean }): Promise<void>;

  /**
   * Listen for when a paywall is displayed or dismissed.
   * @param eventName The event to listen for
   * @param listener The listener to call when the event is triggered
   */
  addListener(eventName: 'paywallDisplayed' | 'paywallDismissed', listener: () => void): Promise<PluginListenerHandle>;

  /**
   * Remove all listeners for this plugin.
   */
  removeAllListeners(): Promise<void>;
}

/**
 * Object passed to onPurchaseInitiated that allows the developer to
 * control when (and whether) the purchase flow continues.
 * The developer can store this and call resume() asynchronously
 * (e.g., after an auth flow on a different screen).
 */
export interface PurchaseResumable {
  /** Call to proceed with or cancel the purchase. Defaults to true (proceed). */
  resume(shouldProceed?: boolean): void;
}

/**
 * Callbacks for observing paywall lifecycle events such as purchases,
 * restores, and errors. All callbacks are optional.
 *
 * Pass as `listener` in {@link PresentPaywallOptions} to receive events
 * while the paywall is displayed.
 */
export interface PaywallListener {
  /** Called when a purchase begins for a package. */
  onPurchaseStarted?: (args: { packageBeingPurchased: PurchasesPackage }) => void;
  /** Called when a purchase completes successfully. */
  onPurchaseCompleted?: (args: { customerInfo: CustomerInfo; storeTransaction: PurchasesStoreTransaction }) => void;
  /** Called when a purchase fails with an error. */
  onPurchaseError?: (args: { error: PurchasesError }) => void;
  /** Called when the user cancels a purchase. */
  onPurchaseCancelled?: () => void;
  /** Called when a restore operation begins. */
  onRestoreStarted?: () => void;
  /** Called when a restore operation completes successfully. */
  onRestoreCompleted?: (args: { customerInfo: CustomerInfo }) => void;
  /** Called when a restore operation fails with an error. */
  onRestoreError?: (args: { error: PurchasesError }) => void;
  /** Called when the user taps a web checkout CTA and leaves the app to complete payment externally. */
  onWebCheckoutOpened?: () => void;
  /** Called when the paywall opens a URL from a button destination or a text link. Not called for web checkout. */
  onUrlOpened?: (args: { url: string }) => void;
  /**
   * Called when the user interacts with a paywall control such as a tab, a package or the purchase
   * button. The event carries the documented snake_case `paywall_component_interacted` properties.
   * See https://rev.cat/paywall-interaction-events for the keys each component type sends.
   */
  onInteraction?: (event: PaywallInteractionEvent) => void;
  /**
   * Called before the payment sheet is displayed, allowing the app to gate
   * the purchase flow (e.g., require authentication first).
   *
   * The developer receives a {@link PurchaseResumable} that can be stored
   * and called asynchronously. Call `resumable.resume(true)` to proceed
   * with the purchase, or `resumable.resume(false)` to cancel it.
   *
   * If this callback is not provided, the purchase proceeds automatically.
   */
  onPurchaseInitiated?: (args: { packageBeingPurchased: PurchasesPackage; resumable: PurchaseResumable }) => void;
}

/**
 * Custom purchase and restore handlers for apps that manage their own
 * purchase flow (`purchasesAreCompletedBy: MY_APP`).
 *
 * When provided in {@link PresentPaywallOptions}, the paywall delegates
 * purchase and restore operations to these handlers instead of using
 * RevenueCat's built-in purchase flow.
 */
export interface PurchaseLogic {
  /**
   * Called when the user initiates a purchase from the paywall.
   * Perform the purchase using your own payment system and return the result.
   */
  performPurchase: (args: { packageToPurchase: PurchasesPackage }) => Promise<PurchaseLogicResult>;
  /**
   * Called when the user initiates a restore from the paywall.
   * Perform the restore using your own system and return the result.
   */
  performRestore: () => Promise<PurchaseLogicResult>;
}

/**
 * The result of a custom purchase or restore operation performed by {@link PurchaseLogic}.
 */
export type PurchaseLogicResult =
  | { result: PURCHASE_LOGIC_RESULT.SUCCESS }
  | { result: PURCHASE_LOGIC_RESULT.CANCELLATION }
  | { result: PURCHASE_LOGIC_RESULT.ERROR; error?: PurchasesError };

/**
 * Possible outcomes from a custom {@link PurchaseLogic} operation.
 */
export enum PURCHASE_LOGIC_RESULT {
  /** The purchase or restore completed successfully. */
  SUCCESS = 'SUCCESS',
  /** The user cancelled the purchase or restore. */
  CANCELLATION = 'CANCELLATION',
  /** The purchase or restore failed with an error. */
  ERROR = 'ERROR',
}

/** Presentation styles available for paywalls on iOS. */
export type IOSPaywallPresentationStyle =
  (typeof IOS_PAYWALL_PRESENTATION_STYLE)[keyof typeof IOS_PAYWALL_PRESENTATION_STYLE];
/** @see {@link IOSPaywallPresentationStyle} */
export const IOS_PAYWALL_PRESENTATION_STYLE = {
  /** Presents the paywall in full-screen mode. */
  FULL_SCREEN: 'FULL_SCREEN',
  /** Presents the paywall as a sheet. This is the default on iOS. */
  SHEET: 'SHEET',
} as const;

/** Presentation styles available for paywalls on Android. */
export type AndroidPaywallPresentationStyle =
  (typeof ANDROID_PAYWALL_PRESENTATION_STYLE)[keyof typeof ANDROID_PAYWALL_PRESENTATION_STYLE];
/** @see {@link AndroidPaywallPresentationStyle} */
export const ANDROID_PAYWALL_PRESENTATION_STYLE = {
  /** Presents the paywall in full-screen mode. This is the default on Android. */
  FULL_SCREEN: 'FULL_SCREEN',
} as const;

/**
 * Per-platform configuration for how a paywall is presented.
 * Use the convenience presets {@link PaywallPresentationConfiguration.FULL_SCREEN}
 * or {@link PaywallPresentationConfiguration.DEFAULT}, or provide a custom
 * configuration with per-platform styles.
 */
export interface PaywallPresentationConfiguration {
  /** Presentation style on iOS. Defaults to sheet if not specified. */
  ios?: IOSPaywallPresentationStyle;
  /** Presentation style on Android. Defaults to full-screen if not specified. */
  android?: AndroidPaywallPresentationStyle;
}

/** Convenience presets for {@link PaywallPresentationConfiguration}. */
export const PaywallPresentationConfiguration = {
  /** Full-screen presentation on all platforms. */
  FULL_SCREEN: {
    ios: IOS_PAYWALL_PRESENTATION_STYLE.FULL_SCREEN,
    android: ANDROID_PAYWALL_PRESENTATION_STYLE.FULL_SCREEN,
  } as PaywallPresentationConfiguration,
  /** Default presentation: sheet on iOS, full-screen on Android. */
  DEFAULT: {
    ios: IOS_PAYWALL_PRESENTATION_STYLE.SHEET,
    android: ANDROID_PAYWALL_PRESENTATION_STYLE.FULL_SCREEN,
  } as PaywallPresentationConfiguration,
} as const;

export interface PresentPaywallOptions {
  /**
   * The offering to present.
   * If not provided, the current offering will be used.
   */
  offering?: PurchasesOffering;

  /**
   * Controls how the paywall is presented on each platform.
   * Use `PaywallPresentationConfiguration.FULL_SCREEN` for full-screen on all platforms,
   * or provide a custom configuration with per-platform styles.
   * Defaults to sheet on iOS and full-screen on Android.
   */
  presentationConfiguration?: PaywallPresentationConfiguration;

  /**
   * Whether to display a close button on the paywall.
   * Only applicable for original template paywalls, ignored for V2 Paywalls.
   */
  displayCloseButton?: boolean;

  /**
   * Optional listener for paywall lifecycle events such as purchase
   * completion, restoration, and errors.
   */
  listener?: PaywallListener;

  /**
   * Optional custom purchase/restore logic for when
   * `purchasesAreCompletedBy` is set to `MY_APP`.
   */
  purchaseLogic?: PurchaseLogic;

  /**
   * Optional custom variables for paywall text substitution.
   * Variables can be referenced in paywalls using the `{{ custom.variable_name }}` syntax.
   * Keys must start with a letter and contain only alphanumeric characters and underscores.
   */
  customVariables?: Record<string, string | number | boolean>;
}

export interface PresentPaywallIfNeededOptions extends PresentPaywallOptions {
  /**
   * The identifier of the entitlement that is required.
   * The paywall will only be presented if the user doesn't have this entitlement.
   */
  requiredEntitlementIdentifier: string;
}

// Using the enum from purchases-typescript-internal-esm instead of defining our own
export { PAYWALL_RESULT as PaywallResultEnum };
export type { PaywallInteractionEvent } from '@revenuecat/purchases-typescript-internal-esm';

export interface PaywallResult {
  /**
   * The result of the paywall presentation.
   */
  result: PAYWALL_RESULT;
}

/**
 * What kind of failure the native SDK needs an error dialog for.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export type CheckpointErrorKind = 'flowCouldNotBeShown' | 'flowActionFailed' | 'flowResultSyncFailed';

/**
 * A checkpoint error passed to a {@link CheckpointErrorDialogFactory}.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface CheckpointError {
  /** What kind of failure happened. */
  kind: CheckpointErrorKind;
  /** The native error code. */
  code: number;
  /** The native error message. */
  message: string;
}

/**
 * The content of the native error dialog.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface CheckpointErrorDialog {
  /** The message shown in the dialog. Must not be empty. */
  message: string;
  /** The title of the button that dismisses the dialog. Must not be empty. */
  primaryButtonTitle: string;
}

/**
 * What to do with a checkpoint error. The SDK owns dialog presentation and acknowledgement.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export type CheckpointErrorDialogOutcome =
  { type: 'show'; dialog: CheckpointErrorDialog } | { type: 'useDefault' } | { type: 'suppress' };

/**
 * Chooses custom dialog content, the SDK's default dialog, or no dialog for each checkpoint
 * error, including synchronization errors after a custom paywall presenter completes.
 * The SDK waits for the result. Throwing, rejecting, or returning an invalid outcome
 * uses the SDK's default dialog.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export type CheckpointErrorDialogFactory = (
  error: CheckpointError,
) => CheckpointErrorDialogOutcome | Promise<CheckpointErrorDialogOutcome>;

/**
 * How an app-owned checkpoint paywall presentation ended.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export enum PAYWALL_PRESENTATION_RESULT {
  /** The user continued. Permit checkpoint continuation after purchase synchronization. */
  CONTINUED = 'CONTINUED',
  /** The user closed the paywall. Permit checkpoint continuation after purchase synchronization. */
  CLOSED = 'CLOSED',
  /** The user navigated back. Stop the checkpoint without calling `onPassed`. */
  NAVIGATED_BACK = 'NAVIGATED_BACK',
}

/**
 * What a {@link PaywallPresenter} needs to present a checkpoint-selected offering.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export interface PaywallPresentationParams {
  /** Identifier of the checkpoint that selected the offering. */
  checkpointIdentifier: string;
  /** Custom variables passed to the checkpoint. */
  customVariables: Record<string, string | number | boolean>;
  /** How the checkpoint asked for the flow to be presented. */
  presentationMode: FLOW_PRESENTATION_MODE;
  /** The offering to present. */
  offering: PurchasesOffering;
}

/**
 * Presents a checkpoint-selected offering. Dismiss the app-owned UI, then call completion.
 * Throwing or rejecting a returned promise reports NAVIGATED_BACK. Resolving a promise alone
 * does not complete presentation; the completion callback determines the outcome.
 *
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export type PaywallPresenter = (
  params: PaywallPresentationParams,
  completion: (result: PAYWALL_PRESENTATION_RESULT) => void,
) => void | Promise<void>;
