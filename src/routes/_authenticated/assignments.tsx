import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ClipboardList, FileText } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { ResourceCard } from "@/components/ResourceCard";
import { Button } from "@/components/ui/button";
import { listResources } from "@/lib/catalog.functions";
import { listAssignments, setAssignmentState, type AssignmentRow } from "@/lib/hub.functions";

export const Route = createFileRoute("/_authenticated/assignments")({
  head: () => ({
    meta: [
      { title: "Assignments — StudyLyn" },
      {
        name: "description",
        content: "Published assignment briefs, downloadable files, due dates, and personal progress.",
      },
      { property: "og:title", content: "Assignments — StudyLyn" },
      {
        property: "og:description",
        content: "Open assignment documents and track your deadlines and progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Assignments,
});

const FILTERS = ["All", "Pending", "Completed"] as const;

function Assignments() {
  const fetchAssignments = useServerFn(listAssignments);
  const fetchResources = useServerFn(listResources);
  const saveState = useServerFn(setAssignmentState);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const { data, isLoading } = useQuery({
    queryKey: ["assignments"],
    queryFn: () => fetchAssignments(),
  });
  const { data: assignmentResources, isLoading: isLoadingResources } = useQuery({
    queryKey: ["resources", "assignments"],
    queryFn: () => fetchResources({ data: { categorySlug: "assignments" } }),
  });

  const mutate = useMutation({
    mutationFn: (input: { id: string; state: AssignmentRow["state"] }) =>
      saveState({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
      toast.success("Progress saved");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const rows = (data ?? []).filter((row) =>
    filter === "All"
      ? true
      : filter === "Pending"
        ? row.state !== "completed"
        : row.state === "completed",
  );

  return (
    <AppShell title="Assignments" icon={<ClipboardList className="size-5" />}>
      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Assignment files</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Published briefs and documents shared by your administrator.
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">
            {assignmentResources?.length ?? 0} files
          </span>
        </div>
        {isLoadingResources ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading assignment files…</p>
        ) : assignmentResources?.length ? (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {assignmentResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No assignment documents have been published yet.
          </p>
        )}
      </section>

      <section className="mt-8">
        <div>
          <h2 className="font-display text-lg font-semibold">Assignment tracker</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Mark each published assignment as not started, in progress, or completed.
          </p>
        </div>
      <div className="surface-card mt-4 grid grid-cols-3 gap-1 p-1">
        {FILTERS.map((item) => (
          <Button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            variant={filter === item ? "default" : "ghost"}
            size="sm"
          >
            {item}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading assignments…</p>
      ) : null}
      {!isLoading && rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No assignments in this view. Published tasks will appear here with their due dates.
        </p>
      ) : null}

      <ul className="mt-3 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="surface-card flex items-start gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {row.unit ? `${row.unit.code} ` : ""}
                {row.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {row.due_date ? `Due: ${formatDate(row.due_date)}` : "No due date"}
                {row.weight_percent ? ` · ${row.weight_percent}%` : ""}
              </p>
              {row.description ? (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{row.description}</p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["not_started", "pending", "completed"] as const).map((state) => (
                  <Button
                    key={state}
                    type="button"
                    onClick={() => mutate.mutate({ id: row.id, state })}
                    variant={
                      row.state !== state
                        ? "outline"
                        : state === "completed"
                          ? "default"
                          : state === "pending"
                            ? "secondary"
                            : "ghost"
                    }
                    size="sm"
                    disabled={mutate.isPending}
                  >
                    {LABELS[state]}
                  </Button>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
      </section>
    </AppShell>
  );
}

const LABELS = { not_started: "Not Started", pending: "Pending", completed: "Completed" } as const;

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
