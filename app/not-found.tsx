import Header from "@/components/Header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="wrap">
      <Header />
      <section className="hx in one">
        <div className="hx-text">
          <h1>This page doesn&apos;t exist</h1>
          <p className="hx-sub">
            The link may be old or mistyped. If you were looking for a swap you made, your order code opens it.
          </p>
          <div className="btns">
            <a href="/" className="btn">Go to the homepage</a>
            <a href="/order" className="btn o">Order status</a>
          </div>
        </div>
      </section>
    </main>
  );
}
