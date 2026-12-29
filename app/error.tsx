"use client";

import PageError from "@/components/PageError";

export default function Error({ error }: { error: Error }) {
  return <PageError error={error} />;
}
