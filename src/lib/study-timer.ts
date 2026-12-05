export type TimedSession = {
  elapsed_seconds: number;
  started_at: string;
  status: string;
};

export function canStartStudySession(hasRunningSession: boolean) {
  return !hasRunningSession;
}

export function elapsedSecondsAt(session: TimedSession, nowMs: number) {
  if (session.status !== "running") return session.elapsed_seconds;
  const startedAtMs = Date.parse(session.started_at);
  if (!Number.isFinite(startedAtMs)) return session.elapsed_seconds;
  const liveSeconds = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000));
  return session.elapsed_seconds + liveSeconds;
}

export function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}