const celebratedOrders = new Set<string>();

/**
 * Returns true if this orderCode has not been celebrated yet (and marks it).
 * Prevents duplicate toasts when both Socket.IO payment:success and
 * GET /payments/status/:orderCode confirm the same order.
 */
export function claimOrderCelebration(
  orderCode?: string | number | null
): boolean {
  if (orderCode === null || orderCode === undefined || orderCode === "") {
    return true;
  }
  const key = String(orderCode);
  if (celebratedOrders.has(key)) return false;
  celebratedOrders.add(key);
  if (celebratedOrders.size > 50) {
    const oldest = celebratedOrders.values().next().value;
    if (oldest) celebratedOrders.delete(oldest);
  }
  return true;
}
