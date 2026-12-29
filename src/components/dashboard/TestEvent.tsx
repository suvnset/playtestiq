"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { primaryButton } from "@/components/ui/styles";

type Result = { ok: boolean; text: string };

export function TestEvent({ apiKey }: { apiKey: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function send() {
    setSending(true);
    setResult(null);
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, playerId: "setup_check", eventName: "test_event", properties: { source: "setup page" } }),
      });
      const body = await response.json();
      setResult(
        response.ok
          ? { ok: true, text: "Received. It is in the event log as test event." }
          : { ok: false, text: `The API answered ${response.status}: ${body.error}` }
      );
      if (response.ok) router.refresh();
    } catch {
      setResult({ ok: false, text: "The API did not answer. Check that the server is running." });
    }
    setSending(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" onClick={send} disabled={sending} className={primaryButton}>
        {sending ? "Sending" : "Send a test event"}
      </button>
      <p role="status" className={`font-semibold ${result && !result.ok ? "text-rust" : ""}`}>
        {result?.text}
      </p>
    </div>
  );
}
