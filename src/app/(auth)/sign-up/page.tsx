import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { textLink } from "@/components/ui/styles";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth-paths";
import { firstParam, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  const next = firstParam((await searchParams).next);
  if (await getCurrentUser()) redirect(safeNextPath(next));

  return (
    <>
      <h1 className="display text-[28px] sm:text-[34px]">Create an account</h1>
      <p className="mt-2 mb-7 text-soft">Your games, their players and their API keys are only visible to you.</p>
      <AuthForm mode="sign-up" next={safeNextPath(next)} />
      <p className="mt-6 text-[15px]">
        Already have an account?{" "}
        <Link href={withParams("/sign-in", { next })} className={textLink}>
          Sign in
        </Link>
      </p>
    </>
  );
}
