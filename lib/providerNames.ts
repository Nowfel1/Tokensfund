import type { ProviderId } from "./types";
import { LIVE_PROVIDERS } from "./assets";

// Display names and short marks for every provider TokensFund has used.
// Pages build their provider lists from LIVE_PROVIDERS (lib/assets.ts), so
// adding or removing a provider there updates the text everywhere.
export const PROVIDER_INFO: Record<ProviderId, { name: string; mark: string }> = {
  thorchain: { name: "THORChain", mark: "TC" },
  changee: { name: "Changee", mark: "CG" },
  cce: { name: "CCE.Cash", mark: "CC" },
};

/** Live providers in a fixed display order. */
const DISPLAY_ORDER: ProviderId[] = ["thorchain", "changee", "cce"];
export const LIVE_PROVIDERS_ORDERED: ProviderId[] = [
  ...DISPLAY_ORDER.filter((p) => LIVE_PROVIDERS.includes(p)),
  ...LIVE_PROVIDERS.filter((p) => !DISPLAY_ORDER.includes(p)),
];

/** "THORChain, Changee and CCE.Cash" (or "... or ..."). */
export function liveProviderList(conj: "and" | "or" = "and"): string {
  const names = LIVE_PROVIDERS_ORDERED.map((p) => PROVIDER_INFO[p].name);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${conj} ${names[names.length - 1]}`;
}

export const PROVIDERS_AND = liveProviderList("and");
export const PROVIDERS_OR = liveProviderList("or");
