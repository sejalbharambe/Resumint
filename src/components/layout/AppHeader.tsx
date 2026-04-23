"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/common/FormControls";

interface AppHeaderProps {
  active: "dashboard" | "builder";
}

function navClass(isActive: boolean) {
  return isActive
    ? "rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white"
    : "rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100";
}

export function AppHeader({ active }: AppHeaderProps) {
  const { data } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    setIsSigningOut(true);
    await signOut({ callbackUrl: "/" });
  }

  return (
    <header className="mb-5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link href="/dashboard" className="flex items-center gap-5">
          <Image
            src="/resumint-page-logo-transparent.png"
            alt="Resumint logo"
            width={320}
            height={140}
            className="h-16 w-auto object-contain md:h-20"
            priority
          />
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Your Resume Workspace</h1>
          </div>
        </Link>

        <div className="flex flex-col gap-3 md:items-end">
          <nav className="flex flex-wrap gap-2">
            <Link href="/dashboard" className={navClass(active === "dashboard")}>
              Dashboard
            </Link>
            <Link href="/builder" className={navClass(active === "builder")}>
              Create Resume
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-slate-600">{data?.user?.email ?? "Signed in"}</p>
            <Button type="button" variant="ghost" disabled={isSigningOut} onClick={handleLogout}>
              {isSigningOut ? "Signing out..." : "Log Out"}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
