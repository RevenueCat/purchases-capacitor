import type { CheckpointResult } from './definitions';

/**
 * Returns whether the exact entitlement identifier is active in the checkpoint's customer snapshot.
 * Includes entitlements held before the checkpoint and those obtained during its flow.
 * Does not fetch customer information or inspect the flow's obtained entitlements.
 *
 * @param result - The result delivered to the checkpoint callback.
 * @param entitlementIdentifier - Entitlement identifier configured in the RevenueCat dashboard. Case-sensitive.
 * @returns True if the snapshot's active entitlements contain the identifier, false otherwise.
 * @experimental This API is experimental and may be changed or removed in a future release.
 */
export function hasEntitlement(result: CheckpointResult, entitlementIdentifier: string): boolean {
  return Object.prototype.hasOwnProperty.call(result.customer.entitlements.active, entitlementIdentifier);
}
