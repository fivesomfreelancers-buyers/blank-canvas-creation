# Mobile-first FIVESOM redesign

## Student Studio learning workspace
- [ ] Arrange navigation, course/lesson list and player in three columns; retain people, chat, live and exams.
- [ ] Enforce sequential lesson access and completion; remove forward seeking and add 10-second rewind.
- [ ] Run lesson-rule tests and available browser checks.

## December 6 follow-up fixes
- [ ] Route gig completion and message links into dashboard sections, preserving the selected conversation.
- [ ] Fix live camera publication, readable controls, screen-share layout and live scheduling failures.
- [ ] Count only failed registration attempts and resume incomplete profile setup.
- [ ] Run regression tests and available browser checks; document authenticated checks that need a real session.

## Buyer connection requests
- [x] Reorganize gig contact options and add four automatic service questions plus free-text requests.
- [x] Add profile Connect flow and server-enforced freelancer acceptance before new direct chats.
- [x] Add realtime freelancer dashboard request accept/decline controls while preserving existing conversations and orders.
- [x] Pass 12 focused tests, mobile/desktop public checks and a rolled-back database request/accept/outsider-denial test.
- [ ] Verify signed-in browser acceptance in the freelancer dashboard — external user-managed authentication cannot supply a testing session.

## Homepage talent, category discovery and FAQ visuals
- [x] Add up to ten real ranked freelancers in a responsive 3 / 2 / 3 / 2 layout with names, avatars, skills, real ratings and staff scores.
- [x] Rebuild Work for absolutely anything with category controls, side navigation and matching published-gig bento cards.
- [x] Move FAQs left and add two original Fivesom marketplace/Academy illustrations using the supplied blue palette.
- [x] Verify ten profiles, the 3 / 2 / 3 / 2 desktop layout, category interactions and FAQ visuals at 320, 390, 1280 and 2326px; no overflow or page errors.

## Academy exams and instructor workspace
- [x] Add course-linked teacher-written exams, Golden 50 / Platinum 100 mixed questions, private answer keys and server-scored live play.
- [x] Add student entry, host pacing, results and leaderboard; preserve reusable exams as confirmed by the user.
- [x] Expand Studio to the viewport and add private editable Calendar notes.
- [x] Run 16 Academy tests and check isolated editor/calendar layouts at 320/390/834/2326px without horizontal overflow; migration and build pass.
- [ ] Verify saved exam, host/student game and calendar persistence end-to-end — external user-managed authentication cannot supply a testing session; isolated layout checks are not authenticated workflow verification.

## Academy live classroom
- [x] Add course-free private live test entry for approved instructors/staff without changing student invitation rules or weekly quotas.
- [ ] Verify practice classroom connection signed in — external user-managed authentication cannot supply a testing session.
- [x] Add internal classroom entry, device preview and responsive teaching layout.
- [x] Verify saved LiveKit credentials against the room service; four deployed-function/security tests and eleven Academy rule tests pass.
- [x] Add student live schedules/My Learning and secure session lifecycle, scheduling limits and attendance.
- [x] Add enrolled-student course community, connection-error recovery and mobile classroom sizing.
- [ ] Verify authenticated instructor/student live classroom end-to-end — user-managed Supabase cannot supply a testing session; sandbox WebRTC connection timed out although the LiveKit room service accepted credentials. No live sessions exist yet.

## Homepage appearance follow-up
- [x] Remove the marked three freelancer discovery cards and replace client cards with a one-at-a-time glass showcase; hover, keyboard and touch selection verified at 320/390/834px plus desktop.
- [x] Rebuild the video hero with large search, quick/trending tabs and working service suggestions.
- [x] Add original LifeWolf/WaliNews client logos and clearly labelled draft testimonials; add three real-gig discovery cards.
- [x] Show Stripe, Supabase, OneDrive and WorldRemit technology logos; user confirmed both additional services are used.
- [x] Verify the redesigned homepage, search tabs, links and playing video; 320/390/834px layouts have no horizontal overflow and four tests passed.
- [x] Remove the first-section freelancer animation; use black brand wordmarks and scoped glass search styling without restyling other sections.
- [x] Verify homepage search and updated appearance in the browser; black wordmarks, no freelancer animation, working search and no horizontal overflow at 390px.

## Jobs marketplace
- [x] Add secure buyer jobs, manual one-hour review, applications, follows, CV snapshots and hiring agreements
- [x] Add Explore Jobs, buyer My Jobs, Admin/Founder Job Approvals and freelancer applications
- [x] Generate real-profile CV previews and PNG downloads with Fivesom.net watermark
- [x] Connect accepted agreements to existing orders/payment without changing gig workflows
- [x] Test validation and public/mobile views; 15 regression tests pass and 320–834px public views have no overflow
- [ ] Verify signed-in posting, approval, CV export, application and real checkout — blocked by external unmanaged authentication; no real jobs exist for public detail verification

## Buyer acquisition and search visibility
- [x] Audit November 9 brief and live Fivesom; polish buyer-first Google/page copy and preserve freelancer opportunities
- [x] Add public Jobs discovery, paginated approval-filtered sitemap, private buyer acquisition summary and consent-aware analytics initialization
- [x] Verify public buyer journeys and 20 regression tests; save truthful audit and next steps
- [ ] Verify deployed Netlify copy, Google index coverage, GA4 country/referral/conversion reports and signed-in growth screen — blocked by external deployment/report access and unmanaged authentication
- [ ] Confirm specific bilingual/service buyer content with real customer project evidence before creating segment pages; no fabricated offers or country inventory

## Email restoration
- [x] November 9: verify provider acceptance, repair retry throttling and audit gig/message/event coverage; five fresh queued emails received provider IDs after throttling
- [x] Deploy deduplicated Admin/Founder gig submission/resubmission notification sender and correct review links
- [ ] Complete presence-aware grouping and additional revision/review/dispute/payment/withdrawal event coverage; implementation remains outstanding, inbox and signed-in tests require recipient evidence/unmanaged authentication
- [x] Diagnose notification failure: deployed email requests return provider 403 project authorization denied
- [x] Restore shared provider path for messages/support/news; provider IDs verified, direct-key configuration no longer requires gateway keys
- [x] Verify existing email outbox and active once-per-minute retry schedule; failed notifications remain queued
- [ ] Verify new gig and paid-order inbox delivery — no real submission/order test or recipient inbox evidence available

- [x] Establish shared mobile viewport, safe-area, touch-target, and overflow foundations
- [x] Redesign mobile navigation and dashboard navigation without changing desktop
- [x] Rebuild mobile messaging list, chat viewport, composer, attachments, and unread indicators
- [x] Refine homepage sections, steps, motion, and footer for phones
- [x] Refine mobile search, freelancer profiles, gig details, package selection, and checkout
- [x] Refine buyer/freelancer dashboards, orders, delivery, requirements, and dispute chat
- [ ] Validate public and authenticated-capable routes at 320, 360, 375, 390, 414, and 430px plus landscape
- [x] Run lint, typecheck, route validation, and production build

## Existing unresolved verification

- [x] Fix returned-gig editing and resubmission; five regression tests verify Pending Review and the five-hour deadline
- [ ] Verify corrected-gig resubmission through a signed-in freelancer session — blocked by external unmanaged authentication

- [ ] Authenticated cross-browser onboarding checks remain blocked by external unmanaged authentication

## Completed follow-ups (Sep 27)
- [x] Copy-link buttons on freelancer profile and gig pages (verified at 390px, no errors)
- [x] Production build + prerender verified (238 static pages, canonical/meta present)

## Consistent website refresh
- [x] Refine shared light/dark tokens, Home, Explore, gig/job cards and gig detail spacing.
- [x] Simplify Buyer/Freelancer dashboard navigation and real-data order activity indicators.
- [x] Add animated gig confirmation after persisted success, retaining Pending Review.
- [x] Check Home, Explore, Jobs, filters, search and a real gig at 390px/1280px; 13 regression tests pass.
- [ ] Verify signed-in dashboards and animated gig submission end-to-end — user-managed Supabase cannot supply a testing session.

## Admin / Founder management refresh
- [ ] Restyle both management shells without changing permissions or workflows.
- [ ] Add separate Academy overview, instructor/plan filters, course enrollments and truthful finance reporting.
- [ ] Remove the 1,000-row directory/related analytics cap and verify pagination with tests.
- [ ] Verify signed-in management screens — user-managed Supabase cannot mint a testing session.

## Compact course instructor card
- [x] Group instructor showcase into compact cards and remove duplicated chat/live sections from course detail.
- [x] Check compact card on desktop/mobile with mocked course records; build passes. Real signed-in course session not tested.

## Support self-service FAQ
- [x] Add exactly 12 grouped questions and detailed selected answers to Support and its existing conversation.
- [x] Questions now live in the dashboard Help Center FAQ tab.

## Route clean-up and central Help Center (Dec 20)
- [x] Retire /index, /support/trust-safety, /freelancer/payouts, /services/:cat/:sub, /jobs/:jobId and /select-role as pages; old addresses redirect (checked in browser).
- [x] Dashboard Help Center with Support chat, Fivesom News, FAQ and Contact; Support/News removed from dashboard Messages; mocked desktop/mobile check passed.
- [ ] Verify a real support message, staff reply and notification signed in — external user-managed authentication cannot supply a testing session.

## Instructor workspace and withdrawals (Dec 20)
- [x] Expand Instructor Studio panels and add a dedicated Wallet & withdrawals view with $20 minimum and 15% fee.
- [x] Check desktop/mobile navigation and withdrawal presentation with mocked accounts.
- [x] Connect dedicated confirmed Academy payments and withdrawal requests; no existing enrollments converted to payments.
- [x] Add staff confirmation of external course receipts and manual payout review; three unit tests and rolled-back database rule checks pass.
- [ ] Verify a real external receipt and actual payout through signed-in instructor/staff accounts — requires a real received payment and manual payout evidence.

## Instructor Wallet reference layout
- [x] Match supplied wallet layout while retaining confirmed-student-payment-only withdrawals.
- [x] Check desktop/mobile view, zero-balance/under-minimum disabling and request dialog using mocked accounts; three wallet tests pass.
