import logoAsset from "@/assets/studylyn-logo.png";
import brianAsset from "@/assets/brian-macharia.png";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Code2,
  Compass,
  GraduationCap,
  Lightbulb,
  Rocket,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About StudyLyn — Learn. Connect. Grow. Succeed." },
      {
        name: "description",
        content:
          "StudyLyn brings academic resources, class information, assignments, and student connections together. Founded by Brian Macharia Kariuki at DEKUT, Kenya.",
      },
      { property: "og:title", content: "About StudyLyn — Learn. Connect. Grow. Succeed." },
      {
        property: "og:description",
        content:
          "The story, purpose, values, and vision behind StudyLyn, founded by Brian Macharia Kariuki.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    title: "Student first",
    body: "We begin with students’ real needs and shape the platform around their academic experience.",
    icon: GraduationCap,
  },
  {
    title: "Innovation",
    body: "We use technology to solve everyday academic challenges in useful, practical ways.",
    icon: Lightbulb,
  },
  {
    title: "Accessibility",
    body: "Important learning tools and information should be convenient to reach when students need them.",
    icon: BookOpen,
  },
  {
    title: "Collaboration",
    body: "Learning becomes more meaningful when students can connect, communicate, and support one another.",
    icon: Users,
  },
  {
    title: "Integrity",
    body: "We value transparency, responsibility, and trust in the way the platform serves its community.",
    icon: ShieldCheck,
  },
  {
    title: "Growth",
    body: "We keep learning, listening, and improving as students’ needs evolve.",
    icon: Rocket,
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="hero-gradient relative overflow-hidden text-primary-foreground">
        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pb-14 pt-12 text-center sm:px-6">
          <img src={logoAsset} alt="StudyLyn logo" className="h-14 w-auto" />
          <span className="glass-tint mt-4 inline-flex rounded-full px-3 py-1 text-xs font-medium">
            DEKUT BBIT 2026 Hub
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
            Learn. Connect. Grow. Succeed.
          </h1>
          <p className="mt-3 max-w-2xl text-base font-medium text-primary-foreground/90 sm:text-lg">
            A student-focused academic platform, founded by Brian Macharia Kariuki in Kenya.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <section className="surface-card mt-6 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase text-primary">Our purpose</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">One place for a more organised student life</h2>
          <p className="mt-4 text-sm leading-relaxed text-foreground/90 sm:text-base">
            StudyLyn is a student-focused academic platform built to make university learning more
            organised, accessible, collaborative, and convenient. We believe every student deserves
            access to the right academic resources, timely information, meaningful academic
            connections, and tools that make the learning journey easier.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
            University life asks students to keep track of lecture timetables, assignments,
            announcements, academic resources, examinations, group discussions, and deadlines.
            When these details are scattered across different channels, staying organised and
            informed becomes harder. StudyLyn brings these essential academic activities together
            in one central digital platform.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
            Our goal is simple: make academic life easier by connecting students, information, and
            learning resources in one place.
          </p>
        </section>

        <section className="mt-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-primary">01 · Why StudyLyn was created</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">A student’s experience became a reason to build</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              StudyLyn did not begin in a corporate office or a technology laboratory. It began
              with the experience of university life and a simple question: could academic
              information be easier to find, follow, and use?
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              After joining Dedan Kimathi University of Technology (DEKUT), Brian Macharia Kariuki,
              a first-year Bachelor of Business Information Technology (BBIT) student, experienced
              the familiar challenges of finding learning materials, following announcements,
              keeping up with assignments, accessing past examination papers, and staying
              connected with classmates. He saw that students needed more than scattered
              documents and separate chat groups: they needed an organised academic home.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Rather than waiting for someone else to create that solution, Brian decided to begin
              building one. With an interest in technology and self-taught website development, he
              started with an idea and learned by making it real. Planning, experimenting,
              troubleshooting, and continuing development alongside university studies all became
              part of the work. The journey included technical challenges and late nights, but the
              purpose remained steady: build something useful for students.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              StudyLyn grew from that determination into a platform for bringing class information,
              resources, communication, and study tools into one clearer experience. It reflects a
              belief Brian continues to carry: students do not have to wait until graduation to
              create meaningful solutions. An idea can start with one person who notices a problem,
              chooses to learn, and keeps working toward a better answer.
            </p>
          </div>
        </section>

        <section className="glass-panel mt-8 overflow-hidden">
          <div className="grid gap-6 p-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:p-7">
            <img
              src={brianAsset}
              alt="Brian Macharia Kariuki, founder of StudyLyn"
              className="mx-auto aspect-square w-full max-w-[220px] rounded-xl object-cover ring-1 ring-border sm:mx-0"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary">
                <Code2 className="size-4" /> Founder · Builder
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold">Brian Macharia Kariuki</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                BBIT student at Dedan Kimathi University of Technology · Kenya
              </p>
              <p className="mt-4 text-sm leading-relaxed text-foreground/90">
                Brian is the founder and builder behind StudyLyn. His interest in technology grew
                into a desire to make digital products that address real, everyday needs. As a
                student, he saw how the effort of searching for class notes, tracking deadlines,
                and keeping up with changing information could make university life less
                manageable. He began developing StudyLyn to bring those pieces closer together.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                Building while studying required persistence, curiosity, and a willingness to learn
                through each challenge. Brian planned the idea, explored how it could work, taught
                himself the web-development skills he needed, and kept improving the platform with
                its students in mind. StudyLyn represents his belief that meaningful innovation can
                begin before someone has every answer or every resource: start with what you have,
                learn along the way, and make something that helps.
              </p>
              <blockquote className="mt-4 border-l-2 border-primary pl-4 text-sm italic text-muted-foreground">
                “Don’t wait until you have everything figured out to start building. Start with
                what you have, learn along the way, and create something that makes a difference.”
              </blockquote>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-primary">02 · What we do</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Make academic information easier to use</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              StudyLyn provides a central place for students to find published learning resources,
              follow class schedules and announcements, keep assignment progress visible, prepare
              with exam tools, and connect through study groups. Personal study sessions help
              students give focused time to learning and see their own progress.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-primary">03 · Who we serve</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">A home for the DEKUT BBIT 2026 community</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              StudyLyn is built around the needs of students who want clearer access to academic
              information and a more connected learning experience. It aims to help students spend
              less effort searching across disconnected channels and more effort learning,
              collaborating, and preparing for what comes next.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-primary">04 · What makes StudyLyn different</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Built around real student needs</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["Connected", "Resources, schedules, assignments, notices, and student communities belong in one organised experience."],
              ["Practical", "The platform focuses on everyday academic tasks students already need to manage."],
              ["Collaborative", "Students can find ways to study and communicate together, not just collect files."],
              ["Growing", "StudyLyn is a continuing project, shaped by learning, feedback, and changing student needs."],
            ].map(([title, body]) => (
              <article key={title} className="surface-card p-4">
                <h3 className="font-display text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-primary">05 · Our values</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Principles that guide the work</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map(({ title, body, icon: Icon }) => (
              <article key={title} className="surface-card p-4">
                <Icon className="size-5 text-primary" />
                <h3 className="mt-3 font-display text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary">
              <Compass className="size-4" /> 06 · Looking ahead
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold">A long-term learning ecosystem</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              StudyLyn’s vision is to move beyond disconnected ways of sharing academic information
              toward an integrated digital environment where students can manage more of their
              university learning experience. The work ahead is to keep improving the academic
              tools, strengthen student communities, and respond to genuine educational needs.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Building a meaningful platform is continuous work. StudyLyn is committed to
              listening, learning, and improving as the community grows.
            </p>
          </div>
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary">
              <Target className="size-4" /> 07 · Our promise
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Purpose beyond a student website</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              We are here to make academic information easier to access, learning more
              collaborative, communication more organised, and student life more manageable.
              StudyLyn is built on a simple belief: when students have access to the right
              information, the right tools, and the right community, they have a better opportunity
              to succeed.
            </p>
          </div>
        </section>

        <section className="surface-card mt-10 p-6 text-center sm:p-8">
          <Rocket className="mx-auto size-7 text-primary" />
          <h2 className="mt-3 font-display text-2xl font-semibold">StudyLyn</h2>
          <p className="mt-2 text-sm font-semibold text-primary">Learn. Connect. Grow. Succeed.</p>
          <p className="mt-3 text-sm text-muted-foreground">Built with purpose. Inspired by students. Designed for the future of learning.</p>
          <p className="mt-1 text-xs text-muted-foreground">Founded by Brian Macharia Kariuki · Kenya</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/auth">Join StudyLyn</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/">Back to home</Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}