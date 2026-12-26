"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const input = "w-full rounded-lg border border-stone-300 bg-white p-3 text-base";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      setError("Login gagal. Periksa email, password, dan koneksi.");
      setBusy(false);
    } else {
      window.location.assign("/");
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6 pt-20">
      <h1 className="mb-6 text-2xl font-semibold text-[#5b3a29]">Lini Marketing Tracker</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className={input} name="email" type="email" placeholder="Email" required />
        <input className={input} name="password" type="password" placeholder="Password" required />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-[#5b3a29] p-3 text-white disabled:opacity-50">
          {busy ? "Memproses…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
