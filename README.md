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

## Enquiry endpoint

Copy \`.env.example\` to \`.env.local\` and set the HTTPS endpoint only after the gym owner approves the receiving system:

\`\`\`env
VITE_GYM_ENQUIRY_ENDPOINT=
\`\`\`

The endpoint should validate and rate-limit requests, prevent spam, and deliver them to an authorised gym mailbox. Never put private API credentials in the frontend.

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
