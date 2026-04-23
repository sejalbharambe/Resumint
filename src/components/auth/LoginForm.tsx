"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/common/FormControls";

interface LoginFormProps {
  nextPath: string;
  googleEnabled: boolean;
}

export function LoginForm({ nextPath, googleEnabled }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const response = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: nextPath
    });

    setIsSubmitting(false);

    if (!response || response.error) {
      setError("Invalid email or password.");
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  async function handleGoogleLogin() {
    setError(null);
    setIsGoogleLoading(true);

    try {
      await signIn("google", {
        callbackUrl: nextPath
      });
    } catch {
      setError("Google sign-in could not be started.");
      setIsGoogleLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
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
        autoComplete="current-password"
        required
        onChange={(event) => setPassword(event.target.value)}
      />

      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <div className="space-y-3 pt-2">
        <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting || isGoogleLoading}>
          {isSubmitting ? "Signing in..." : "Log In"}
        </Button>

        {googleEnabled ? (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleLogin}
          >
            {isGoogleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
