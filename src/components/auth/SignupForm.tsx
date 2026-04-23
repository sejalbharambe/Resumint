"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/common/FormControls";

interface SignupFormProps {
  nextPath: string;
  googleEnabled: boolean;
}

export function SignupForm({ nextPath, googleEnabled }: SignupFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      let payload: { error?: string } | null = null;

      try {
        payload = (await response.json()) as { error?: string };
      } catch {
        payload = null;
      }

      if (!response.ok) {
        setError(payload?.error ?? "Unable to create your account.");
        return;
      }

      const loginResponse = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: nextPath
      });

      if (!loginResponse || loginResponse.error) {
        setError("Account created, but automatic login failed. Please log in.");
        router.push("/login");
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Unable to create your account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setError(null);
    setIsGoogleLoading(true);

    try {
      await signIn("google", {
        callbackUrl: nextPath
      });
    } catch {
      setError("Google sign-up could not be started.");
      setIsGoogleLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Input
        label="Full Name"
        name="name"
        value={name}
        autoComplete="name"
        required
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        label="Email"
        type="email"
        name="email"
        value={email}
        autoComplete="email"
        required
        onChange={(event) => setEmail(event.target.value)}
      />
      <Input
        label="Password"
        type="password"
        name="password"
        value={password}
        autoComplete="new-password"
        required
        onChange={(event) => setPassword(event.target.value)}
      />
      <Input
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        value={confirmPassword}
        autoComplete="new-password"
        required
        onChange={(event) => setConfirmPassword(event.target.value)}
      />

      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <div className="space-y-3 pt-2">
        <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting || isGoogleLoading}>
          {isSubmitting ? "Creating account..." : "Create Account"}
        </Button>

        {googleEnabled ? (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleSignup}
          >
            {isGoogleLoading ? "Redirecting to Google..." : "Sign Up with Google"}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
