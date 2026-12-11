"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import institutions from "@/data/kenya-institutions.json";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [campus, setCampus] = useState("");
  const [county, setCounty] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: `${(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin).replace(/\\/$/, "")}/login?confirmed=1`,
          data: {
            full_name: name.trim(),
            phone: phone.trim(),
            campus_name: campus,
            county,
          },
        },
      });

      if (signUpError) {
        const message = signUpError.message;
        if (/already registered|user already exists/i.test(message)) {
          throw new Error("An account with this email already exists. Please log in or use the password reset option.");
        }
        if (/password should be at least|weak password/i.test(message)) {
          throw new Error("Please choose a stronger password with at least 8 characters.");
        }
        if (/email rate limit|too many requests/i.test(message)) {
          throw new Error("Too many signup attempts. Please wait a few minutes and try again.");
        }
        if (/database error saving new user/i.test(message)) {
          throw new Error("Campus Soko could not save your student profile. Please contact support so the database signup trigger can be repaired.");
        }
        throw signUpError;
      }

      if (!data.user) {
        throw new Error("Supabase did not return a new user. Please check your details and try again.");
      }

      if (data.session) {
        router.replace("/account");
        router.refresh();
      } else {
        setMessage("Your account has been created. Check your inbox (and spam folder) for the confirmation email, then return here to log in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="nav">
        <div className="container navinner">
          <Link className="logo" href="/">campus<span>soko.</span></Link>
          <Link href="/" className="muted">Back to marketplace</Link>
        </div>
      </header>
      <main className="authWrap">
        <div className="authCard">
          <div className="eyebrow">Join the community</div>
          <h1>Create your account</h1>
          <p className="muted">Use a valid email and choose your institution.</p>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="signup-name">Full name</label>
              <input id="signup-name" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="signup-email">Email address</label>
              <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="signup-phone">Phone (optional)</label>
              <input id="signup-phone" type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07xx xxx xxx" />
            </div>
            <div className="field">
              <label htmlFor="signup-campus">University / college</label>
              <select id="signup-campus" required value={campus} onChange={e => setCampus(e.target.value)}>
                <option value="">Select institution</option>
                {institutions.universities.map(x => <option key={x.name} value={x.name}>{x.name}</option>)}
                <option value="Other / TVET institution">Other / TVET institution</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="signup-county">County</label>
              <select id="signup-county" required value={county} onChange={e => setCounty(e.target.value)}>
                <option value="">Select county</option>
                {institutions.counties.map(x => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="signup-password">Password (at least 8 characters)</label>
              <input id="signup-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            {error && <div className="notice" role="alert">{error}</div>}
            {message && <div className="notice success" role="status">{message}</div>}
            <button className="btn dark" type="submit" disabled={busy}>
              {busy ? "Creating account…" : "Create account"}
            </button>
          </form>
          <p className="muted">Already registered? <Link className="link" href="/login">Log in</Link></p>
        </div>
      </main>
    </>
  );
}
