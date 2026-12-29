import type { Metadata } from "next";
import { headers } from "next/headers";
import { CodeTabs } from "@/components/CodeTabs";
import { CopyButton } from "@/components/CopyButton";
import { NewProjectForm } from "@/components/dashboard/NewProjectForm";
import { NoProject } from "@/components/dashboard/NoProject";
import { TestEvent } from "@/components/dashboard/TestEvent";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCurrentProject } from "@/lib/projects";
import { createSnippets } from "@/lib/snippets";

export const metadata: Metadata = { title: "Setup" };

const conventions = [
  { name: "level", kind: "property", text: "Groups events by level. A number or a name." },
  { name: "x, y", kind: "properties", text: "Places the event on the level map and in the replay. Any numeric scale works." },
  { name: "level_completed", kind: "event", text: "Counts the level as cleared. Add durationSeconds for clear times." },
  { name: "player_died", kind: "event", text: "Counts as a death and marks the map." },
];

export default async function SetupPage() {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0] ?? "http";

  return (
    <>
      <PageHeader title={`Connect ${project.name}`} range={false}>
        Send events to one endpoint with this project&apos;s key.
      </PageHeader>

      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-2 text-xl font-bold">API key</h2>
            <div className="flex items-center justify-between gap-3 border border-stone bg-panel py-1.5 pr-1.5 pl-4">
              <code className="min-w-0 truncate font-mono text-[13px]">{project.apiKey}</code>
              <CopyButton value={project.apiKey} />
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Check the connection</h2>
            <TestEvent apiKey={project.apiKey} />
          </section>

          <section>
            <h2 className="text-xl font-bold">Names that unlock reports</h2>
            <p className="mt-1 text-soft">Send any event you like. These ones feed the level reports.</p>
            <dl className="mt-3 border-t border-line">
              {conventions.map((item) => (
                <div key={item.name} className="border-b border-line py-3">
                  <dt>
                    <code className="font-mono text-[13px] font-semibold">{item.name}</code> <span className="text-sm text-soft">{item.kind}</span>
                  </dt>
                  <dd className="mt-0.5">{item.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="min-w-0 space-y-10">
          <CodeTabs snippets={createSnippets(`${protocol}://${host}/api/events`, project.apiKey)} />
          <section>
            <h2 className="mb-3 text-xl font-bold">Add another game</h2>
            <NewProjectForm />
          </section>
        </div>
      </div>
    </>
  );
}
