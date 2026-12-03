import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Clock3, MapPin } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { listPublishedClassEvents } from "@/lib/class-events.functions";

export const Route = createFileRoute("/_authenticated/classes")({
  head: () => ({
    meta: [
      { title: "Dated Classes — StudyLyn" },
      {
        name: "description",
        content: "See upcoming classes published by your DEKUT BBIT administrator, including dates, times, and venues.",
      },
      { property: "og:title", content: "Dated Classes — StudyLyn" },
      {
        property: "og:description",
        content: "Upcoming dated class sessions with their details, time, and venue.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ClassesPage,
});

function ClassesPage() {
  const fetchEvents = useServerFn(listPublishedClassEvents);
  const { data: events, isLoading, error } = useQuery({
    queryKey: ["class-events", "published"],
    queryFn: () => fetchEvents(),
  });
  const today = new Date().toLocaleDateString("en-CA");
  const upcoming = (events ?? []).filter((event) => event.class_date >= today);
  const earlier = (events ?? []).filter((event) => event.class_date < today).reverse();

  return (
    <AppShell title="Classes" icon={<CalendarDays className="size-5" />}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Published schedule</p>
          <h1 className="mt-1 font-display text-2xl font-semibold">Dated classes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Specific class sessions, locations, and updates from your administrator.
          </p>
        </div>
        <span className="text-sm text-muted-foreground">{upcoming.length} upcoming</span>
      </div>

      {isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading classes…</p> : null}
      {error ? <p className="mt-6 text-sm text-destructive">Could not load dated classes. Refresh to try again.</p> : null}
      {!isLoading && !error && upcoming.length === 0 ? (
        <div className="mt-6 border-y border-border py-8 text-center">
          <CalendarDays className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-semibold">No upcoming dated classes</p>
          <p className="mt-1 text-sm text-muted-foreground">Your administrator’s published schedule will appear here.</p>
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {upcoming.map((event) => (
          <article key={event.id} className="surface-card overflow-hidden">
            <div className="grid gap-4 p-4 sm:grid-cols-[112px_minmax(0,1fr)] sm:p-5">
              <div className="flex items-center gap-3 border-b border-border pb-3 sm:flex-col sm:items-start sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                <CalendarDays className="size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    {new Date(`${event.class_date}T00:00:00`).toLocaleDateString("en", { weekday: "short" })}
                  </p>
                  <p className="font-display text-lg font-semibold">
                    {new Date(`${event.class_date}T00:00:00`).toLocaleDateString("en", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(`${event.class_date}T00:00:00`).getFullYear()}
                  </p>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {event.unit?.code ? (
                    <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                      {event.unit.code}
                    </span>
                  ) : null}
                  <h2 className="font-display text-lg font-semibold">{event.title}</h2>
                </div>
                {event.details ? (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {event.details}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="size-4 text-primary" />
                    {event.start_time.slice(0, 5)}–{event.end_time.slice(0, 5)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 text-primary" />
                    {event.venue || "Venue to be announced"}
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {earlier.length ? (
        <details className="mt-8 border-t border-border pt-4">
          <summary className="cursor-pointer text-sm font-semibold">Earlier classes ({earlier.length})</summary>
          <ul className="mt-3 space-y-2">
            {earlier.map((event) => (
              <li key={event.id} className="flex flex-wrap justify-between gap-2 border-b border-border py-3 text-sm">
                <span className="font-medium">{event.title}</span>
                <span className="text-muted-foreground">
                  {new Date(`${event.class_date}T00:00:00`).toLocaleDateString()} · {event.start_time.slice(0, 5)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <Button asChild variant="outline" className="mt-6">
        <Link to="/timetable">View weekly timetable</Link>
      </Button>
    </AppShell>
  );
}