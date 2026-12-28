"use client";

import { useState } from "react";

/** Claim free chips (every 3 hours, up to 5 a day). The server enforces the limits. */
export function FreeChipsCard({ onClaimed }: { onClaimed: () => void | Promise<void> }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function claim() {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/free-chips/claim", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setMessage(json.error || "Could not claim free chips");
      return;
    }
    setMessage(`+${Number(json.chips).toLocaleString()} free chips`);
    await onClaimed();
  }

  return (
    <div className="panel mb-5 flex items-center justify-between gap-3 p-4">
      <div>
        <div className="font-semibold">Free chips</div>
        <div className="text-sm text-[var(--muted)]">
          {message || "Claim again every 3 hours, up to 5 a day."}
        </div>
      </div>
      <button
        type="button"
        className="btn btn-gold !py-2 !text-sm"
        disabled={busy}
        onClick={() => void claim()}
      >
        {busy ? "…" : "Claim"}
      </button>
    </div>
  );
}
