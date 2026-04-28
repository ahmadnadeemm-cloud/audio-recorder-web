"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJSON } from "../lib/api";
import { isValidEmail, passwordStrength } from "../lib/validation";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const emailOk = isValidEmail(email);
  const pw = passwordStrength(password);


  const signup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setMessageType("info");
    setLoading(true);

    try {
      await postJSON("/auth/signup", { email, password });
      setMsg("Signup successful! Redirecting to login...");
      setMessageType("success");
      router.push("/login");
    } catch (err: any) {
      setMsg(err.message || "Unable to create account.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="card">
        <h1 className="page-head" style={{ color: "black" }}>Start your account</h1>
        <p className="page-subtitle">Create a new account to save recordings and record directly in the browser.</p>

        <form onSubmit={signup} className="form-grid">
        <input
          className="form-input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />

        <p style={{ margin: 0, fontSize: 13, color: email.length === 0 ? "#666" : emailOk ? "green" : "red" }}>
            {email.length === 0 ? "Enter a valid email (e.g. name@gmail.com)" : emailOk ? "Email format looks good" : "Invalid email format"}
        </p>

        <input
          className="form-input"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <p
            style={{
                margin: 0,
                fontSize: 13,
                color: pw.level === "strong" ? "green" : pw.level === "medium" ? "#b7791f" : pw.level === "weak" ? "red" : "#666",
             }}
            >
            {pw.label || "Password strength will show here"}
            </p>

        <button className="button-primary" disabled={loading || !emailOk || pw.level === "weak" || pw.level === "none"}>
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      {msg && (
        <p className={`alert ${messageType === "success" ? "alert-success" : messageType === "error" ? "alert-error" : ""}`}>
          {msg}
        </p>
      )}

      <p className="page-note">
        Already have an account?{" "}
          <Link href="/login" className="page-link">
            Login
          </Link>
      </p>
      </div>
    </div>
  );
}