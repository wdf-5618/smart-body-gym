# Smart Body Gym — Frontend

A responsive gym website built with React and Vite. This first implementation focuses on programme discovery, membership enquiries and a clear contact journey.

## Current frontend

- Distinctive responsive gym brand layout with mobile navigation.
- Training programme, membership enquiry and FAQ sections.
- Membership / coaching enquiry form with client-side validation.
- Supabase insert-only membership enquiry integration using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- No browser persistence of personal enquiry data.
- Explicit not-connected state; the form does not claim to send when the endpoint is missing.
- Semantic sections, keyboard focus states and reduced-motion support.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Production build:

```sh
npm run build
npm run preview
```

## Enquiry storage (Supabase)

The membership enquiry form writes to the dedicated `gym_enquiries` table when the two environment variables below are configured:

```env
VITE_SUPABASE_URL=https://ekkidlmvckzakpkexqng.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Copy `.env.example` to `.env.local` for local development and add the project's publishable key. The key is designed for browser use. The app must never contain a Supabase secret/service-role key.

Row Level Security is enabled. Public visitors can insert valid gym enquiries only; they cannot read, update or delete submissions. Authenticated staff access is scoped through `client_site_admins` and the `gym` site key. The migration is in `supabase/migrations/` and is shared across the three repositories because they use one dedicated Supabase project.

The site now includes a staff inbox screen with synthetic sample records for preview and a password sign-in flow for the authorised gym account. The gym owner account has not yet been created or assigned. Live inbox access requires a real Supabase Auth user and a trusted administrator to assign the `gym` site key in `client_site_admins`. Email notifications are not configured. A successful response means the enquiry is stored in Supabase; it does not mean the gym has been notified. Without the environment variables, the form prepares copyable text and explicitly says nothing was sent or stored.

Before public launch, invite the gym's authorised staff account, assign its `gym` access, build/test the staff inbox, add bot/spam protection, publish an owner-approved privacy notice and retention policy, and verify the contact details and service information.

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


## Demo preview and staff inbox

See [STAFF-ACCESS-AND-DEMO.md](./STAFF-ACCESS-AND-DEMO.md) for the sample-data notice, staff sign-in setup, owner assignment SQL and remaining production prerequisites. The public-facing preview is deliberately marked DEMO PREVIEW ONLY. Do not remove that banner or use its sample business data until the owner approves the replacement information.
