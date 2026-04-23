import Link from "next/link";
import { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  footerLabel: string;
  footerHref: string;
  footerAction: string;
  children: ReactNode;
}

export function AuthCard({
  title,
  description,
  footerLabel,
  footerHref,
  footerAction,
  children
}: AuthCardProps) {
  return (
    <div className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-panel backdrop-blur md:p-8">
      <div className="mb-6 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Resumint</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="text-sm leading-6 text-slate-600">{description}</p>
      </div>

      {children}

      <p className="mt-6 text-sm text-slate-600">
        {footerLabel}{" "}
        <Link href={footerHref} className="font-semibold text-teal-700 hover:text-teal-800">
          {footerAction}
        </Link>
      </p>
    </div>
  );
}
