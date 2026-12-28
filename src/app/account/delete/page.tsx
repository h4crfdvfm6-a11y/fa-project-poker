"use client";

import Link from "next/link";
import { useState } from "react";

export default function DeleteAccountPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      setDone(true);
      return;
    }
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    setError(body.error ?? "Could not delete your account. Try again.");
  }

  if (done) {
    return (
      <main style={{ maxWidth: 480, margin: "0 auto", padding: "24px 16px" }}>
        <h1>Your account has been deleted</h1>
        <p>Your login and personal details have been removed.</p>
        <p>
          <Link href="/">Back to the start page</Link>
        </p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "24px 16px" }}>
      <h1>Delete my account</h1>
      <p>
        This removes your sign-in and personal details. It cannot be undone. Leave any table
        before you continue. Purchase and chip records are kept for accounting, as explained in
        the <Link href="/privacy">privacy policy</Link>.
      </p>
      <form onSubmit={submit}>
        <label style={{ display: "block", marginBottom: 12 }}>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
          />
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
          I understand my account will be deleted and this cannot be undone.
        </label>
        {error && <p role="alert" style={{ color: "#b00020" }}>{error}</p>}
        <button type="submit" disabled={busy || !confirm || !password} style={{ padding: "10px 16px" }}>
          {busy ? "Deleting…" : "Delete my account"}
        </button>
      </form>
      <p style={{ marginTop: 24 }}>
        <Link href="/lobby">Cancel and go back</Link>
      </p>
    </main>
  );
}
