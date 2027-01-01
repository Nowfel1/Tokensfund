"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Same alphabet the codes are generated from (lib/db.ts): no 0/O/1/I/L.
const CODE_RE = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/;

export default function OrderLookup() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit() {
    // Accept pasted full URLs, dashes, spaces and lowercase.
    const raw = value.trim().split("/order/").pop() ?? "";
    const code = raw.replace(/[\s-]/g, "").toUpperCase();
    if (!code) {
      setError("Enter your order code first.");
      return;
    }
    if (!CODE_RE.test(code)) {
      // Our codes never contain 0, O, 1, I or L. A code that does is almost
      // always a provider's own reference, e.g. CCE.Cash's order number.
      if (/^[A-Z0-9]{6,32}$/.test(code) && /[01ILO]/.test(code)) {
        setError(
          "That looks like a provider's own reference (for example CCE.Cash's order number), not a TokensFund order code. Your TokensFund code is the one in your swap link: tokensfund.xyz/order/…"
        );
      } else {
        setError("That doesn't look like an order code. It's 12 letters and numbers, like K7M4-PQX9-RTVB.");
      }
      return;
    }
    router.push("/order/" + code);
  }

  return (
    <form
      className="ol-form"
      action="/order"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="fl">
        Order code
        <input
          name="code"
          placeholder="K7M4-PQX9-RTVB"
          value={value}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
        />
      </label>
      <button type="submit" className="btn">Check status</button>
      {error && <p className="bad">{error}</p>}
    </form>
  );
}
