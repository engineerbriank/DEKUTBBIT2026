import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { Check, Clock3, Pause, Play, Timer, Trophy } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeStudySession, listStudySessions, startStudySession } from "@/lib/study.functions";
import { elapsedSecondsAt, formatDuration } from "@/lib/study-timer";

export const Route = createFileRoute("/_authenticated/study-timer")({
  head: () => ({
    meta: [
      { title: "Study Timer — StudyLyn" },
      {
        name: "description",
        content: "Start, pause, and complete personal study sessions with a timer and saved history.",
      },
      { property: "og:title", content: "Study Timer — StudyLyn" },
      {
        property: "og:description",
        content: "Track focused study time and keep your private session history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StudyTimerPage,
});

function StudyTimerPage() {
  const queryClient = useQueryClient();
  const fetchSessions = useServerFn(listStudySessions);
  const startSession = useServerFn(startStudySession);
  const changeSession = useServerFn(changeStudySession);
  const [subject, setSubject] = useState("");
  const [targetMinutes, setTargetMinutes] = useState("25");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const { data: sessions, isLoading, error } = useQuery({
    queryKey: ["study-sessions"],
    queryFn: () => fetchSessions(),
  });
  const active = useMemo(() => sessions?.find((session) => session.status === "running"), [sessions]);
  const activeSeconds = active ? elapsedSecondsAt(active, now) : 0;
  const start = useMutation({
    mutationFn: () =>
      startSession({
        data: {
          subject,
          ...(targetMinutes.trim() ? { targetMinutes: Number(targetMinutes) } : {}),
        },
      }),
    onSuccess: async () => {
      setSubject("");
      await queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      toast.success("Study session started");
    },
    onError: (cause) => toast.error(cause instanceof Error ? cause.message : "Could not start session"),
  });
  const change = useMutation({
    mutationFn: (input: { id: string; action: "pause" | "resume" | "complete" }) =>
      changeSession({ data: input }),
    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      toast.success(
        variables.action === "complete"
          ? "Study session completed"
          : variables.action === "pause"
            ? "Study session paused"
            : "Study session resumed",
      );
    },
    onError: (cause) => toast.error(cause instanceof Error ? cause.message : "Could not update session"),
  });
  const paused = sessions?.filter((session) => session.status === "paused") ?? [];
  const history = sessions?.filter((session) => session.status === "completed") ?? [];
  const selectedTarget = Number(targetMinutes);
  const progress =
    active?.target_minutes && active.target_minutes > 0
      ? Math.min(100, Math.round((activeSeconds / (active.target_minutes * 60)) * 100))
      : 0;

  return (
    <AppShell title="Study Timer" icon={<Timer className="size-5" />}>
      <div>
        <p className="text-xs font-semibold uppercase text-primary">Your focus time</p>
        <h1 className="mt-1 font-display text-2xl font-semibold">Study timer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a subject and target. Your sessions and progress are saved to your account.
        </p>
      </div>

      {active ? (
        <section className="surface-card mt-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-primary">In progress</p>
              <h2 className="mt-1 font-display text-xl font-semibold">{active.subject}</h2>
            </div>
            {active.target_minutes ? (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {active.target_minutes} min target
              </span>
            ) : null}
          </div>
          <p className="mt-5 font-display text-5xl font-bold tabular-nums" aria-live="off">
            {formatDuration(activeSeconds)}
          </p>
          {active.target_minutes ? (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-1 text-right text-xs text-muted-foreground">{progress}% of target</p>
            </div>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => change.mutate({ id: active.id, action: "pause" })}
              disabled={change.isPending}
            >
              <Pause className="mr-2 size-4" /> Pause
            </Button>
            <Button onClick={() => change.mutate({ id: active.id, action: "complete" })} disabled={change.isPending}>
              <Check className="mr-2 size-4" /> Finish session
            </Button>
          </div>
        </section>
      ) : (
        <form
          className="surface-card mt-5 grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            start.mutate();
          }}
        >
          <div>
            <Label htmlFor="study-subject">What are you studying?</Label>
            <Input
              id="study-subject"
              className="mt-1.5"
              placeholder="e.g. Database systems"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              maxLength={120}
              required
            />
          </div>
          <div>
            <Label htmlFor="study-target">Target minutes</Label>
            <Input
              id="study-target"
              className="mt-1.5"
              type="number"
              min={1}
              max={720}
              value={targetMinutes}
              onChange={(event) => setTargetMinutes(event.target.value)}
              placeholder="Optional"
            />
          </div>
          <Button type="submit" disabled={start.isPending || !subject.trim() || (targetMinutes !== "" && (!Number.isInteger(selectedTarget) || selectedTarget < 1 || selectedTarget > 720))}>
            <Play className="mr-2 size-4" /> Start studying
          </Button>
        </form>
      )}

      {paused.length ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold">Paused sessions</h2>
          <ul className="mt-3 space-y-2">
            {paused.map((session) => (
              <li key={session.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{session.subject}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDuration(session.elapsed_seconds)} recorded
                    {session.target_minutes ? ` · ${session.target_minutes} min target` : ""}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => change.mutate({ id: session.id, action: "resume" })}
                  disabled={Boolean(active) || change.isPending}
                >
                  <Play className="mr-2 size-4" /> Resume
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Trophy className="size-5 text-primary" />
          <h2 className="font-display text-lg font-semibold">Completed sessions</h2>
        </div>
        {isLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your study history…</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">Could not load your study history.</p> : null}
        {!isLoading && history.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Completed sessions will be saved here.</p>
        ) : null}
        <ul className="mt-3 divide-y divide-border">
          {history.map((session) => (
            <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{session.subject}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {session.completed_at ? new Date(session.completed_at).toLocaleString() : "Completed"}
                  {session.target_minutes ? ` · ${session.target_minutes} min target` : ""}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums">
                <Clock3 className="size-4 text-muted-foreground" /> {formatDuration(session.elapsed_seconds)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}