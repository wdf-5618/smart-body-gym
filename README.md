# Smart Body Gym — Frontend

A responsive gym website built with React and Vite. This first implementation focuses on programme discovery, membership enquiries and a clear contact journey.

## Current frontend

- Distinctive responsive gym brand layout with mobile navigation.
- Training programme, membership enquiry and FAQ sections.
- Membership / coaching enquiry form with client-side validation.
- Optional integration with a secure endpoint using \`VITE_GYM_ENQUIRY_ENDPOINT\`.
- No browser persistence of personal enquiry data.
- Explicit not-connected state; the form does not claim to send when the endpoint is missing.
- Semantic sections, keyboard focus states and reduced-motion support.

## Run locally

Requires Node.js 22.12 or newer.

\`\`\`sh
npm install
npm run dev
\`\`\`

Production build:

\`\`\`sh
npm run build
npm run preview
\`\`\`

## Enquiry storage (Supabase)

The membership enquiry form writes to the dedicated `gym_enquiries` table when the two environment variables below are configured:

```env
VITE_SUPABASE_URL=https://ekkidlmvckzakpkexqng.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Copy `.env.example` to `.env.local` for local development and add the project's publishable key. The key is designed for browser use. The app must never contain a Supabase secret/service-role key.

Row Level Security is enabled. The public role can insert valid gym enquiries only; it cannot read, update or delete submissions. The schema migration is in `supabase/migrations/` and is synchronized across the three website repositories because they share one dedicated Supabase project.

A successful response means the enquiry was stored in Supabase. It does not send an email notification. Without configuration, the form prepares copyable text and explicitly says nothing was sent or stored.

Before public launch, add bot/spam protection, confirm the gym's privacy notice and retention rules, configure authorised staff access to submissions, and verify the contact details and service information.

## Owner verification required before public launch

Opening hours, actual address, contact number, email, facilities, available programmes, instructor credentials, class timetable, membership plans, rates, policies and gym photos have not been verified. The current programme descriptions are proposed generic website copy, not a claim that each service is offered. Confirm all business information with the owner before launch.

## Quality checklist

- [x] Responsive desktop and mobile layout.
- [x] Mobile navigation and accessible FAQ accordion.
- [x] Required-field validation and clear submission status.
- [x] No local storage of membership enquiries.
- [x] No fabricated opening hours, location, timetable or membership prices.
- [ ] Verify actual facilities, training services, rates and opening hours.
- [ ] Confirm official contact channels and approved imagery.
- [ ] Configure and test secure enquiry delivery.
- [ ] Run browser tests with verified business content.
