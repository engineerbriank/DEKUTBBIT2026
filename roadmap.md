- [x] Fix study-group creation and WhatsApp links
- [x] Add secure group-logo uploads and display
- [x] Add profile photo uploads and display
- [x] Add WhatsApp and email class-rep contact
- [x] Apply uploaded logo and center landing header
- [x] Verify signed-in and public experiences
# Roadmap

- [x] Require confirmation for Cloud email signups and provide emailed password-reset screens
- [x] Disable legacy code-based password resets; preserve existing recovery records
- [ ] Verify email delivery end-to-end — blocked by sender-domain DNS verification
- [ ] Apply confirmation settings to the separate Vercel backend — requires access to its auth settings

- [x] Hide the published Lovable badge
- [x] Make the visual experience light-first
- [x] Rename the public, sign-in, shell, and dashboard branding to DEKUT BBIT 2026 · DIGITAL STUDENT PLATFORM
- [x] Verify the updated pages and current build

- [x] Correct Makamesco M-Pesa request and status handling
- [x] Apply final green reference redesign across the shared app shell
- [x] Verify public and authenticated flows at desktop and mobile widths
- [x] Replace the green system with the approved blue reference palette
- [x] Match the dashboard cards, greeting banner, class list, announcement rows, and mobile navigation to the uploaded reference

## StudyLyn rename + compact redesign + signup policy (Nov 3)
- [x] Rename project to StudyLyn (subtitle "DEKUT BBIT 2026 Hub") across app, PWA manifest, SMS and email templates
- [x] Compact scale (15px root) and tightened shell/dashboard/landing
- [x] Signup restricted to emails ending 26@students.dkut.ac.ke (client + DB trigger on Cloud and on own Supabase); admin = kariuki.macharia26@students.dkut.ac.ke with auto-grant + manually granted on own Supabase
- [x] New landing page ("Learn. Plan. Achieve.") with the uploaded StudyLyn logo
- [x] Bundle logo + photos into src/assets so images load on Vercel (fixes logo missing on Vercel)
- [x] Verify signed-in dashboard desktop + mobile
- [ ] Remind: Vercel redeploy needs latest commit; email confirmation toggle + redirect URL on own Supabase dashboard

## Academic publishing and student tools (Nov 6)
- [x] Separate assignment-category documents from general resources and show them on Assignments
- [x] Add admin structured-assignment publishing and management controls
- [x] Add dated class publishing with editable details, time, venue, unit and student visibility
- [x] Add dated classes to student Calendar and shared navigation without replacing the weekly timetable
- [x] Add private, saved study sessions with start, pause, resume, completion and one-running-session limit
- [x] Rewrite About around the supplied StudyLyn story, keeping only Brian’s profile
- [x] Run focused tests, verify generated routes/build and review changed-page metadata
- [ ] Verify signed-in timer and admin publishing flows — test account creation is blocked by the school-email trigger
- [x] Commit the finished changes
