"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export default function Login() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const { error } = await browserClient().auth.signInWithPassword({ email, password });
    if (error) { setErr("Correo o contraseña incorrectos."); setBusy(false); return; }
    window.location.href = "/admin";
  }
  return (
    <main className="wrap" style={{ maxWidth: 420, padding: "64px 16px" }}>
      <h1>Admin</h1>
      <form className="card" onSubmit={go}>
        <div className="fld"><label htmlFor="e">Correo</label><input id="e" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="fld"><label htmlFor="p">Contraseña</label><input id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy} style={{ width: "100%" }}>Entrar</button>
      </form>
    </main>
  );
}
