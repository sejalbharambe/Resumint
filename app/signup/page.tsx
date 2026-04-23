import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignupForm } from "@/components/auth/SignupForm";
import { getSessionUser, isGoogleAuthEnabled } from "@/lib/auth/session";
import { sanitizeNextPath } from "@/lib/auth/validation";

interface SignupPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-6 md:px-6">
      <AuthCard
        title="Create your account"
        description="Use email/password or Google to create a private workspace for your resumes and keep every record scoped to your user."
        footerLabel="Already registered?"
        footerHref="/login"
        footerAction="Log in"
      >
        <SignupForm nextPath={nextPath} googleEnabled={isGoogleAuthEnabled()} />
      </AuthCard>
    </main>
  );
}
