"use client";

import { primaryButton } from "@/components/ui/styles";

export default function AppError() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-24 sm:px-8">
      <h1 className="display text-[28px] sm:text-[34px]">This page could not load</h1>
      <p className="mt-3 max-w-[60ch] text-soft">
        The most common cause is that Postgres is not running or has not been migrated. Start it with{" "}
        <code className="font-mono text-sm text-ink">docker compose up -d</code>, run{" "}
        <code className="font-mono text-sm text-ink">npm run db:migrate</code>, then try again. The server log has the full error.
      </p>
      <button type="button" onClick={() => window.location.reload()} className={`mt-6 ${primaryButton}`}>
        Try again
      </button>
    </main>
  );
}
