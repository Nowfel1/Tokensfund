import type { ProviderId } from "./types";
import { LIVE_PROVIDERS } from "./assets";

// Display names and short marks for every provider TokensFund has used.
// Pages build their provider lists from LIVE_PROVIDERS (lib/assets.ts), so
// adding or removing a provider there updates the text everywhere.
export const PROVIDER_INFO: Record<ProviderId, { name: string; mark: string }> = {
  thorchain: { name: "THORChain", mark: "TC" },
  chainflip: { name: "Chainflip", mark: "CF" },
  changee: { name: "Changee", mark: "CG" },
  cce: { name: "CCE.Cash", mark: "CC" },
};

/** Live providers in a fixed display order. */
const DISPLAY_ORDER: ProviderId[] = ["thorchain", "chainflip", "changee", "cce"];
export const LIVE_PROVIDERS_ORDERED: ProviderId[] = [
  ...DISPLAY_ORDER.filter((p) => LIVE_PROVIDERS.includes(p)),
  ...LIVE_PROVIDERS.filter((p) => !DISPLAY_ORDER.includes(p)),
];

/** "THORChain, Chainflip, Changee and CCE.Cash" (or "... or ..."). */
export function liveProviderList(conj: "and" | "or" = "and"): string {
  const names = LIVE_PROVIDERS_ORDERED.map((p) => PROVIDER_INFO[p].name);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${conj} ${names[names.length - 1]}`;
}

/** Routes with no company behind them. The others are instant exchangers. */
const PROTOCOLS: ProviderId[] = ["thorchain", "chainflip"];
export const isProtocol = (p: ProviderId) => PROTOCOLS.includes(p);

// Two routes don't use the refund address from the form: THORChain pays back the
// wallet that sent the deposit, and so does CCE.Cash (its API isn't given one).
const REFUNDS_TO_SENDER: ProviderId[] = ["thorchain", "cce"];

/** What to tell a customer who picked one of those routes, or null. */
export function refundNote(routes: ProviderId[], fromId: string): string | null {
  const names = routes.filter((p) => REFUNDS_TO_SENDER.includes(p)).map((p) => PROVIDER_INFO[p].name);
  if (!names.length) return null;
  const who = names.join(" and ");
  return fromId === "XMR"
    ? `Monero hides the sender, so ${who} can only refund you through its support. Save your order link: it shows the reference they ask for.`
    : `${who} ${names.length > 1 ? "send" : "sends"} refunds to the wallet you pay from, so pay from your own wallet, not from an exchange.`;
}

export const PROVIDERS_AND = liveProviderList("and");
export const PROVIDERS_OR = liveProviderList("or");
