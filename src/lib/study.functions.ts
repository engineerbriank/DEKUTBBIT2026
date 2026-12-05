import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canStartStudySession, elapsedSecondsAt } from "./study-timer";

const SESSION_SELECT =
  "id,subject,target_minutes,started_at,paused_at,elapsed_seconds,status,completed_at,created_at";

export const listStudySessions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("study_sessions")
      .select(SESSION_SELECT)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const startStudySession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { subject: string; targetMinutes?: number }) => {
    if (!input?.subject?.trim()) throw new Error("Add a subject before starting the timer.");
    if (input.subject.trim().length > 120) throw new Error("Keep the subject under 120 characters.");
    if (
      input.targetMinutes !== undefined &&
      (!Number.isInteger(input.targetMinutes) || input.targetMinutes < 1 || input.targetMinutes > 720)
    ) {
      throw new Error("Choose a target between 1 and 720 minutes.");
    }
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: running, error: runningError } = await context.supabase
      .from("study_sessions")
      .select("id")
      .eq("user_id", context.userId)
      .eq("status", "running")
      .maybeSingle();
    if (runningError) throw new Error(runningError.message);
    if (!canStartStudySession(Boolean(running))) {
      throw new Error("Pause or finish your running session before starting another.");
    }

    const { data: session, error } = await context.supabase
      .from("study_sessions")
      .insert({
        user_id: context.userId,
        subject: data.subject.trim(),
        target_minutes: data.targetMinutes ?? null,
        status: "running",
        started_at: new Date().toISOString(),
      })
      .select(SESSION_SELECT)
      .single();
    if (error) throw new Error(error.message);
    return session;
  });

export const changeStudySession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; action: "pause" | "resume" | "complete" }) => {
    if (!input?.id) throw new Error("Study session is required.");
    if (!["pause", "resume", "complete"].includes(input.action)) {
      throw new Error("Choose a valid study-session action.");
    }
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: session, error: readError } = await context.supabase
      .from("study_sessions")
      .select(SESSION_SELECT)
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (readError) throw new Error(readError.message);
    if (!session) throw new Error("That study session is unavailable.");
    if (session.status === "completed") throw new Error("This study session is already complete.");

    const now = new Date().toISOString();
    const values =
      data.action === "pause"
        ? session.status === "running"
          ? {
              status: "paused",
              paused_at: now,
              elapsed_seconds: elapsedSecondsAt(session, Date.now()),
              updated_at: now,
            }
          : null
        : data.action === "resume"
          ? session.status === "paused"
            ? { status: "running", started_at: now, paused_at: null, updated_at: now }
            : null
          : {
              status: "completed",
              completed_at: now,
              elapsed_seconds: elapsedSecondsAt(session, Date.now()),
              updated_at: now,
            };
    if (!values) throw new Error(data.action === "pause" ? "This session is not running." : "This session is not paused.");

    const { data: updated, error } = await context.supabase
      .from("study_sessions")
      .update(values)
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select(SESSION_SELECT)
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });