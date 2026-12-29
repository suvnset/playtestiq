import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { textLink } from "@/components/ui/styles";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth-paths";
import { firstParam, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const next = firstParam((await searchParams).next);
  if (await getCurrentUser()) redirect(safeNextPath(next));

  return (
    <>
      <h1 className="display text-[28px] sm:text-[34px]">Sign in</h1>
      <p className="mt-2 mb-7 text-soft">See where your players got to.</p>
      <AuthForm mode="sign-in" next={safeNextPath(next)} />
      <p className="mt-6 text-[15px]">
        New here?{" "}
        <Link href={withParams("/sign-up", { next })} className={textLink}>
          Create an account
        </Link>
      </p>
    </>
  );
}
