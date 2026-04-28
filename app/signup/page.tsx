"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJSON } from "../../lib/api";
import { isValidEmail, passwordStrength } from "../../lib/validation";
import { AuthCard } from "../../components/AuthCard";
import { InputField } from "../../components/InputField";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";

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
      setMsg("Account created successfully! Redirecting to login...");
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
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <AuthCard
        title="Create your account"
        subtitle="Get started with audio recording"
        footer={
          <p className="text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:text-primary-hover font-medium">
              Sign in
            </Link>
          </p>
        }
      >
        <form onSubmit={signup} className="space-y-6">
          <InputField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            error={!emailOk && email ? "Please enter a valid email address" : undefined}
          />

          <InputField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            autoComplete="new-password"
            hint={pw.label}
            error={pw.level === "weak" && password ? "Password must be at least 8 characters" : undefined}
          />

          <Button
            type="submit"
            fullWidth
            disabled={loading || !emailOk || pw.level === "weak" || pw.level === "none"}
          >
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        {msg && (
          <Alert type={messageType === "success" ? "success" : messageType === "error" ? "error" : "info"}>
            {msg}
          </Alert>
        )}
      </AuthCard>
    </div>
  );
}