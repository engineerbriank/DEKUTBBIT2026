import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileStack,
  Link2,
  Loader2,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

import { AppShell, useMe } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { formatBytes } from "@/components/ResourceCard";
import { SmsAdminSection } from "@/components/SmsAdminSection";
import { listCategories, listUnits } from "@/lib/catalog.functions";
import { SUPPORT_WHATSAPP } from "@/lib/recovery.functions";
import {
  adminListQuickLinks,
  adminListStudyGroups,
  adminReviewStudyGroup,
  createQuickLink,
  deleteQuickLink,
  adminListAssignments,
  createAssignment,
  deleteAssignment,
  updateAssignment,
} from "@/lib/hub.functions";
import {
  adminListClassEvents,
  deleteClassEvent,
  saveClassEvent,
  setClassEventStatus,
} from "@/lib/class-events.functions";
import {
  regenerateMemberCode,
  adminHasOwner,
  adminListAnnouncements,
  adminListMembers,
  adminListArchive,
  adminListResources,
  adminListTimetable,
  claimFirstAdmin,
  createClassSlot,
  createResource,
  deleteAnnouncement,
  deleteClassSlot,
  deleteResource,
  deleteUnit,
  discardTimetableDrafts,
  importTimetableFromFile,
  publishTimetableDrafts,
  restoreArchivedRecord,
  setMemberAdmin,
  setMemberClassRep,
  updateClassSlot,
  updateResource,
  upsertAnnouncement,
  upsertUnit,
} from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — BBITClassPoint" },
      {
        name: "description",
        content: "Publish resources, units, timetable slots and announcements.",
      },
      { property: "og:title", content: "Admin — BBITClassPoint" },
      { property: "og:description", content: "Administrator tools for BBITClassPoint." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { data: me, refetch: refetchMe } = useMe();
  const checkOwner = useServerFn(adminHasOwner);
  const claim = useServerFn(claimFirstAdmin);
  const queryClient = useQueryClient();
  const { data: owner } = useQuery({
    queryKey: ["admin-owner"],
    queryFn: () => checkOwner(),
    enabled: !me?.isAdmin,
  });

  if (!me) {
    return (
      <AppShell>
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  if (!me.isAdmin) {
    return (
      <AppShell>
        <div className="surface-card mx-auto mt-10 max-w-md p-6 text-center">
          <ShieldCheck className="mx-auto size-8 text-primary" />
          <h1 className="mt-3 text-lg font-semibold">Administrator access required</h1>
          {owner && !owner.hasAdmin ? (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                No administrator exists yet. Claim the role to set up this platform.
              </p>
              <Button
                className="mt-4"
                onClick={async () => {
                  try {
                    await claim();
                    await refetchMe();
                    queryClient.invalidateQueries();
                    toast.success("You are now the administrator");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Could not claim admin");
                  }
                }}
              >
                Become the administrator
              </Button>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Your account is a student account. Ask an administrator for access.
            </p>
          )}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="surface-card overflow-hidden p-0">
        <div className="bg-gradient-to-r from-primary/15 via-primary/5 to-transparent px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight">Admin panel</h1>
              <p className="text-sm text-muted-foreground">
                Anything you publish here appears for students immediately.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="resources" className="mt-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-card/60 p-1 backdrop-blur">
          <TabsTrigger value="resources" className="gap-2 rounded-xl">
            <FileStack className="size-4" /> Resources
          </TabsTrigger>
          <TabsTrigger value="units" className="gap-2 rounded-xl">
            <BookOpen className="size-4" /> Units
          </TabsTrigger>
          <TabsTrigger value="timetable" className="gap-2 rounded-xl">
            <CalendarDays className="size-4" /> Timetable
          </TabsTrigger>
          <TabsTrigger value="classes" className="gap-2 rounded-xl">
            <CalendarDays className="size-4" /> Dated Classes
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-2 rounded-xl">
            <ClipboardList className="size-4" /> Assignments
          </TabsTrigger>
          <TabsTrigger value="announcements" className="gap-2 rounded-xl">
            <Megaphone className="size-4" /> Announcements
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-2 rounded-xl">
            <Users className="size-4" /> Members
          </TabsTrigger>
          <TabsTrigger value="groups" className="gap-2 rounded-xl">
            <Users className="size-4" /> Study Groups
          </TabsTrigger>
          <TabsTrigger value="links" className="gap-2 rounded-xl">
            <Link2 className="size-4" /> Quick Links
          </TabsTrigger>
          <TabsTrigger value="sms" className="gap-2 rounded-xl">
            <Megaphone className="size-4" /> SMS
          </TabsTrigger>
          <TabsTrigger value="recycle" className="gap-2 rounded-xl">
            <RotateCcw className="size-4" /> Recycle Bin
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resources">
          <UploadSection />
          <ResourceTable />
        </TabsContent>
        <TabsContent value="units">
          <UnitsSection />
        </TabsContent>
        <TabsContent value="timetable">
          <TimetableSection />
        </TabsContent>
        <TabsContent value="classes">
          <ClassEventsAdminSection />
        </TabsContent>
        <TabsContent value="assignments">
          <AssignmentAdminSection />
        </TabsContent>
        <TabsContent value="announcements">
          <AnnouncementsSection />
        </TabsContent>
        <TabsContent value="members">
          <MembersSection />
        </TabsContent>
        <TabsContent value="groups">
          <StudyGroupsSection />
        </TabsContent>
        <TabsContent value="links">
          <QuickLinksSection />
        </TabsContent>
        <TabsContent value="sms">
          <SmsAdminSection />
        </TabsContent>
        <TabsContent value="recycle">
          <RecycleBinSection />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

const ARCHIVE_LABELS: Record<string, string> = {
  resources: "Document",
  units: "Unit",
  announcements: "Announcement",
  timetable: "Class",
  quick_links: "Quick link",
  assignments: "Assignment",
  class_events: "Dated class",
};

function RecycleBinSection() {
  const queryClient = useQueryClient();
  const fetchArchive = useServerFn(adminListArchive);
  const restore = useServerFn(restoreArchivedRecord);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-archive"],
    queryFn: () => fetchArchive(),
  });
  const put = useMutation({
    mutationFn: (id: string) => restore({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Item restored");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="surface-card mt-6 p-5">
      <h2 className="text-lg font-semibold">Recycle Bin</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Everything deleted is kept here with its full details, and uploaded files stay stored. Restore
        any item to put it back exactly as it was.
      </p>
      {isLoading ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
      ) : (data ?? []).length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nothing has been deleted.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {(data ?? []).map((row: any) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card/60 p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{row.label || "Untitled"}</p>
                <p className="text-xs text-muted-foreground">
                  {ARCHIVE_LABELS[row.table_name] ?? row.table_name} · deleted{" "}
                  {new Date(row.deleted_at).toLocaleString()}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={put.isPending}
                onClick={() => put.mutate(row.id)}
              >
                <RotateCcw className="mr-2 size-4" /> Restore
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function QuickLinksSection() {
  const queryClient = useQueryClient();
  const fetchLinks = useServerFn(adminListQuickLinks);
  const create = useServerFn(createQuickLink);
  const remove = useServerFn(deleteQuickLink);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-quick-links"],
    queryFn: () => fetchLinks(),
  });
  const [form, setForm] = useState({ label: "", subtitle: "", url: "", sortOrder: 0 });
  const save = useMutation({
    mutationFn: () => create({ data: form }),
    onSuccess: () => {
      setForm({ label: "", subtitle: "", url: "", sortOrder: 0 });
      queryClient.invalidateQueries({ queryKey: ["admin-quick-links"] });
      queryClient.invalidateQueries({ queryKey: ["quick-links"] });
      toast.success("Quick link added");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="surface-card mt-6 p-5">
      <h2 className="text-lg font-semibold">Clickable Quick Links</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        These links appear on every student’s Profile page.
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <Input
          required
          maxLength={80}
          placeholder="Link label"
          value={form.label}
          onChange={(event) => setForm({ ...form, label: event.target.value })}
        />
        <Input
          required
          type="url"
          maxLength={500}
          placeholder="https://…"
          value={form.url}
          onChange={(event) => setForm({ ...form, url: event.target.value })}
        />
        <Input
          maxLength={160}
          placeholder="Short description (optional)"
          value={form.subtitle}
          onChange={(event) => setForm({ ...form, subtitle: event.target.value })}
        />
        <Input
          type="number"
          placeholder="Display order"
          value={form.sortOrder}
          onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
        />
        <Button type="submit" className="sm:col-span-2 sm:w-fit" disabled={save.isPending}>
          <Link2 className="size-4" /> {save.isPending ? "Adding…" : "Add quick link"}
        </Button>
      </form>
      <ul className="mt-5 space-y-2">
        {isLoading ? <li className="text-sm text-muted-foreground">Loading links…</li> : null}
        {(data ?? []).map((link) => (
          <li
            key={link.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 p-3"
          >
            <div className="min-w-0 flex-1">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-sm font-semibold text-primary hover:underline"
              >
                {link.label}
              </a>
              <p className="truncate text-xs text-muted-foreground">{link.subtitle || link.url}</p>
            </div>
            <Badge variant={link.active ? "default" : "secondary"}>
              {link.active ? "Active" : "Hidden"}
            </Badge>
            <span className="text-xs text-muted-foreground">Order {link.sort_order}</span>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Delete ${link.label}`}
              onClick={async () => {
                await remove({ data: { id: link.id } });
                queryClient.invalidateQueries({ queryKey: ["admin-quick-links"] });
                queryClient.invalidateQueries({ queryKey: ["quick-links"] });
                toast.success("Quick link removed");
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
        {!isLoading && !(data ?? []).length ? (
          <li className="text-sm text-muted-foreground">No quick links added yet.</li>
        ) : null}
      </ul>
    </section>
  );
}

function StudyGroupsSection() {
  const queryClient = useQueryClient();
  const fetchGroups = useServerFn(adminListStudyGroups);
  const review = useServerFn(adminReviewStudyGroup);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-study-groups"],
    queryFn: () => fetchGroups(),
  });
  const [leaders, setLeaders] = useState<Record<string, string>>({});
  const decide = useMutation({
    mutationFn: (input: {
      groupId: string;
      decision: "approved" | "rejected";
      leaderId?: string;
    }) => review({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-study-groups"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Group review saved");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="surface-card mt-6 p-5">
      <h2 className="text-lg font-semibold">Study Group Approval</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Review each group, choose a leader from registered members, then approve it for students.
      </p>
      <div className="mt-5 space-y-3">
        {isLoading ? <p className="text-sm text-muted-foreground">Loading groups…</p> : null}
        {(data ?? []).map((group) => {
          const selectedLeader =
            leaders[group.id] ?? group.leader_id ?? group.members[0]?.userId ?? "";
          return (
            <article key={group.id} className="rounded-xl border border-border/70 bg-card/50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                {group.logoUrl ? (
                  <img src={group.logoUrl} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                ) : null}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold">{group.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {group.description || "No description"}
                  </p>
                  <a
                    href={group.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block truncate text-xs font-semibold text-primary hover:underline"
                  >
                    Check WhatsApp link
                  </a>
                </div>
                <Badge variant={group.status === "approved" ? "default" : "secondary"}>
                  {group.status}
                </Badge>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                <select
                  className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                  value={selectedLeader}
                  onChange={(event) => setLeaders({ ...leaders, [group.id]: event.target.value })}
                >
                  <option value="">Select group leader</option>
                  {group.members.map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.fullName}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  disabled={!selectedLeader || decide.isPending}
                  onClick={() =>
                    decide.mutate({
                      groupId: group.id,
                      decision: "approved",
                      leaderId: selectedLeader,
                    })
                  }
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={decide.isPending}
                  onClick={() => decide.mutate({ groupId: group.id, decision: "rejected" })}
                >
                  Reject
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {group.members.length} registered member{group.members.length === 1 ? "" : "s"} ·
                Code {group.join_code}
              </p>
            </article>
          );
        })}
        {!isLoading && !(data ?? []).length ? (
          <p className="text-sm text-muted-foreground">No study groups have been submitted.</p>
        ) : null}
      </div>
    </section>
  );
}

function MembersSection() {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const fetchMembers = useServerFn(adminListMembers);
  const setAdmin = useServerFn(setMemberAdmin);
  const setClassRep = useServerFn(setMemberClassRep);
  const newCode = useServerFn(regenerateMemberCode);
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin-members"],
    queryFn: () => fetchMembers(),
  });

  const term = search.trim().toLowerCase();
  const members = (data ?? []).filter(
    (member) =>
      !term ||
      member.email.toLowerCase().includes(term) ||
      (member.fullName ?? "").toLowerCase().includes(term),
  );
  const adminCount = (data ?? []).filter((member) => member.isAdmin).length;

  const toggle = useMutation({
    mutationFn: (input: { userId: string; isAdmin: boolean }) => setAdmin({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      toast.success("Member access updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const toggleClassRep = useMutation({
    mutationFn: (input: { userId: string; isClassRep: boolean }) => setClassRep({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      toast.success("Class representative access updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const regenerate = useMutation({
    mutationFn: (userId: string) => newCode({ data: { userId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      toast.success("New recovery code issued");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="surface-card mt-6 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Members ({data?.length ?? 0})</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Everyone signed up for BBITClassPoint · {adminCount} administrator
            {adminCount === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            When a member asks for a password reset on WhatsApp ({SUPPORT_WHATSAPP}), send them the
            recovery code shown here. It changes automatically after they use it.
          </p>
        </div>
        <Input
          className="w-full sm:w-64"
          placeholder="Search name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="mt-4 space-y-2">
        {isLoading ? <p className="text-sm text-muted-foreground">Loading members…</p> : null}
        {members.map((member) => (
          <div
            key={member.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 bg-card/50 p-3"
          >
            {member.avatarUrl ? (
              <img src={member.avatarUrl} alt="" className="size-9 rounded-full object-cover" />
            ) : (
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                {(member.fullName || member.email || "?").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{member.fullName || "Unnamed student"}</p>
              <p className="truncate text-xs text-muted-foreground">{member.email}</p>
            </div>
            <span className="text-xs text-muted-foreground">
              Joined {new Date(member.createdAt).toLocaleDateString()}
            </span>
            <button
              type="button"
              title="Copy recovery code"
              onClick={() => {
                navigator.clipboard?.writeText(member.recoveryCode);
                toast.success("Recovery code copied");
              }}
              className="rounded-lg border border-border/70 bg-background/60 px-2.5 py-1 font-mono text-xs tracking-widest"
            >
              {member.recoveryCode || "—"}
            </button>
            <Button
              size="sm"
              variant="ghost"
              disabled={regenerate.isPending}
              onClick={() => regenerate.mutate(member.id)}
            >
              New code
            </Button>
            <Badge variant={member.isAdmin ? "default" : "secondary"}>
              {member.isAdmin ? "Administrator" : "Student"}
            </Badge>
            <Button
              size="sm"
              variant={member.roles.includes("class_rep") ? "default" : "outline"}
              disabled={toggleClassRep.isPending}
              onClick={() =>
                toggleClassRep.mutate({
                  userId: member.id,
                  isClassRep: !member.roles.includes("class_rep"),
                })
              }
            >
              {member.roles.includes("class_rep") ? "Remove class rep" : "Make class rep"}
            </Button>
            <Button
              size="sm"
              variant={member.isAdmin ? "ghost" : "outline"}
              disabled={toggle.isPending || member.id === me?.userId}
              onClick={() => toggle.mutate({ userId: member.id, isAdmin: !member.isAdmin })}
            >
              {member.isAdmin ? "Revoke admin" : "Make admin"}
            </Button>
          </div>
        ))}
        {!isLoading && !members.length ? (
          <p className="text-sm text-muted-foreground">No members match that search.</p>
        ) : null}
      </div>
    </section>
  );
}

function UploadSection() {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const fetchUnits = useServerFn(listUnits);
  const fetchCategories = useServerFn(listCategories);
  const create = useServerFn(createResource);

  const { data: units } = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => fetchCategories(),
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    topic: "",
    lecturer: "",
    unitId: "",
    categoryId: "",
    status: "published" as "published" | "draft",
  });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      toast.error("Choose a file to upload");
      return;
    }
    setBusy(true);
    try {
      const unit = (units ?? []).find((item) => item.id === form.unitId);
      const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const path = `${unit?.code ?? "general"}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage.from("resources").upload(path, file, {
        contentType: file.type || "application/octet-stream",
      });
      if (error) throw error;
      await create({
        data: {
          ...form,
          filePath: path,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type || "application/octet-stream",
        },
      });
      toast.success(`${form.title} published`);
      setForm({
        title: "",
        description: "",
        topic: "",
        lecturer: "",
        unitId: form.unitId,
        categoryId: form.categoryId,
        status: "published",
      });
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="surface-card mt-6 p-5">
      <h2 className="text-lg font-semibold">Upload a resource</h2>
      <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="BEC 2110 — Lecture 3 Notes"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Unit</Label>
          <select
            required
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            value={form.unitId}
            onChange={(event) => setForm({ ...form, unitId: event.target.value })}
          >
            <option value="">Select unit</option>
            {(units ?? []).map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.code} — {unit.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <select
            required
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            value={form.categoryId}
            onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
          >
            <option value="">Select category</option>
            {(categories ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="topic">Topic</Label>
          <Input
            id="topic"
            value={form.topic}
            onChange={(event) => setForm({ ...form, topic: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lecturer">Lecturer</Label>
          <Input
            id="lecturer"
            value={form.lecturer}
            onChange={(event) => setForm({ ...form, lecturer: event.target.value })}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="file">File</Label>
          <Input
            id="file"
            ref={fileInput}
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <select
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value as "published" | "draft" })
            }
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {busy ? "Uploading…" : "Publish resource"}
          </Button>
        </div>
      </form>
    </section>
  );
}

function ResourceTable() {
  const queryClient = useQueryClient();
  const fetchResources = useServerFn(adminListResources);
  const update = useServerFn(updateResource);
  const remove = useServerFn(deleteResource);
  const { data } = useQuery({ queryKey: ["admin-resources"], queryFn: () => fetchResources() });

  const mutate = useMutation({
    mutationFn: (input: { id: string; status: "published" | "draft" | "archived" }) =>
      update({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Resource updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="text-lg font-semibold">All resources ({data?.length ?? 0})</h2>
      <div className="mt-4 space-y-2">
        {(data ?? []).map((resource) => (
          <div
            key={resource.id}
            className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{resource.title}</p>
              <p className="text-xs text-muted-foreground">
                {(resource.unit as { code?: string } | null)?.code} ·{" "}
                {(resource.category as { name?: string } | null)?.name} ·{" "}
                {formatBytes(resource.file_size)} · {resource.download_count} downloads
              </p>
            </div>
            <Badge variant={resource.status === "published" ? "default" : "secondary"}>
              {resource.status}
            </Badge>
            <select
              className="h-8 rounded-md border border-input bg-card px-2 text-xs"
              value={resource.status}
              onChange={(event) =>
                mutate.mutate({
                  id: resource.id,
                  status: event.target.value as "published" | "draft" | "archived",
                })
              }
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Delete ${resource.title}`}
              onClick={async () => {
                await remove({ data: { id: resource.id } });
                queryClient.invalidateQueries();
                toast.success("Resource deleted");
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        {!(data ?? []).length ? (
          <p className="text-sm text-muted-foreground">Nothing uploaded yet.</p>
        ) : null}
      </div>
    </section>
  );
}

function UnitsSection() {
  const queryClient = useQueryClient();
  const fetchUnits = useServerFn(listUnits);
  const save = useServerFn(upsertUnit);
  const removeUnit = useServerFn(deleteUnit);
  const { data } = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const [form, setForm] = useState({ code: "", name: "", lecturer: "", year: 1, semester: 1 });

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="text-lg font-semibold">Units ({data?.length ?? 0})</h2>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-5"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await save({ data: form });
            setForm({ code: "", name: "", lecturer: "", year: 1, semester: 1 });
            queryClient.invalidateQueries();
            toast.success("Unit saved");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save unit");
          }
        }}
      >
        <Input
          required
          placeholder="Code"
          value={form.code}
          onChange={(event) => setForm({ ...form, code: event.target.value })}
        />
        <Input
          required
          placeholder="Unit name"
          className="sm:col-span-2"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        <Input
          placeholder="Lecturer"
          value={form.lecturer}
          onChange={(event) => setForm({ ...form, lecturer: event.target.value })}
        />
        <Button type="submit">Add unit</Button>
      </form>
      {!(data ?? []).length ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No units yet. Add each unit's real code and title above, or upload the timetable below and
          the units found in it are created for you.
        </p>
      ) : null}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {(data ?? []).map((unit) => (
          <li
            key={unit.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm"
          >
            <span>
              <span className="font-medium">{unit.code}</span> — {unit.name}{" "}
              <span className="text-xs text-muted-foreground">
                ({unit.resourceCount} published)
              </span>
            </span>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Delete ${unit.code}`}
              onClick={async () => {
                try {
                  await removeUnit({ data: { id: unit.id } });
                  queryClient.invalidateQueries();
                  toast.success(`${unit.code} removed`);
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Could not remove unit");
                }
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

type AdminSlot = {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  venue: string;
  lecturer: string;
  status: string;
  source_file: string | null;
  group_label: string | null;
  unit_id: string | null;
  unit: { id: string; code: string; name: string } | null;
};

function TimetableSection() {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const fetchUnits = useServerFn(listUnits);
  const fetchSlots = useServerFn(adminListTimetable);
  const create = useServerFn(createClassSlot);
  const update = useServerFn(updateClassSlot);
  const remove = useServerFn(deleteClassSlot);
  const importFile = useServerFn(importTimetableFromFile);
  const publishDrafts = useServerFn(publishTimetableDrafts);
  const discardDrafts = useServerFn(discardTimetableDrafts);

  const { data: units } = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const { data } = useQuery({ queryKey: ["admin-timetable"], queryFn: () => fetchSlots() });
  const slots = (data ?? []) as unknown as AdminSlot[];
  const drafts = slots.filter((slot) => slot.status === "draft");
  const live = slots.filter((slot) => slot.status === "published");

  const [instruction, setInstruction] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    unitId: "",
    dayOfWeek: 1,
    startTime: "08:00",
    endTime: "10:00",
    venue: "",
  });

  const runImport = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      toast.error("Choose the original timetable file");
      return;
    }
    setBusy(true);
    try {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Please sign in again.");
      const path = `${userId}/timetable/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
      const { error } = await supabase.storage.from("ai-uploads").upload(path, file, {
        contentType: file.type || "application/octet-stream",
      });
      if (error) throw error;
      const result = await importFile({
        data: {
          filePath: path,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          instruction,
        },
      });
      toast.success(
        `${result.drafted} class slots drafted — check and correct them below, then publish.`,
      );
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read that timetable");
    } finally {
      setBusy(false);
    }
  };

  const patch = async (
    id: string,
    values: Partial<{
      unitId: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      venue: string;
      lecturer: string;
      groupLabel: string;
      status: "draft" | "published";
    }>,
  ) => {
    try {
      await update({ data: { ...values, id } });
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the change");
    }
  };

  const SlotRow = ({ slot, editable }: { slot: AdminSlot; editable: boolean }) => (
    <li className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3 text-sm">
      {editable ? (
        <>
          <select
            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
            value={slot.unit_id ?? ""}
            onChange={(event) => patch(slot.id, { unitId: event.target.value })}
          >
            <option value="">Unit</option>
            {(units ?? []).map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.code}
              </option>
            ))}
          </select>
          <select
            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
            value={slot.day_of_week}
            onChange={(event) => patch(slot.id, { dayOfWeek: Number(event.target.value) })}
          >
            {DAYS.map((day, index) => (
              <option key={day} value={index}>
                {day}
              </option>
            ))}
          </select>
          <Input
            type="time"
            className="h-8 w-28 text-xs"
            defaultValue={slot.start_time.slice(0, 5)}
            onBlur={(event) => patch(slot.id, { startTime: event.target.value })}
          />
          <Input
            type="time"
            className="h-8 w-28 text-xs"
            defaultValue={slot.end_time.slice(0, 5)}
            onBlur={(event) => patch(slot.id, { endTime: event.target.value })}
          />
          <Input
            className="h-8 w-32 text-xs"
            placeholder="Venue"
            defaultValue={slot.venue}
            onBlur={(event) => patch(slot.id, { venue: event.target.value })}
          />
          <Input
            className="h-8 w-36 text-xs"
            placeholder="Lecturer"
            defaultValue={slot.lecturer}
            onBlur={(event) => patch(slot.id, { lecturer: event.target.value })}
          />
        </>
      ) : (
        <span className="flex-1">
          {DAYS[slot.day_of_week]} {slot.start_time.slice(0, 5)}–{slot.end_time.slice(0, 5)} ·{" "}
          {slot.unit?.code ?? "No unit"} {slot.venue ? `· ${slot.venue}` : ""}
          {slot.lecturer ? ` · ${slot.lecturer}` : ""}
        </span>
      )}
      {editable ? (
        <Button size="sm" variant="outline" onClick={() => patch(slot.id, { status: "published" })}>
          Publish
        </Button>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => patch(slot.id, { status: "draft" })}>
          Unpublish
        </Button>
      )}
      <Button
        size="icon"
        variant="ghost"
        aria-label="Delete class"
        onClick={async () => {
          await remove({ data: { id: slot.id } });
          queryClient.invalidateQueries();
        }}
      >
        <Trash2 className="size-4" />
      </Button>
    </li>
  );

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="text-lg font-semibold">Timetable</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload the original timetable, tell the assistant what to pull out, correct anything it got
        wrong, then publish it for students.
      </p>

      <form className="mt-4 grid gap-3" onSubmit={runImport}>
        <div className="space-y-1.5">
          <Label htmlFor="timetable-file">Original timetable (PDF, DOCX, TXT or CSV)</Label>
          <Input
            id="timetable-file"
            ref={fileInput}
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="timetable-instruction">What should be extracted?</Label>
          <Textarea
            id="timetable-instruction"
            placeholder="e.g. Extract only the year 2 semester 1 classes, keeping venues and lecturers as printed."
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={busy} className="w-fit">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {busy ? "Reading timetable…" : "Extract with AI"}
        </Button>
      </form>

      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-sm font-semibold">Draft slots ({drafts.length})</h3>
          {drafts.length ? (
            <>
              <Button
                size="sm"
                onClick={async () => {
                  const result = await publishDrafts();
                  queryClient.invalidateQueries();
                  toast.success(`${result.published} slots published to students`);
                }}
              >
                Publish all drafts
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await discardDrafts();
                  queryClient.invalidateQueries();
                  toast.success("Drafts discarded");
                }}
              >
                Discard drafts
              </Button>
            </>
          ) : null}
        </div>
        {drafts.length ? (
          <ul className="mt-3 space-y-2">
            {drafts.map((slot) => (
              <SlotRow key={slot.id} slot={slot} editable />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No drafts waiting. Extract a timetable above.
          </p>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold">Live for students ({live.length})</h3>
        <ul className="mt-3 space-y-2">
          {live.map((slot) => (
            <SlotRow key={slot.id} slot={slot} editable={false} />
          ))}
        </ul>
      </div>

      <form
        className="mt-8 grid gap-3 sm:grid-cols-6"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await create({ data: form });
            queryClient.invalidateQueries();
            toast.success("Class added");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not add class");
          }
        }}
      >
        <select
          required
          className="h-9 rounded-md border border-input bg-card px-2 text-sm sm:col-span-2"
          value={form.unitId}
          onChange={(event) => setForm({ ...form, unitId: event.target.value })}
        >
          <option value="">Unit</option>
          {(units ?? []).map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.code}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-md border border-input bg-card px-2 text-sm"
          value={form.dayOfWeek}
          onChange={(event) => setForm({ ...form, dayOfWeek: Number(event.target.value) })}
        >
          {DAYS.map((day, index) => (
            <option key={day} value={index}>
              {day}
            </option>
          ))}
        </select>
        <Input
          type="time"
          value={form.startTime}
          onChange={(event) => setForm({ ...form, startTime: event.target.value })}
        />
        <Input
          type="time"
          value={form.endTime}
          onChange={(event) => setForm({ ...form, endTime: event.target.value })}
        />
        <Input
          placeholder="Venue"
          value={form.venue}
          onChange={(event) => setForm({ ...form, venue: event.target.value })}
        />
        <Button type="submit" variant="outline" className="sm:col-span-6 sm:w-fit">
          Add one class manually
        </Button>
      </form>
    </section>
  );
}

type ClassEventValues = {
  id?: string;
  unitId?: string;
  title: string;
  details: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  status: "draft" | "published";
};

type ClassEventAdminRow = {
  id: string;
  unit_id: string | null;
  title: string;
  details: string;
  class_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  status: string;
};

function todayDateValue() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function AssignmentAdminSection() {
  const queryClient = useQueryClient();
  const fetchUnits = useServerFn(listUnits);
  const fetchAssignments = useServerFn(adminListAssignments);
  const create = useServerFn(createAssignment);
  const update = useServerFn(updateAssignment);
  const remove = useServerFn(deleteAssignment);
  const { data: units } = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const { data: assignments, isLoading } = useQuery({
    queryKey: ["admin-assignments"],
    queryFn: () => fetchAssignments(),
  });
  const [form, setForm] = useState({
    unitId: "",
    title: "",
    description: "",
    dueDate: "",
    weight: 0,
    status: "draft",
  });

  async function saveAssignmentStatus(row: NonNullable<typeof assignments>[number], status: "draft" | "published") {
    try {
      await update({
        data: {
          id: row.id,
          unitId: row.unit_id,
          title: row.title,
          description: row.description,
          ...(row.due_date ? { dueDate: row.due_date } : {}),
          weight: row.weight_percent,
          status,
        },
      });
      await queryClient.invalidateQueries();
      toast.success(status === "published" ? "Assignment published" : "Assignment moved to drafts");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update assignment");
    }
  }

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="font-display text-lg font-semibold">Assignment publishing</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Publish structured tasks with a unit, due date, and weight. Assignment-category documents appear alongside them for students.
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await create({ data: { ...form, weight: Number(form.weight) } });
            setForm({ unitId: "", title: "", description: "", dueDate: "", weight: 0, status: "draft" });
            await queryClient.invalidateQueries();
            toast.success("Assignment saved");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save assignment");
          }
        }}
      >
        <select
          required
          aria-label="Assignment unit"
          className="h-10 rounded-md border border-input bg-card px-3 text-sm"
          value={form.unitId}
          onChange={(event) => setForm({ ...form, unitId: event.target.value })}
        >
          <option value="">Choose unit</option>
          {(units ?? []).map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}
        </select>
        <Input required maxLength={160} placeholder="Assignment title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
        <Textarea className="sm:col-span-2" maxLength={5000} placeholder="Instructions or details" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        <div>
          <Label htmlFor="assignment-due-date">Due date</Label>
          <Input id="assignment-due-date" type="date" className="mt-1" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
        </div>
        <div>
          <Label htmlFor="assignment-weight">Weight (%)</Label>
          <Input id="assignment-weight" type="number" min={0} max={100} className="mt-1" value={form.weight} onChange={(event) => setForm({ ...form, weight: Number(event.target.value) })} />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <select
            aria-label="Assignment visibility"
            className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
          >
            <option value="draft">Save as draft</option>
            <option value="published">Publish now</option>
          </select>
          <Button type="submit">Save assignment</Button>
        </div>
      </form>

      <h3 className="mt-8 border-t border-border pt-5 text-sm font-semibold">Existing assignments</h3>
      {isLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading assignments…</p> : null}
      <ul className="mt-3 divide-y divide-border">
        {(assignments ?? []).map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{row.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {row.unit?.code ?? "Unit"} · {row.due_date ? `Due ${row.due_date}` : "No due date"} · {row.status}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                size="sm"
                variant={row.status === "published" ? "secondary" : "outline"}
                onClick={() => saveAssignmentStatus(row, row.status === "published" ? "draft" : "published")}
              >
                {row.status === "published" ? "Unpublish" : "Publish"}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Delete ${row.title}`}
                onClick={async () => {
                  try {
                    await remove({ data: { id: row.id } });
                    await queryClient.invalidateQueries();
                    toast.success("Assignment moved to Recycle Bin");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Could not delete assignment");
                  }
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {!isLoading && !assignments?.length ? <p className="mt-3 text-sm text-muted-foreground">No structured assignments yet.</p> : null}
    </section>
  );
}

function ClassEventsAdminSection() {
  const queryClient = useQueryClient();
  const fetchEvents = useServerFn(adminListClassEvents);
  const fetchUnits = useServerFn(listUnits);
  const save = useServerFn(saveClassEvent);
  const setStatus = useServerFn(setClassEventStatus);
  const remove = useServerFn(deleteClassEvent);
  const { data: events, isLoading } = useQuery({
    queryKey: ["admin-class-events"],
    queryFn: () => fetchEvents(),
  });
  const { data: units } = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const [form, setForm] = useState<ClassEventValues>(() => ({
    unitId: "",
    title: "",
    details: "",
    date: todayDateValue(),
    startTime: "08:00",
    endTime: "10:00",
    venue: "",
    status: "draft",
  }));

  const refresh = async () => queryClient.invalidateQueries();
  const updateOne = async (values: ClassEventValues) => {
    await save({ data: values });
    await refresh();
    toast.success("Class details saved");
  };

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="font-display text-lg font-semibold">Dated class publishing</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Add an individual session with its date, time, venue, details, and optional unit. Drafts remain private until published.
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await updateOne(form);
            setForm({ ...form, title: "", details: "", venue: "", status: "draft" });
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save class");
          }
        }}
      >
        <Input required maxLength={160} placeholder="Class title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
        <select
          aria-label="Class unit"
          className="h-10 rounded-md border border-input bg-card px-3 text-sm"
          value={form.unitId ?? ""}
          onChange={(event) => setForm({ ...form, unitId: event.target.value })}
        >
          <option value="">No linked unit</option>
          {(units ?? []).map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}
        </select>
        <div>
          <Label htmlFor="dated-class-date">Date</Label>
          <Input id="dated-class-date" className="mt-1" type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="dated-class-start">Starts</Label>
            <Input id="dated-class-start" className="mt-1" type="time" required value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="dated-class-end">Ends</Label>
            <Input id="dated-class-end" className="mt-1" type="time" required value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} />
          </div>
        </div>
        <Input maxLength={180} placeholder="Venue" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} />
        <select
          aria-label="Class visibility"
          className="h-10 rounded-md border border-input bg-card px-3 text-sm"
          value={form.status}
          onChange={(event) => setForm({ ...form, status: event.target.value as ClassEventValues["status"] })}
        >
          <option value="draft">Save as draft</option>
          <option value="published">Publish now</option>
        </select>
        <Textarea className="sm:col-span-2" maxLength={5000} placeholder="Class details or notes for students" value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} />
        <Button type="submit" className="sm:w-fit">Save dated class</Button>
      </form>

      <h3 className="mt-8 border-t border-border pt-5 text-sm font-semibold">Existing dated classes</h3>
      {isLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading dated classes…</p> : null}
      <div className="mt-3 space-y-3">
        {(events ?? []).map((event) => (
          <ClassEventEditor
            key={event.id}
            event={event as ClassEventAdminRow}
            units={units ?? []}
            onSave={updateOne}
            onStatusChange={async (status) => {
              try {
                await setStatus({ data: { id: event.id, status } });
                await refresh();
                toast.success(status === "published" ? "Class published" : "Class moved to drafts");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not update class");
              }
            }}
            onDelete={async () => {
              try {
                await remove({ data: { id: event.id } });
                await refresh();
                toast.success("Class moved to Recycle Bin");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not delete class");
              }
            }}
          />
        ))}
      </div>
      {!isLoading && !events?.length ? <p className="mt-3 text-sm text-muted-foreground">No dated classes have been added.</p> : null}
    </section>
  );
}

function ClassEventEditor({
  event,
  units,
  onSave,
  onStatusChange,
  onDelete,
}: {
  event: ClassEventAdminRow;
  units: Array<{ id: string; code: string; name: string }>;
  onSave: (values: ClassEventValues) => Promise<void>;
  onStatusChange: (status: "draft" | "published") => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [values, setValues] = useState({
    unitId: event.unit_id ?? "",
    title: event.title,
    details: event.details,
    date: event.class_date,
    startTime: event.start_time.slice(0, 5),
    endTime: event.end_time.slice(0, 5),
    venue: event.venue,
  });
  const [saving, setSaving] = useState(false);
  const status: "draft" | "published" = event.status === "published" ? "published" : "draft";

  return (
    <form
      className="rounded-lg border border-border p-4"
      onSubmit={async (submitEvent) => {
        submitEvent.preventDefault();
        setSaving(true);
        try {
          await onSave({ ...values, id: event.id, status });
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Could not save class details");
        } finally {
          setSaving(false);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">{event.title}</p>
        <span className="text-xs text-muted-foreground">{status}</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Input required maxLength={160} aria-label="Class title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} />
        <select aria-label="Class unit" className="h-10 rounded-md border border-input bg-card px-3 text-sm" value={values.unitId} onChange={(e) => setValues({ ...values, unitId: e.target.value })}>
          <option value="">No linked unit</option>
          {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}
        </select>
        <Input aria-label="Class date" type="date" required value={values.date} onChange={(e) => setValues({ ...values, date: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <Input aria-label="Start time" type="time" required value={values.startTime} onChange={(e) => setValues({ ...values, startTime: e.target.value })} />
          <Input aria-label="End time" type="time" required value={values.endTime} onChange={(e) => setValues({ ...values, endTime: e.target.value })} />
        </div>
        <Input aria-label="Venue" maxLength={180} value={values.venue} onChange={(e) => setValues({ ...values, venue: e.target.value })} />
        <Textarea aria-label="Class details" className="sm:row-span-2" maxLength={5000} value={values.details} onChange={(e) => setValues({ ...values, details: e.target.value })} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="submit" size="sm" variant="outline" disabled={saving}>Save changes</Button>
        <Button type="button" size="sm" variant={status === "published" ? "secondary" : "default"} onClick={() => void onStatusChange(status === "published" ? "draft" : "published")}>
          {status === "published" ? "Unpublish" : "Publish"}
        </Button>
        <Button type="button" size="icon" variant="ghost" aria-label={`Delete ${event.title}`} onClick={() => void onDelete()}>
          <Trash2 className="size-4" />
        </Button>
      </div>
    </form>
  );
}

function AnnouncementsSection() {
  const queryClient = useQueryClient();
  const fetchAnnouncements = useServerFn(adminListAnnouncements);
  const save = useServerFn(upsertAnnouncement);
  const remove = useServerFn(deleteAnnouncement);
  const { data } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: () => fetchAnnouncements(),
  });
  const [form, setForm] = useState({
    title: "",
    body: "",
    status: "published" as "published" | "draft",
  });

  return (
    <section className="surface-card mt-8 p-5">
      <h2 className="text-lg font-semibold">Announcements</h2>
      <form
        className="mt-4 space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            await save({ data: form });
            setForm({ title: "", body: "", status: "published" });
            queryClient.invalidateQueries();
            toast.success("Announcement saved");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save");
          }
        }}
      >
        <Input
          required
          placeholder="Title"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <Textarea
          placeholder="Message"
          value={form.body}
          onChange={(event) => setForm({ ...form, body: event.target.value })}
        />
        <div className="flex gap-3">
          <select
            className="h-9 rounded-md border border-input bg-card px-2 text-sm"
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value as "published" | "draft" })
            }
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <Button type="submit">Post announcement</Button>
        </div>
      </form>
      <ul className="mt-4 space-y-2">
        {(data ?? []).map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.status}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Delete announcement"
              onClick={async () => {
                await remove({ data: { id: item.id } });
                queryClient.invalidateQueries();
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
