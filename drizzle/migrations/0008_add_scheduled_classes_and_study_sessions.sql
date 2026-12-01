CREATE TABLE public.class_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid REFERENCES public.units(id) ON DELETE SET NULL,
  title text NOT NULL,
  details text NOT NULL DEFAULT '',
  class_date date NOT NULL,
  start_time time without time zone NOT NULL,
  end_time time without time zone NOT NULL,
  venue text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT class_events_valid_time_range CHECK (end_time > start_time)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_events TO authenticated;
GRANT ALL ON public.class_events TO service_role;
ALTER TABLE public.class_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read published classes and admins read all classes"
  ON public.class_events FOR SELECT TO authenticated
  USING (status = 'published' OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins create classes"
  ON public.class_events FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins update classes"
  ON public.class_events FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete classes"
  ON public.class_events FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE INDEX class_events_date_status_start_idx ON public.class_events (class_date, status, start_time);
CREATE INDEX class_events_unit_id_idx ON public.class_events (unit_id);

CREATE TABLE public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subject text NOT NULL,
  target_minutes integer,
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  paused_at timestamp with time zone,
  elapsed_seconds integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'paused', 'completed')),
  completed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT study_sessions_target_minutes_positive CHECK (target_minutes IS NULL OR target_minutes > 0),
  CONSTRAINT study_sessions_elapsed_seconds_nonnegative CHECK (elapsed_seconds >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions TO authenticated;
GRANT ALL ON public.study_sessions TO service_role;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students manage only their own study sessions"
  ON public.study_sessions FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE INDEX study_sessions_user_created_idx ON public.study_sessions (user_id, created_at DESC);