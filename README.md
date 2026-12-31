# rampal.dev — Freelance Tech Studio Website & Admin CMS

Official website and real-time admin panel for **rampal.dev**, an independent engineering studio specializing in Web Development, Mobile App Development, AI Agentic Workflows, Business Automation, and Custom Software Systems.

## Features

- **Editorial Marketing Website** — Responsive Next.js App Router experience with Space Grotesk, Plus Jakarta Sans, and JetBrains Mono typography.
- **Interactive AI Agentic Workflow Showcase** — Concrete multi-step pipeline viewer illustrating intake, grounding, execution, validation, and human handoff.
- **Filterable Portfolio & Case Studies** — Dedicated `/projects` archive and dynamic `/projects/[slug]` case study pages with challenge, solution, outcomes, metrics, and tech stack.
- **Protected Admin Panel (`/admin`)** — Google Sign-In powered CMS to customize company settings, hero copy, SEO metadata, services, projects, testimonials, FAQs, and manage client inquiries.
- **Technical SEO Ready** — Server-rendered pages, dynamic `generateMetadata()`, canonical URLs, Open Graph previews, JSON-LD structured data (`Organization` & `CreativeWork`), dynamic `sitemap.xml`, `robots.txt`, and proper HTTP 404 handling.
- **Validated Inquiry Capture** — Public `/contact` brief submission handled via `/api/inquiries` with server-side validation and honeypot spam protection.

## Tech Stack

- **Frontend / Server**: Next.js 14 (App Router, TypeScript), Vanilla CSS design system
- **Authentication**: Firebase Authentication (Google Sign-In)
- **Database**: Cloud Firestore Enterprise (`rampal-dev-db`)
- **Hosting**: Google Cloud Run (free Starter Tier compatible)

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Homepage
│   ├── projects/page.tsx         # Filterable portfolio archive
│   ├── projects/[slug]/page.tsx  # Dynamic case study page
│   ├── services/page.tsx         # Services & deliverables
│   ├── contact/page.tsx          # Inquiry form & FAQs
│   ├── admin/page.tsx            # Protected Admin CMS
│   ├── sitemap.ts                # Dynamic XML sitemap
│   ├── robots.ts                 # robots.txt rules
│   └── api/
│       ├── inquiries/route.ts    # Validated inquiry submission endpoint
│       └── admin/seed/route.ts   # Owner-verified seed endpoint
├── components/                   # Reusable UI & AdminConsole
├── lib/                          # Firebase client/admin SDKs & content loader
└── types/content.ts              # Shared TypeScript interfaces
```

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your Firebase project values:

```bash
cp .env.example .env.local
```

2. Copy `firestore.rules.example` to `firestore.rules` and replace `owner@example.com` with your verified Google admin email.

3. Install and run:

```bash
bun install        # or npm install
bun run dev        # runs on http://localhost:8080
```

## Production Build

```bash
bun run build
npm start          # runs server.js on $PORT (default 8080)
```

## License

MIT
