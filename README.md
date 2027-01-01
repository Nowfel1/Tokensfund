# TokensFund

[TokensFund](https://tokensfund.xyz) is a non-custodial crypto swap aggregator. It compares live
quotes from several swap routes, you pick one, and the coins go straight to your own wallet.
No account, and no KYC for standard swaps. TokensFund never holds your funds.

## Use it

- **Swap:** https://tokensfund.xyz
- **Swap Bitcoin to Monero:** https://tokensfund.xyz/swap/btc-to-xmr
- **Without JavaScript (Tor Browser, Safest mode):** https://tokensfund.xyz/lite
- **Tor:** http://tokenstmefedtvgjqxvfxf22f4oxudsp3ord6yep5nzra4pgihi4cwid.onion

## Free Monero tools

- [Monero Markets](https://tokensfund.xyz/monero/markets): live XMR prices, which exchanges still list it, and which dropped it
- [Monero Explorer](https://tokensfund.xyz/monero/explorer): check a Monero transaction or block
- [Monero Atlas](https://tokensfund.xyz/monero): wallets, ways to get XMR, and places to spend it

## How a swap works

1. Enter an amount and the address where you want to receive.
2. Compare the quotes. The TokensFund fee, at most 0.5%, is already included.
3. Send one deposit from your own wallet to the one-time address shown.
4. Follow the swap on its private order page until the coins arrive.

## Run it locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Built with Next.js. Swap routes are in `lib/providers`, and the supported coins are in `lib/assets.ts`.

Found a problem? Tell us on [Telegram](https://t.me/Tokensfund).
