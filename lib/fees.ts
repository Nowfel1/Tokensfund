// TokensFund's own fee — every piece of fee wording on the live site comes
// from this file.
//
// TokensFund charges a fee of at most 0.5% (FEE_PCT), already inside the quote.
// The fee is collected by each provider, so the wording here must match the
// provider settings:
//   - THORChain: Vercel env THOR_AFFILIATE_BPS=50 (and THOR_AFFILIATE set)
//   - Chainflip: Vercel env CHAINFLIP_COMMISSION_BPS=50 (capped at 50 in code)
//   - Changee:   partner fee 0.5% in the Changee dashboard
//   - CCE.Cash:  no fee added; TokensFund earns a share of CCE's own fee
// To change the fee, change FEE_PCT here AND those settings, then redeploy.
// To go back to no fee: set FEE_FREE = true, THOR_AFFILIATE_BPS and
// CHAINFLIP_COMMISSION_BPS unset, Changee 0%.

export const FEE_FREE = false;
export const FEE_PCT = "0.5%";

// Kept under this name because the homepage imports it.
export const FEE_PROMO_ACTIVE = FEE_FREE;

// Short label for badges and trust lines.
export const FEE_SHORT = FEE_FREE ? "No TokensFund fee" : `Fee at most ${FEE_PCT}, in the quote`;

// Homepage badge.
export const FEE_PROMO_LINE = FEE_FREE
  ? "No TokensFund fee — you get each provider's own rate"
  : `TokensFund fee at most ${FEE_PCT}, already in every quote`;

// Lower-case phrase for the end of descriptions:
// "Non-custodial, no account, no KYC for standard swaps, <FEE_PHRASE>."
export const FEE_PHRASE = FEE_FREE ? "no TokensFund fee" : `fee of at most ${FEE_PCT} already in the quote`;

// Homepage "how it works" step.
export const FEE_STEP = FEE_FREE
  ? "Every route quoted at once. The best rate wins — and TokensFund adds no fee on top."
  : "Every route quoted at once. The best rate wins, with our fee already included in the number you see.";

// "What does it cost?" answers on pair pages.
export const FEE_ANSWER = FEE_FREE
  ? "Nothing from TokensFund — we charge no fee, so every quote is the provider's own rate. Each provider's own fees and the blockchains' network fees still apply, and they're already reflected in the quote you see."
  : `Our fee is at most ${FEE_PCT}, and it's already in the quote. So are the route's own fees and the network fee for the payout. You only pay your wallet's normal network fee to send the deposit.`;

// FAQ: "How does TokensFund make money? Do you charge a fee?"
export const FEE_FAQ_ANSWER = FEE_FREE
  ? "Right now, it doesn't. TokensFund charges no fee of its own, so every quote you see is the provider's own rate. Providers' fees and network fees still apply and are already reflected in the quote. If we ever introduce a fee, it will be shown inside the quote before you confirm — never added at the end."
  : `TokensFund charges a fee of at most ${FEE_PCT} per swap. It's already inside the quote, together with the route's own fees and the network fee for the payout. The only extra cost is the network fee your wallet charges to send the deposit.`;

// Terms of service fee clause.
export const FEE_TERMS = FEE_FREE
  ? "TokensFund currently charges no fee of its own. Providers' fees and network fees still apply and are reflected in the quote shown to you. If we introduce a fee, it will be shown in the quote before you confirm a swap."
  : `TokensFund charges a fee of at most ${FEE_PCT}, which is already reflected in the quote shown to you.`;
