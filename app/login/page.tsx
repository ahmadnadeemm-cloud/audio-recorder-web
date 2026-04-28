"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { postJSON } from "../../lib/api";
import { isValidEmail, passwordStrength } from "../../lib/validation";
import { AuthCard } from "../../components/AuthCard";
import { InputField } from "../../components/InputField";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const emailOk = isValidEmail(email);
  const pw = passwordStrength(password);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setMessageType("info");
    setLoading(true);

    try {
      const data = await postJSON("/auth/login", { email, password });
      localStorage.setItem("token", data.access_token);
      setMsg("Login successful! Redirecting...");
      setMessageType("success");
      router.push("/record");
    } catch (err: any) {
      setMsg(err.message || "Unable to login. Please check your credentials.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      const data = await postJSON("/auth/google", { idToken: credentialResponse.credential });
      localStorage.setItem("token", data.access_token);
      router.push("/record");
    } catch (err: any) {
      setMsg(err.message || "Google login failed.");
      setMessageType("error");
    }
  };

  const handleGoogleError = () => {
    setMsg("Google login failed.");
    setMessageType("error");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <AuthCard
        title="Welcome back"
        subtitle="Sign in to your account to continue"
        footer={
          <p className="text-center text-sm text-text-secondary">
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary hover:text-primary-hover font-medium">
              Sign up
            </Link>
          </p>
        }
      >
        <form onSubmit={login} className="space-y-6">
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
            placeholder="Enter your password"
            autoComplete="current-password"
            hint={pw.label}
          />

          <Button
            type="submit"
            fullWidth
            disabled={loading || !emailOk || !password}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-surface text-text-muted">Or continue with</span>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              type="standard"
              theme="outline"
              size="large"
              text="continue_with"
            />
          </div>
        </div>

        {msg && (
          <Alert type={messageType === "success" ? "success" : messageType === "error" ? "error" : "info"}>
            {msg}
          </Alert>
        )}
      </AuthCard>
    </div>
  );
}