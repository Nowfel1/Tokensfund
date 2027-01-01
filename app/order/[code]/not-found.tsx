import Link from "next/link";
import Header from "@/components/Header";

export default function OrderNotFound() {
  return (
    <main className="wrap">
      <Header />
      <section className="hx in one">
        <div className="hx-text">
          <h1>We couldn&apos;t find that order</h1>
          <p className="hx-sub">
            Check the code for typos — it&apos;s 12 letters and numbers. Codes are only created when a
            deposit address is generated.
          </p>
          <div className="btns"><Link href="/order" className="btn">Try another code</Link></div>
        </div>
      </section>
    </main>
  );
}
