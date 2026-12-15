// Colours and labels for saved order statuses. Kept in a plain module (not a
// "use client" file) so both the admin page (server) and AdminCells (browser)
// can read the values.
export const STATE_COLOR: Record<string, string> = {
  awaiting_deposit: "#8a95b8",
  deposit_detected: "#9b9cf5",
  processing: "#9b9cf5",
  success: "#5fd6a6",
  refunded: "#f4c64e",
  failed: "#ff6b7d",
  expired: "#565f80",
  unverified: "#565f80",
  unknown: "#565f80",
};

export const STATE_LABEL: Record<string, string> = {
  awaiting_deposit: "awaiting deposit",
  deposit_detected: "deposit seen",
  processing: "processing",
  success: "success",
  refunded: "refunded",
  failed: "failed",
  expired: "expired (never paid)",
  unverified: "can't verify",
  unknown: "unknown",
};
