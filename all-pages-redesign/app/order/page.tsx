import { redirect } from "next/navigation";
import Header from "@/components/Header";
import OrderLookup from "@/components/OrderLookup";

export const metadata = {
  title: "Order status",
  description: "Check the status of your TokensFund swap with your order code.",
  alternates: { canonical: "/order" },
};

export default function OrderStatusPage({ searchParams }: { searchParams: { code?: string } }) {
  // Without JavaScript the form opens /order?code=… instead.
  const code = (String(searchParams.code ?? "").split("/order/").pop() ?? "").replace(/[^A-Za-z0-9]/g, "");
  if (code) redirect("/order/" + code.toUpperCase());

  return (
    <main className="wrap">
      <Header />

      <section className="hx in">
        <div className="hx-text">
          <div>
            <h1>Check your swap</h1>
            <p className="hx-sub">
              Enter the 12-character order code shown when you created the swap. It&apos;s also in the
              link we put in your address bar.
            </p>
          </div>
        </div>
        <div className="hx-card">
          <div className="bx">
            <OrderLookup />
            <p className="hint">
              Lost your code? Your funds still arrive at your destination address automatically — the
              code is only for checking progress.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
