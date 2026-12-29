"use client";

import PageError from "@/components/PageError";

// Used when the crash is in the shared layout itself.
export default function GlobalError({ error }: { error: Error }) {
  return (
    <html lang="en">
      <body style={{ background: "#05070d", color: "#f1f3fa", fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <PageError error={error} />
      </body>
    </html>
  );
}
