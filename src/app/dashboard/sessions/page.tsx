import type { Metadata } from "next";
import { NoProject } from "@/components/dashboard/NoProject";
import { SessionTable } from "@/components/dashboard/SessionTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { SearchForm } from "@/components/ui/SearchForm";
import { getSessions, PAGE_SIZE } from "@/lib/analytics";
import { getCurrentProject } from "@/lib/projects";
import { firstParam, parsePage, parseRange, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Sessions" };

export default async function SessionsPage({ searchParams }: { searchParams: SearchParams }) {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const params = await searchParams;
  const range = parseRange(params.range);
  const page = parsePage(params.page);
  const search = firstParam(params.q)?.trim() ?? "";
  const { rows, total } = await getSessions(project.id, range, { search, page });
  const path = "/dashboard/sessions";

  return (
    <>
      <PageHeader title="Sessions">Open a session to replay the run, mark by mark.</PageHeader>
      <div className="mt-7 mb-5">
        <SearchForm action={path} label="Player or session ID" defaultValue={search} hidden={{ range: firstParam(params.range) }} />
      </div>
      {rows.length > 0 ? (
        <SessionTable sessions={rows} range={range.value} />
      ) : (
        <EmptyState title={search ? `No sessions match "${search}"` : `No sessions ${range.phrase}`} href={withParams(path, { range: "all" })} action="Show every session">
          {search ? "Check the ID, or widen the time range." : "Events need a sessionId to be grouped into a session."}
        </EmptyState>
      )}
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(next) => withParams(path, { q: search, range: range.value, page: next })} />
    </>
  );
}
