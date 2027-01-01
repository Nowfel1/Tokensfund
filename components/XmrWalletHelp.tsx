// "No Monero wallet yet?" help, shown under the destination field when someone
// is about to receive XMR (components/SwapTerminal.tsx and app/lite/page.tsx).
// The links always show; the steps open on a tap, without JavaScript.
//
// Partner link: if Cake Wallet gives you one, paste it in CAKE_URL and set
// CAKE_PAID to true. The link is then marked as paid (Google requires this)
// and a short note tells visitors about it.
const CAKE_URL = "https://cakewallet.com/";
const CAKE_PAID = false;

export default function XmrWalletHelp() {
  const rel = "noopener noreferrer";
  return (
    <div className="xwh">
      <div className="xwh-top">
        <span>No Monero wallet yet?</span>
        <a href={CAKE_URL} target="_blank" rel={CAKE_PAID ? rel + " sponsored" : rel}>Cake Wallet</a>
        <a href="https://featherwallet.org/" target="_blank" rel={rel}>Feather</a>
      </div>
      <details>
        <summary>How to set it up</summary>
        <ol>
          <li>Install it only from the links above, because fake copies steal coins. Create a new wallet. In Cake Wallet, choose <b>Monero</b>.</li>
          <li>Write the seed words on paper. Anyone who has them can take your XMR, so never type them into a website.</li>
          <li>Open <b>Receive</b> and copy your address. It starts with 4 or 8.</li>
          <li>Come back here and paste it in the address field.</li>
        </ol>
      </details>
      {CAKE_PAID && <p>We may earn a commission if you use Cake Wallet through our link.</p>}
    </div>
  );
}
