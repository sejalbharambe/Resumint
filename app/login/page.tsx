import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser, isGoogleAuthEnabled } from "@/lib/auth/session";
import { sanitizeNextPath } from "@/lib/auth/validation";

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-6 md:px-6">
      <AuthCard
        title="Welcome back"
        description="Log in to access your saved resumes, keep ownership scoped to your account, and continue editing where you left off."
        footerLabel="Need an account?"
        footerHref="/signup"
        footerAction="Sign up"
      >
        <LoginForm nextPath={nextPath} googleEnabled={isGoogleAuthEnabled()} />
      </AuthCard>
    </main>
  );
}
