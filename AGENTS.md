# Project rules

- Homepage glass effects stay scoped to hero and client-showcase classes so other pages and sections retain their existing surfaces.
- Client showcases derive selectable panels from the client array and expand only the selected panel, supporting hover, keyboard and touch without duplicating project data.
- Homepage discovery uses published search results for service cards and tag-frequency suggestions; this avoids invented profiles and search analytics.

- New and corrected gigs share the server review submission helper; confirm the persisted review state before reporting success so editing cannot bypass approval.
- Message, order, and system notification sends share the provider helper and stable event idempotency keys; report success only with a provider acceptance ID.
- Gig review emails queue once per review-history event and staff recipient; the sender revalidates staff roles and shares the notification provider helper.
- Public page canonicals use the shared SEO URL helper in client metadata, sitemap and prerender; keep media resolution separate so hosting redirects and asset URLs stay consistent.
- Prerendered structured data shares the visible page schema sources and is replaced on client mount, preventing crawler-only claims and duplicate schema.
- Buyer funnel events require analytics consent and contain no free text, user/order IDs or payment details; verified payment events are measurement only, never the financial ledger.
- GA loads only after analytics consent with automatic page tracking disabled so private checkout URLs are not collected.
- Buyer guide content is shared by the visible homepage and prerender output so acquisition content stays consistent for visitors and crawlers.
- Public marketplace positioning is shared between homepage metadata, visible copy and prerender output so buyer and freelancer offers remain consistent.
- Buyer acquisition summaries use a server-authorized Admin/Founder aggregate RPC; unknown external source metrics stay unavailable rather than fabricated.
- Sitemap reads paginate and fail without replacing the previous file when public sources fail; only approved open jobs and published gigs are listed to keep private work out of search.
- Jobs use separate job/application/agreement records and authenticated database RPCs; public reads are approval-gated and hiring enters the existing idempotent paid-order pipeline so gig workflows and the financial ledger stay intact.
- Explore job-posting controls fail closed until authoritative account state confirms a completed active buyer; excluding only freelancers exposes controls during loading and to other roles.
- CV previews and exports share the same real-profile snapshot component; private application files use signed Storage URLs so public profile content does not make proposals public.
- Order requirements and delivery forms share per-file size validation matching their Storage buckets, keeping labels and rejection rules consistent.- Human checks: Turnstile tokens are verified only in the turnstile-verify function; database triggers on messages/gigs/jobs/applications require a server-recorded pass so browser-only bypass fails.
- Off-platform contact detection lives in the database (detect_offplatform_contact + enforce_content_safety triggers); the browser highlighter and report_content_scan RPC only display and log, so blocking cannot be bypassed client-side.

- Academy classrooms use LiveKit with server-issued enrollment-scoped tokens; no egress/recording calls are allowed, and scheduling limits remain database-enforced.
- The classroom function owns its Deno dependency configuration so server SDK tests resolve independently of frontend packages.
- Enrolled students access course community through the same RLS-protected posts as Instructor Studio; never expose community posts on public course previews.
- Marketplace presentation shares semantic theme tokens and existing cards; dashboard activity derives from live order counts, and gig confirmations appear only after the existing persisted-state check.
- Academy live sessions are invite-only: up to 10 enrolled students per session via academy_set_live_invites RPC, weekly limits (Golden 1, Platinum 3, UTC Monday reset) in the schedule trigger, and the classroom function checks invites, so limits cannot be bypassed in the browser.
- Academy exams use owner-only saved answer keys and immutable game snapshots; authenticated RPCs enforce plan limits, enrollment, host pacing, deadlines and one server-scored answer per student/question so client input cannot award points; the correct answer is revealed only to a caller whose own answer is already locked or once the question closes.
- Instructor calendar notes are private RLS-protected records and independent of live-session quotas so planning does not consume teaching allowance.
- Course-free live practice uses a server-authorized approved-instructor/staff branch and a single-participant user-scoped LiveKit room; it never creates courses or consumes scheduled-class quotas, and ordinary student invitation rules remain unchanged.
- Student Studio (/academy/learning) shows per-course plan, people, comments, live and exams from the same tables the Instructor Studio writes; classmates come from the membership-checked academy_course_classmates RPC (no emails) so students and instructors share one source.

- Instructor portfolio, certifications, experience and education live in academy_instructor_profiles (public read, owner write); Studio editor and the public "Your instructor" card read the same row so edits show instantly.
- Dashboard sections use URL state and legacy redirects preserve conversation parameters and navigation state, so notifications and browser history open the same embedded workspace.
- LiveKit owns initial camera/microphone publication through its room props; competing connected-event publishers can switch the same track off.
- Live scheduling validation runs as a security-definer trigger with explicit ownership/approval checks, so locking the private plan row does not require granting instructors plan-edit access.
- Links follow their own target: the global click handler only strips `_blank` from in-app workspace paths and never forces a new tab, so browsing stays in one tab.

- Course landing pages keep instructor showcases compact via an opt-in display variant; community chat and live invitations stay in Studio workspaces to avoid duplicate learning interfaces.

- Job details and service types open inside their parent pages via query links built in `src/lib/publicPaths.ts`; retired page addresses redirect through `LegacyRedirect` so old links never 404.
- Fivesom Support and News render in the dashboard Help Center from the same system conversations; dashboard Messages lists private chats only, while the universal inbox keeps both for members without a dashboard.

- Academy finance is separate from gig wallets: staff-only receipt confirmation and server-authorized withdrawal RPCs reserve confirmed funds under an instructor lock; only staff records manual payouts, preventing estimates or browser input from creating earnings.
