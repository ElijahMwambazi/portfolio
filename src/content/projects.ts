import type { Project } from "../types/project";
import dropDenLogo from "../assets/projects/drop-den-logo.png";
import lagRatLogo from "../assets/projects/lag-rat-logo.png";
import ntumbaLogo from "../assets/projects/ntumba/ntumba-logo.png";
import ntumbaGetPaidDesktop from "../assets/projects/ntumba/get-paid-desktop.png";
import ntumbaGetPaidMobile from "../assets/projects/ntumba/get-paid-mobile.png";
import ntumbaShareMobile from "../assets/projects/ntumba/share-mobile.png";
import ntumbaCheckoutMobile from "../assets/projects/ntumba/checkout-mobile.png";
import ntumbaActivityMobile from "../assets/projects/ntumba/activity-mobile.png";
import checkoutScoutLogo from "../assets/projects/checkout-scout-logo.svg";
import lyritLoomLogo from "../assets/projects/lyrit-loom/lyrit-loom-logo.png";

// * PROJECT FORMAT
// {
//   slug: "project-slug",
//   title: "Project Title",
//   summary: "One-line summary.",
//   description: "Longer project description.",
//   stack: ["React", "TypeScript"],
//   featured: true,
//   githubUrl: "https://github.com/...",
//   liveUrl: "https://...",
//   logo: someLogo,
//   status: "Beta", // Stable | Beta | In progress | Prototype
//   type: "Web app",
//   focus: "Tooling, education, visualization",
//   year: "2026",
//   overview: [
//     {
//       title: "What it is",
//       body: "Explain the project.",
//     },
//     {
//       title: "Current direction",
//       body: "Explain where it is going.",
//     },
//   ],
//   links: [
//     {
//       label: "Documentation",
//       href: "https://...",
//     },
//   ],
// }
//   release: { repo: "owner/name" }, // live downloads from GitHub Releases
//   features: [{ title: "...", body: "..." }],
//   screenshots: [{ src: img, alt: "...", caption: "...", portrait: true }],
//   install: [{ platform: "Linux", steps: ["..."], code: "..." }],
//   requirements: ["..."],
//   faq: [{ question: "...", answer: "..." }],
//   notice: "Honest caveat shown beside the download.",

export const projects: Project[] = [
  {
    slug: "drop-den",
    title: "Drop Den",
    summary: "Local-only file and message sharing for nearby devices.",
    description:
      "Drop Den moves files and short messages between devices on the same local network, without accounts, cloud uploads, or public sharing links.",
    stack: ["Rust", "React", "TypeScript", "Tauri", "SQLite"],
    featured: true,
    githubUrl: "https://github.com/ElijahMwambazi/drop-den",
    logo: dropDenLogo,
    status: "Beta",
    type: "Local file-sharing app",
    focus: "Local-first sharing, cross-device delivery, privacy",
    year: "2026",
    release: { repo: "ElijahMwambazi/drop-den" },
    notice:
      "Trusted home-network beta. Use it on private networks you control, and never expose it directly to the internet. The Windows installer is unsigned and may trigger SmartScreen.",
    features: [
      {
        title: "Share with everyone or one device",
        body: "Send several files at once to the whole network or a specific connected device.",
      },
      {
        title: "Preview before download",
        body: "Look at images, video, and audio in the browser, then download single files or a ZIP.",
      },
      {
        title: "Short messages",
        body: "Send quick text between connected devices alongside file transfers.",
      },
      {
        title: "Join by QR code",
        body: "Other devices connect through the host's displayed address or QR code and a six-digit join PIN.",
      },
      {
        title: "Transfers stay on the host",
        body: "Files expire after 24 hours by default (configurable from 1 hour to 30 days) and never touch a cloud service.",
      },
      {
        title: "Desktop, Android, and browser",
        body: "Run the host on Linux or Windows, share from the Android share sheet, or use any modern browser.",
      },
    ],
    install: [
      {
        platform: "Linux",
        summary: "RPM package for x86_64.",
        steps: [
          "Download the .rpm from the panel above.",
          "Install it with your package manager.",
          "Launch Drop Den and note the address or QR code it displays.",
        ],
        code: "sudo dnf install ./drop-den-*-linux-x86_64.rpm",
      },
      {
        platform: "Windows",
        summary: "Unsigned NSIS installer for x64.",
        steps: [
          "Download the setup .exe from the panel above.",
          "If SmartScreen warns about an unrecognised app, choose More info → Run anyway.",
          "Launch Drop Den and share the displayed address or QR code.",
        ],
      },
      {
        platform: "Android",
        summary: "Signed APK; also acts as a share-sheet target.",
        steps: [
          "Download the .apk on your phone.",
          "Allow installation from your browser or file manager when prompted.",
          "Open Drop Den and enter the host's address, or scan its QR code.",
        ],
      },
      {
        platform: "Verify",
        summary: "Check downloads against SHA256SUMS.txt before installing.",
        steps: [
          "Put the downloaded files and SHA256SUMS.txt in one folder.",
          "Run the check; every file should report OK.",
        ],
        code: "sha256sum --check SHA256SUMS.txt",
      },
    ],
    requirements: [
      "All devices on the same local network and able to reach the host",
      "A modern browser (Chrome or Firefox) for browser clients",
      "macOS: build from source for now",
    ],
    faq: [
      {
        question: "Does anything go through the cloud?",
        answer:
          "No. One computer hosts; other devices connect over your local network and files pass through that host only.",
      },
      {
        question: "Is it safe on public Wi-Fi?",
        answer:
          "No. It is built for trusted home, office, and event networks, not hostile or public ones.",
      },
      {
        question: "Is there a macOS build?",
        answer:
          "Not yet. Public macOS binaries are postponed; you can build from source from the repository.",
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "Drop Den is a local-only transfer hub for sharing files and short messages with nearby phones, tablets, and computers through a browser, desktop app, or Android app.",
      },
      {
        title: "How it works",
        body: "One host machine runs the backend, and participating devices connect over the same local network using its displayed address or QR code. Files and messages pass through the host rather than a cloud service.",
      },
      {
        title: "Current direction",
        body: "The first public beta ships Linux, Windows, and Android builds. macOS packaging and release signing are still in progress.",
      },
    ],
    links: [
      {
        label: "Technical overview",
        href: "https://github.com/ElijahMwambazi/drop-den/blob/main/docs/dropden.md",
      },
    ],
  },
  {
    slug: "lag-rat",
    title: "Lag Rat",
    summary:
      "Local network observability platform for home and local networks.",
    description:
      "Lag Rat is a local observability platform focused on visibility into connectivity, latency, DNS health, outages, alerts, and device activity through a local API and dashboard.",
    stack: ["Rust", "React", "TypeScript", "SQLite"],
    featured: true,
    githubUrl: "https://github.com/ElijahMwambazi/lag-rat",
    logo: lagRatLogo,
    status: "In progress",
    type: "Network observability",
    focus: "Observability, local tooling, network visibility",
    year: "2026",
    features: [
      {
        title: "Connectivity and DNS monitoring",
        body: "Tracks router reachability, internet connectivity, and DNS health continuously.",
      },
      {
        title: "Outages and alerts",
        body: "Outage tracking with an acknowledgeable alert lifecycle and a timeline of history.",
      },
      {
        title: "Device inventory",
        body: "See which devices are on the network, with history and per-device activity.",
      },
      {
        title: "Wi-Fi room sampling",
        body: "Room-based Wi-Fi sampling with summaries, alerts, and dashboard views.",
      },
      {
        title: "Traffic summaries",
        body: "Top talkers, recent samples, and detail drawers for traffic investigation.",
      },
      {
        title: "Guarded packet capture",
        body: "Queued, cancellable capture requests using allowlisted interfaces and safe generated filters.",
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "Lag Rat is a local-first observability tool for monitoring network conditions, outages, DNS health, latency, and device activity in a way that is practical and easy to reason about.",
      },
      {
        title: "Current direction",
        body: "The project is in a late MVP stage. Current focus is polishing capture output after real .pcap testing, improving dashboard cohesion, and keeping the collector/plugin boundary clean for future modules.",
      },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ElijahMwambazi/lag-rat",
      },
    ],
  },
  {
    slug: "ntumba",
    title: "Ntumba",
    summary:
      "Accountless Bitcoin and Kwacha payment requests for Zambian merchants.",
    description:
      "Ntumba lets merchants create one-time payment requests without registering, and lets payers open the link as anonymous guests, with direct settlement to Lightning wallets and mobile-money accounts.",
    stack: ["TypeScript", "React", "Fastify", "PostgreSQL", "PWA"],
    featured: true,
    githubUrl: "https://github.com/ElijahMwambazi/ntumba",
    logo: ntumbaLogo,
    status: "Prototype",
    type: "Payments PWA",
    focus: "Bitcoin and Lightning, mobile money, privacy",
    year: "2026",
    relatedNotes: ["bitcoin-mobile-money-bridge"],
    notice:
      "Development prototype. It uses deterministic fake Lightning and mobile-money adapters only: no real funds, live rates, or mainnet payments are supported, and it is not production-safe.",
    screenshots: [
      {
        src: ntumbaGetPaidDesktop,
        alt: "Ntumba Get paid screen on desktop",
        caption: "Creating a payment request",
      },
      {
        src: ntumbaGetPaidMobile,
        alt: "Ntumba Get paid screen on mobile",
        caption: "Get paid, on mobile",
        portrait: true,
      },
      {
        src: ntumbaShareMobile,
        alt: "Ntumba request sharing screen",
        caption: "Sharing a request by link or QR code",
        portrait: true,
      },
      {
        src: ntumbaCheckoutMobile,
        alt: "Ntumba guest checkout screen",
        caption: "Anonymous guest checkout",
        portrait: true,
      },
      {
        src: ntumbaActivityMobile,
        alt: "Ntumba activity screen",
        caption: "Activity history",
        portrait: true,
      },
    ],
    features: [
      {
        title: "No merchant account",
        body: "Merchants create one-time requests without registering; there are no balances or synced profiles.",
      },
      {
        title: "Anonymous guest checkout",
        body: "Payers open an opaque link and choose the available payment method themselves.",
      },
      {
        title: "Share by link or QR",
        body: "Copy the link, show a QR code, or use native Web Share from the installed PWA.",
      },
      {
        title: "Direct Lightning settlement",
        body: "The BTC to BTC rail pays a merchant-owned invoice directly and is non-custodial.",
      },
      {
        title: "Quotes you confirm",
        body: "Payer-created 60-second integer-only quotes with explicit confirmation and a single claim.",
      },
      {
        title: "Local-first data",
        body: "Preferences, requests, and receipts live in IndexedDB with a confirmed clear-data action.",
      },
    ],
    install: [
      {
        platform: "Run locally",
        summary: "Needs Node.js 24.18.0, Corepack with Yarn 4.17.1, and Docker Compose.",
        steps: [
          "Clone the repository and copy .env.example to .env.",
          "Start the database and run migrations.",
          "Start the dev servers, then open http://localhost:5173.",
        ],
        code: `corepack enable
cp .env.example .env
yarn install --immutable
docker compose up -d database
yarn db:migrate
yarn dev`,
      },
    ],
    faq: [
      {
        question: "Can I use it with real money?",
        answer:
          "No. The current build only uses fake Voltage/LND and Lipila adapters for development and testing.",
      },
      {
        question: "Is it custodial?",
        answer:
          "The BTC to BTC rail is non-custodial. The planned conversion rails would be custodial during settlement because the operator controls both liquidity legs.",
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "Ntumba is a merchant-first, accountless payment bridge: one-time requests, anonymous payers, and direct settlement with no merchant balances.",
      },
      {
        title: "Current direction",
        body: "The checkout envelope, quotes, one-time claim, accounting, and refund obligations are implemented against fake providers. Real provider integrations are the next major step.",
      },
    ],
    links: [
      {
        label: "Product docs",
        href: "https://github.com/ElijahMwambazi/ntumba/blob/main/docs/PRODUCT.md",
      },
    ],
  },
  {
    slug: "lyrit-loom",
    title: "Lyrit Loom",
    summary:
      "Kinetic lyric video studio that syncs word-level lyrics to audio.",
    description:
      "Lyrit Loom turns audio, a background image, and editable word timestamps into polished animated-typography lyric videos, built with Rust, React, Whisper, and FFmpeg.",
    stack: ["Rust", "React", "TypeScript", "PostgreSQL", "FFmpeg"],
    githubUrl: "https://github.com/ElijahMwambazi/lyrit-loom",
    logo: lyritLoomLogo,
    status: "In progress",
    type: "Video studio",
    focus: "Media pipelines, transcription, creative tooling",
    year: "2026",
    notice:
      "Early milestones only. Transcription uses a deterministic fake transcriber; Whisper inference, subtitle generation and video rendering are still to come. The source is publicly readable but proprietary: it is not open source and is not licensed for redistribution or reuse.",
    features: [
      {
        title: "Durable projects and media",
        body: "Audio and background images upload with visible progress, then are streamed, hashed, probed with ffprobe, and stored safely.",
      },
      {
        title: "Background job worker",
        body: "A separate Tokio worker claims PostgreSQL jobs with leases, heartbeats, and progress events.",
      },
      {
        title: "Model-free transcription path",
        body: "The worker normalises audio to 16 kHz mono WAV with FFmpeg, runs a versioned fake transcriber, and stores an immutable word-timed revision.",
      },
      {
        title: "Waveform timeline editor",
        body: "A synchronized waveform and transport, accessible word editing, ±50 ms timing nudges, draggable cue bounds, and split and merge.",
      },
      {
        title: "Safe saves",
        body: "Each save is a new immutable revision guarded by optimistic concurrency; a stale save keeps the working copy and offers a JSON export.",
      },
      {
        title: "Typed API contract",
        body: "An OpenAPI contract generates the frontend client types.",
      },
    ],
    install: [
      {
        platform: "Run with Docker",
        summary: "Requires Docker with the Compose plugin.",
        steps: [
          "Build and start everything.",
          "Open http://localhost:3000 and create a project.",
          "Drop in an audio file and a background image, choose Transcribe audio, then review and edit the timed words.",
        ],
        code: `docker compose up --build -d
make smoke   # optional readiness check
make down    # stop containers`,
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "A studio for building lyric videos where every word is timed and animated, so the visuals follow the song instead of fighting it.",
      },
      {
        title: "Current direction",
        body: "Milestones 0 to 2 are complete: projects, validated uploads, the durable job pipeline, and a model-free transcription and review path. The Milestone 3 timeline editor is in place. Next are a deterministic ASS subtitle compiler and an FFmpeg render pipeline; real Whisper inference has not been added yet.",
      },
    ],
    links: [
      {
        label: "Development guide",
        href: "https://github.com/ElijahMwambazi/lyrit-loom/blob/main/docs/DEVELOPMENT.md",
      },
    ],
  },
  {
    slug: "zm-terminal",
    title: "ZM Terminal",
    summary:
      "A Zambia-first market intelligence platform combining official financial data, historical analytics, commodity benchmarks and source-level data observability through FastAPI, PostgreSQL, React and OpenBB.",
    description:
      "ZM Terminal is a personal, locally run research terminal for Zambian markets. It ingests official sources such as the Bank of Zambia, the Energy Regulation Board and the Ministry of Agriculture with exact decimals, provenance and conflict detection, sets them beside global oil, copper and Bitcoin benchmarks, and serves everything through a FastAPI API and a keyboard-driven React terminal.",
    stack: ["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "OpenBB", "Docker"],
    githubUrl: "https://github.com/ElijahMwambazi/zm-terminal",
    status: "In progress",
    type: "Market data terminal",
    focus: "Zambian markets, data engineering, provenance and observability",
    year: "2026",
    relatedNotes: [
      "zambia-market-data-pipelines",
      "financial-data-observability",
      "testing-postgresql-migrations",
      "bank-of-zambia-fx-adapter",
    ],
    notice:
      "Personal, locally run project; not production-ready. Most datasets are filled by manual import jobs, and there is no scheduled ingestion, authentication or alerting. No dataset is cleared for public redistribution: Bitcoin, copper, commercial-bank FX, monthly-average and energy data are explicitly local/internal use while rights reviews are pending.",
    features: [
      {
        title: "Official Zambian sources",
        body: "Bank of Zambia USD/ZMW and commercial-bank rates, Treasury bill and bond auctions, ERB fuel prices and build-ups, ERB electricity generation, and Ministry of Agriculture maize and soya prices, each behind its own strict adapter.",
      },
      {
        title: "Historical analytics",
        body: "Stored USD/ZMW history and official monthly averages, fixed-income history, a derived sovereign auction-yield curve with published-tenor spreads, and descriptive Copper–Kwacha correlation and sensitivity.",
      },
      {
        title: "Global benchmarks in kwacha",
        body: "World Bank Brent/WTI and IMF copper monthly benchmarks and Bitstamp BTC/USD, with derived OIL ZM, COPPER ZM and an indicative BTC/ZMW that are labelled as derived, never as official prices.",
      },
      {
        title: "Exact values with provenance",
        body: "Prices stay Decimal and NUMERIC end to end, with source, source URL and observation time. Identical re-imports are no-ops; a conflicting value for the same observation is never overwritten.",
      },
      {
        title: "Source observability",
        body: "An append-only ledger records source checks, import attempts and terminal results for the copper, Bitcoin, oil and fuel importers. It is backend-only: no API or UI reads it yet, and the separate freshness contract is not yet connected to any dataset.",
      },
      {
        title: "Keyboard-driven terminal",
        body: "Commands such as FX USDZMW, CURVE ZM, FUEL PETROL, COPPER FX and POWER ZM open detail views with charts, provenance, and explicit empty, stale and error states.",
      },
    ],
    capabilities: [
      {
        title: "Frontend-integrated (API and terminal UI)",
        note: "Implemented and shown in the terminal. Several are local/internal use only (next group).",
        items: [
          "BoZ USD/ZMW: live quote, stored history and official monthly averages",
          "BoZ commercial-bank USD/ZMW rates (BANK FX)",
          "Treasury bills and government bonds, with stored history and charts",
          "Derived sovereign auction-yield curve and four published-tenor spreads",
          "ERB fuel prices, history and pump/wholesale build-ups",
          "ERB annual electricity generation by station (POWER ZM)",
          "Ministry of Agriculture maize and soya national averages",
          "World Bank Brent/WTI and the derived OIL ZM",
          "IMF copper, the derived COPPER ZM and the Copper–Kwacha views",
          "Bitstamp BTC/USD and the indicative derived BTC/ZMW",
        ],
      },
      {
        title: "Local/internal use only",
        note: "Implemented, but rights are under review. Not for public display or redistribution.",
        items: [
          "Bitstamp BTC/USD and derived BTC/ZMW",
          "IMF copper, COPPER ZM and the Copper–Kwacha analytics",
          "BoZ commercial-bank rates and official monthly averages",
          "ERB electricity generation data",
        ],
      },
      {
        title: "Backend foundations, no API or UI yet",
        items: [
          "Freshness contract: a pure evaluator, not connected to any dataset; the existing per-dataset staleness flags remain authoritative",
          "Observability ledger: evidence recorded by four importers (copper, Bitcoin, oil, fuel); no API or UI reads it",
          "Zambia CPI source foundation: manifest and parsers only; ten source conflicts unresolved and nothing imported",
        ],
      },
      {
        title: "Implemented, not yet imported",
        note: "The code is complete; filling the normal database is a pending manual step.",
        items: [
          "BoZ monthly USD/ZMW averages for 2010–2013: the importer, the monthly API and the terminal view support them, but migration 013 and the 48 historical months have not been applied to the normal database (local/internal use)",
        ],
      },
      {
        title: "Planned or blocked",
        note: "Not implemented.",
        items: [
          "LuSE equities and LASI, blocked pending suitable data access",
          "Gold (source research done, licence unconfirmed) and broader macro indicators",
          "Observability for the remaining importers, and a dataset-health API and UI",
          "Scheduled ingestion, alerts, watchlist persistence and authentication",
        ],
      },
    ],
    install: [
      {
        platform: "Run with Docker",
        summary: "Requires Docker Engine or Desktop, Compose v2, and Git.",
        steps: [
          "Clone the repository and copy .env.example to .env.",
          "Build and start the stack.",
          "Open the web app on :5173 and the API docs on :8000/docs.",
          "Historical datasets start empty. Fill them with the manual import jobs described in the README.",
        ],
        code: `git clone https://github.com/ElijahMwambazi/zm-terminal.git
cd zm-terminal
cp .env.example .env
docker compose up --build`,
      },
    ],
    faq: [
      {
        question: "Is this production software?",
        answer:
          "No. It is a personal terminal that runs locally. Imports are run by hand, migrations are applied manually to existing databases, and there is no authentication, scheduling or alerting.",
      },
      {
        question: "Can the data be redistributed?",
        answer:
          "No. Redistribution and commercial-use terms for the Bank of Zambia data have not been reviewed. Bitcoin, copper, commercial-bank FX, monthly-average and energy data are marked local/internal only until the providers' written clarifications arrive.",
      },
      {
        question: "What does DERIVED mean in the terminal?",
        answer:
          "OIL ZM and COPPER ZM are computed on request from stored data only: a World Bank or IMF monthly average multiplied by the mean of stored daily BoZ USD/ZMW mid averages over the days observed in that month. Live BTC/ZMW multiplies the current Bitstamp ticker by the latest stored BoZ mid, so it needs Bitstamp to be reachable; historical BTC/ZMW multiplies stored daily Bitstamp closes by that day's stored BoZ mids. None of them is an official series, a pump price or an executable quote, and nothing derived is stored.",
      },
      {
        question: "What happens when a source changes or fails?",
        answer:
          "Adapters fail closed. Malformed, conflicting or unexpected data returns a safe error instead of an older or guessed value. For the four importers that write to the observability ledger, the failure is also recorded internally as a source check or import result with a bounded error code; there is no API or UI for that evidence yet.",
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "A Zambia-first research terminal: kwacha exchange rates, government securities, fuel, agriculture, energy, and global oil, copper and Bitcoin context in one keyboard-driven place. It deliberately never displays fabricated prices.",
      },
      {
        title: "Architecture",
        body: "A React and Vite terminal talks only to a FastAPI application API, backed by PostgreSQL, with OpenBB behind the API for global data. Zambian sources are first-class adapters rather than OpenBB plugins. Live endpoints make one upstream request per user action, with no polling; history comes from manual, idempotent import jobs and is served from PostgreSQL only.",
      },
      {
        title: "Data discipline",
        body: "Each adapter validates the whole payload before selecting anything, rejects malformed or conflicting rows, and stores exact values with source and observation time. Raw payloads are not stored. The API connects as a least-privilege application role, and the observability tables are insert-only.",
      },
      {
        title: "Testing",
        body: "Offline tests use sanitised fixtures and mocked HTTP. PostgreSQL integration tests run only against a guarded disposable database, and migration security is tested with a real login as the application role. CI runs the API suite against PostgreSQL, and the web build and tests, on every pull request.",
      },
      {
        title: "Current direction",
        body: "Extend observability to the remaining importers, map the existing staleness flags onto the shared freshness contract, and expose dataset health separately from the system health check. Public use waits on written rights clarifications, and LuSE remains blocked pending suitable access.",
      },
    ],
    links: [
      {
        label: "Current state",
        href: "https://github.com/ElijahMwambazi/zm-terminal/blob/main/docs/CURRENT_STATE.md",
      },
      {
        label: "Observability design",
        href: "https://github.com/ElijahMwambazi/zm-terminal/blob/main/docs/design/market-data-observability.md",
      },
    ],
  },
  {
    slug: "checkout-scout",
    title: "Checkout Scout",
    summary: "Community-updated price discovery for nearby stores.",
    description:
      "Checkout Scout helps people check product prices across nearby stores before buying. It is not a marketplace: no carts, orders, payments, or delivery.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL"],
    githubUrl: "https://github.com/ElijahMwambazi/checkout-scout",
    logo: checkoutScoutLogo,
    status: "Prototype",
    type: "Community web app",
    focus: "Local price transparency, community data",
    year: "2026",
    notice:
      "Early scaffold: the database schema, typed data layer, and UI components are in place. Several MVP features are still planned.",
    features: [
      {
        title: "Browse stores and products",
        body: "Store and product lists with search, built as reusable components.",
      },
      {
        title: "Compare prices",
        body: "A price comparison table that lines up the same product across nearby stores.",
      },
      {
        title: "Community price reports",
        body: "Users submit prices and confirm or flag existing ones with vote buttons.",
      },
      {
        title: "Confidence scoring",
        body: "Each price carries a confidence badge derived from community confirmations.",
      },
      {
        title: "Moderation",
        body: "Admin moderation rules and flows are designed to keep reports trustworthy.",
      },
      {
        title: "Validated data",
        body: "Zod schemas and a Supabase PostgreSQL schema with migrations and seed data.",
      },
    ],
    install: [
      {
        platform: "Run locally",
        summary: "Needs Node.js and a Supabase project.",
        steps: [
          "Clone the repository and install dependencies.",
          "Copy .env.example to .env.local and add your Supabase URL, anon key, and service role key.",
          "Start the dev server.",
        ],
        code: `npm install
npm run dev`,
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "A focused tool for one question: what does this cost nearby? Prices come from the community rather than a store feed.",
      },
      {
        title: "Current direction",
        body: "Finish the MVP loop of browsing, comparing, submitting, and confirming prices, then add admin moderation.",
      },
    ],
    links: [
      {
        label: "Project brief",
        href: "https://github.com/ElijahMwambazi/checkout-scout/blob/main/docs/project-brief.md",
      },
    ],
  },
  {
    slug: "ai-dev-stack",
    title: "AI Dev Stack",
    summary: "Documented, verified AI coding workstation setup on Fedora.",
    description:
      "A version-controlled source of truth for a staged Fedora AI development stack: configuration examples and environment templates, diagnostics, and dated validation evidence for working with Codex, Claude Code, Graphify, Headroom, and Git worktrees.",
    stack: ["Bash", "Python", "Fedora", "Git worktrees", "Markdown"],
    status: "Reference",
    type: "Documentation and tooling",
    focus: "AI-assisted development, security boundaries, verification",
    year: "2026",
    relatedNotes: ["fedora-ai-development-stack"],
    notice:
      "This is documentation, not an installable product. It records what was and was not verified on one machine, and historical acceptance is not a live availability guarantee.",
    features: [
      {
        title: "Verification matrix",
        body: "Every component is marked VERIFIED, CONFIGURED, or NOT EXERCISED, so it is clear what has actually been demonstrated.",
      },
      {
        title: "Security baseline",
        body: "Credentials, sessions, and indexes stay out of Git; code analysis runs local and code-only.",
      },
      {
        title: "Worktree workflow",
        body: "Scripts for isolated per-agent branches, with documented conventions for comparing agent output.",
      },
      {
        title: "Status and doctor checks",
        body: "Non-model health checks that report OK, WARN, NOT VERIFIED, or FAIL.",
      },
      {
        title: "Phase reports",
        body: "Sanitized, dated reports documenting each stage from audit to final state.",
      },
      {
        title: "Rollback and maintenance",
        body: "Update policy, regression gates, troubleshooting, and rollback procedures.",
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "An operating manual for running AI coding agents deliberately: direct logins, no hidden routing, no automatic agent launching, and reviewed integration into main.",
      },
      {
        title: "Why it exists",
        body: "To make a fast-moving tool stack reproducible and honest, with its limits written down next to its capabilities.",
      },
    ],
  },
  {
    slug: "agentic-dev-skills",
    title: "Agentic Dev Skills",
    summary:
      "A private pack of reusable Agent Skills for a human-supervised engineering workflow across Claude Code and Codex.",
    description:
      "Agentic Dev Skills packages repeatable engineering procedures as Agent Skills that Claude Code and Codex can load: planning before code, an independent review of the actual change, and explanations for the human reviewer. It is a private project, not publicly available or open source.",
    stack: ["Python", "Markdown", "Agent Skills", "Claude Code", "Codex", "GitHub Actions"],
    status: "In progress",
    type: "Developer tooling",
    focus: "AI-assisted development, independent review, human oversight",
    year: "2026",
    notice:
      "Private repository: not publicly available or open source, so there is no link or download. Pull requests #9 and #10 are open and are neither merged nor released. No evaluations of model behaviour have been recorded.",
    features: [
      {
        title: "Planning before code",
        body: "feature-planner produces a scoped plan with risks, acceptance criteria and tests before any change is made.",
      },
      {
        title: "Independent review",
        body: "independent-code-review is a read-only review of the actual change against its requirements, by a different agent from the one that wrote it.",
      },
      {
        title: "Code comprehension",
        body: "code-comprehension explains how a change actually behaves, so the human reviewer can judge it on evidence.",
      },
      {
        title: "Works in both tools",
        body: "An installer places the skills into Claude Code or Codex, for a single project or for all of a user's projects.",
      },
      {
        title: "Validated in CI",
        body: "Automated checks validate each skill's metadata and the installation targets on every push.",
      },
      {
        title: "The human decides",
        body: "Skills are instructions, not permissions: no merge, deployment or external change happens without explicit human approval.",
      },
    ],
    capabilities: [
      {
        title: "Released in v0.1.0",
        items: [
          "Three skills: feature-planner, independent-code-review and code-comprehension",
          "Installer for Claude Code and Codex",
          "Metadata validation and installer tests in CI",
        ],
      },
      {
        title: "Open pull requests",
        note: "Not merged and not released.",
        items: [
          "#9: additional review and quality skills",
          "#10: a skill for starting local development environments",
        ],
      },
      {
        title: "Not yet done",
        items: [
          "Evaluation of skill activation and behaviour",
          "Recorded end-to-end runs in Claude Code or Codex",
          "Packaging for easier distribution",
        ],
      },
    ],
    overview: [
      {
        title: "What it is",
        body: "A versioned home for repeatable engineering procedures, kept separate from project facts, which stay in each repository's own agent instructions.",
      },
      {
        title: "How the work is divided",
        body: "Claude Code implements. Codex independently reviews the change and its evidence. ChatGPT helps the human understand the implementation and weigh the findings. The human makes architecture, merge and release decisions.",
      },
      {
        title: "Architecture",
        body: "Each skill is a folder containing a SKILL.md file that follows the open Agent Skills specification. A small Python installer copies skills into each tool's skills directory, and GitHub Actions validates them.",
      },
      {
        title: "Relationship to AI Dev Stack",
        body: "AI Dev Stack documents one Fedora workstation and what was verified on it. Agentic Dev Skills is the portable procedure layer, meant to be installed into individual repositories.",
      },
      {
        title: "Current direction",
        body: "Merge the open pull requests only after independent review and observed manual runs, then add evaluations so skill activation is checked rather than assumed.",
      },
    ],
  },
];
