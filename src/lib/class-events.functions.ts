import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validateClassDate, validateClassTimeRange } from "./class-event-policy";
import { archiveRow } from "./admin.functions";

async function assertAdministrator(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Only administrators can manage dated classes.");
}

const CLASS_EVENT_SELECT =
  "id,title,details,class_date,start_time,end_time,venue,status,unit_id,created_at,unit:units(id,code,name)";

export const listPublishedClassEvents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("class_events")
      .select(CLASS_EVENT_SELECT)
      .eq("status", "published")
      .order("class_date")
      .order("start_time");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const adminListClassEvents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdministrator(context);
    const { data, error } = await context.supabase
      .from("class_events")
      .select(CLASS_EVENT_SELECT)
      .order("class_date")
      .order("start_time");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const saveClassEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      id?: string;
      unitId?: string;
      title: string;
      details?: string;
      date: string;
      startTime: string;
      endTime: string;
      venue: string;
      status: "draft" | "published";
    }) => {
      if (!input?.title?.trim()) throw new Error("Enter a class title.");
      validateClassDate(input.date);
      validateClassTimeRange(input.startTime, input.endTime);
      if (input.title.trim().length > 160) throw new Error("Keep the title under 160 characters.");
      if ((input.details ?? "").length > 5000) throw new Error("Keep the details under 5,000 characters.");
      if (input.venue.length > 180) throw new Error("Keep the venue under 180 characters.");
      return input;
    },
  )
  .handler(async ({ data, context }) => {
    await assertAdministrator(context);
    const values = {
      unit_id: data.unitId || null,
      title: data.title.trim(),
      details: data.details?.trim() ?? "",
      class_date: data.date,
      start_time: data.startTime,
      end_time: data.endTime,
      venue: data.venue.trim(),
      status: data.status,
      updated_at: new Date().toISOString(),
    };
    const query = data.id
      ? context.supabase.from("class_events").update(values).eq("id", data.id)
      : context.supabase
          .from("class_events")
          .insert({ ...values, created_by: context.userId });
    const { data: row, error } = await query.select("id").single();
    if (error) throw new Error(error.message);
    return row;
  });

export const setClassEventStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; status: "draft" | "published" }) => {
    if (!input?.id) throw new Error("Class is required.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdministrator(context);
    const { error } = await context.supabase
      .from("class_events")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteClassEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Class is required.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdministrator(context);
    await archiveRow(context, "class_events", data.id, (row) => row["title"] ?? "Class");
    const { error } = await context.supabase.from("class_events").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });