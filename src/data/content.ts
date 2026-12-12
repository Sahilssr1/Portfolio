/**
 * Central, typed content for the portfolio — edit this file to update the site.
 *
 * Every fact here is taken from Sahil's résumé, his public GitHub repositories,
 * or the live product pages they link to (checked December 2026). Nothing is
 * invented: no clients, metrics or achievements that aren't verifiable.
 * Anything in the 2027 chapter is a plan or work in progress and is labelled so.
 *
 * Imagery is generative (src/lib/art.ts): no product screenshots are used.
 */


export const siteConfig = {
  name: "Sahil Kumar",
  title: "Sahil Kumar — Full Stack Developer & Software Engineer",
  description:
    "Sahil Kumar is a full stack developer and software engineer in Patna, India, building web and mobile apps, backend systems and AI-powered products — from Atheleos and a production HR system on Google Play to an open-source AI voice platform.",
  url: "https://sahilssr-portfolio.vercel.app",
  email: "Sahilsinghrajput394@gmail.com",
  github: "https://github.com/Sahilssr1",
  githubUsername: "Sahilssr1",
  linkedin: "https://www.linkedin.com/in/sahil-kumar-82a785312",
  resumePath: "/Sahil_Kumar_Resume.pdf",
  location: "Patna, India",
  timeZone: "Asia/Kolkata",
  /** Flip to false to hide every availability badge. */
  showAvailability: true,
  availabilityLabel: "Available for software engineering roles",
  availabilityShort: "Available for work",
};

export const hero = {
  firstName: "Sahil",
  lastName: "Kumar",
  roles: ["Full Stack Developer", "Software Engineer"],
  statement: "I build digital products, scalable systems and experiences that make ideas real.",
  /** Small print beside the name. */
  since: "Aug 2024",
  /** Short lines cycled (scrambled) in the hero's "now" ticker. All true today. */
  now: [
    "Full Stack Developer at Sanjivani Media & Technology",
    "Building Atheleos — live at atheleos.in",
    "Shipping an open-source AI voice platform",
    "MCA at Lovely Professional University",
  ],
};

export const about = {
  label: "The person behind the code",
  intro:
    "I'm Sahil, a full stack developer in Patna, India. I build web applications, mobile apps, backend systems and AI-powered products — and I like owning the whole path, from the database schema and the API to the screen in someone's hand.",
  body: [
    "My professional journey started in August 2024 as a web development intern at Sanjivani Media & Technology, working with C#, ASP.NET and MySQL. In March 2025 I moved into a full-time full stack role, building production software that staff use every day.",
    "Alongside work I build complete products of my own: a sports social platform with a Flutter app and an admin console, and a real-time AI voice agent that runs entirely on open-source models.",
  ],
  details: [
    { label: "Based in", value: "Patna, India" },
    { label: "Currently", value: "Full Stack Developer, Sanjivani Media & Technology" },
    { label: "Studying", value: "MCA, Lovely Professional University (2025–2027)" },
    { label: "Exploring", value: "RAG knowledge bases & real-time voice agents" },
    { label: "Works across", value: "Web · Mobile · Backend · AI" },
    { label: "Open to", value: "Software engineering roles — India & remote" },
  ],
};

/* ------------------------------------------------------------------ */
/* Journey                                                             */
/* ------------------------------------------------------------------ */

export interface JourneyYear {
  year: string;
  chapter: string;
  title: string;
  summary: string;
  points: string[];
  tags: string[];
  /** The generative piece that stands for that year (src/lib/art.ts). */
  art: number;
}

export const journey: JourneyYear[] = [
  {
    year: "2024",
    chapter: "Chapter I",
    title: "The beginning",
    summary: "The first production codebase — learning how real software is built, shipped and supported.",
    points: [
      "Started my professional development journey in August 2024.",
      "Web Development Intern at Sanjivani Media & Technology, Patna.",
      "Started working with C#, ASP.NET and MySQL on backend features and database operations.",
      "Built responsive pages with HTML, CSS, JavaScript and Bootstrap alongside senior developers.",
    ],
    tags: ["C#", "ASP.NET", "MySQL", "Bootstrap"],
    art: 9,
  },
  {
    year: "2025",
    chapter: "Chapter II",
    title: "Growing as an engineer",
    summary: "From intern to full-time developer, and from features to whole products.",
    points: [
      "Moved into a full-time Full Stack Developer role in March 2025.",
      "Kept building production applications — authentication, attendance and employee workflows, REST APIs.",
      "Completed my B.Sc. in Information Technology at Patliputra University.",
      "Started building independent software projects outside work.",
    ],
    tags: ["Full-time", "REST APIs", "B.Sc. IT", "Side projects"],
    art: 2,
  },
  {
    year: "2026",
    chapter: "Chapter III",
    title: "Building real products",
    summary: "Products with real users: published, live, open source.",
    points: [
      "Production HR management system on Google Play — 10K+ downloads, with its web portal at sanjivanipay.com.",
      "Atheleos, a sports social platform: website live at atheleos.in, Flutter app in testing, full admin console.",
      "An open-source, fully self-hosted AI voice calling platform (English & Hindi).",
      "Bihar Healthcare Conclave 2026 website — live with registration and an admin dashboard.",
      "Pursuing an MCA at Lovely Professional University.",
    ],
    tags: ["Google Play", "Flutter", "FastAPI", "Next.js", "MCA"],
    art: 1,
  },
];

export type PlanStatus = "In progress" | "Exploring" | "Planned" | "Goal" | "Expected 2027";

export const nextChapter = {
  year: "2027",
  title: "The next chapter",
  lead: "Where I'm headed. These are plans and work in progress — not finished work.",
  disclaimer: "Everything in this chapter is a plan, an experiment or a goal. Nothing here is presented as completed.",
  items: [
    { title: "Building scalable AI-powered products", status: "In progress" as PlanStatus, note: "Taking the voice platform's ideas further." },
    { title: "Advanced AI/ML and RAG systems", status: "Exploring" as PlanStatus, note: "Retrieval, evaluation, local models." },
    { title: "Better system architecture", status: "Goal" as PlanStatus, note: "Designing for scale, failure and change." },
    { title: "New web and mobile products", status: "Planned" as PlanStatus, note: "Ideas waiting for their first commit." },
    { title: "A stronger full-stack & product engineer", status: "Goal" as PlanStatus, note: "Owning problems, not just tickets." },
    { title: "Completing the MCA at LPU", status: "Expected 2027" as PlanStatus, note: "Lovely Professional University, 2025–2027." },
    { title: "New technologies and opportunities", status: "Exploring" as PlanStatus, note: "Open to roles and collaborations." },
  ],
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type ProjectLinkKind = "live" | "repo" | "store";

export interface Project {
  id: string;
  index: string;
  name: string;
  /** Title in the work index, where names are set very large. */
  short: string;
  tagline: string;
  year: string;
  role: string;
  status: string;
  statusTone: "live" | "open" | "paused";
  description: string;
  highlight?: { value: number; prefix?: string; suffix?: string; label: string };
  features: string[];
  technologies: string[];
  links: { label: string; href: string; kind: ProjectLinkKind }[];
  note?: string;
}

export const projects: Project[] = [
  {
    id: "atheleos",
    short: "Atheleos",
    index: "01",
    name: "Atheleos",
    tagline: "Sports social platform",
    year: "2026",
    role: "Full-stack development — web, mobile and admin",
    status: "Website live · App in testing",
    statusTone: "live",
    description:
      "A complete sports social platform for athletes, coaches, scouts and brands. The website is live at atheleos.in, the Flutter mobile app is in testing, and a React + TypeScript admin console runs moderation and operations.",
    highlight: { value: 80, prefix: "~", label: "admin API endpoints across 18 sections" },
    features: [
      "Athlete profiles, posts and short-form video clips, 24-hour stories, real-time chat and events.",
      "Flutter app on Firebase Auth and Firestore, Cloud Functions (Node.js), Cloudflare R2 media and FCM push.",
      "Admin console with ~80 API endpoints across 18 sections — moderation, reports and appeals, verification queue.",
      "Role-based access, audit logs, analytics and an Express API that is the only path to Firestore.",
      "Staff accounts with bcrypt hashes, optional TOTP MFA and login lockout.",
      "Honest data states: unavailable metrics are shown as unavailable, never as fake zeros.",
    ],
    technologies: ["Flutter", "Dart", "React", "TypeScript", "Next.js", "Express", "Firebase", "Firestore", "Cloud Functions", "Cloudflare R2", "FCM"],
    links: [
      { label: "Visit atheleos.in", href: "https://atheleos.in", kind: "live" },
      { label: "App source", href: "https://github.com/Sahilssr1/Atheleos_App", kind: "repo" },
      { label: "Admin source", href: "https://github.com/Sahilssr1/Atheleos_Admin", kind: "repo" },
      { label: "Web source", href: "https://github.com/Sahilssr1/Atheleos_Web", kind: "repo" },
    ],
  },
  {
    id: "hrms",
    short: "HR System",
    index: "02",
    name: "HR Management System",
    tagline: "Production HR platform — Android app & web portal",
    year: "2024–2026",
    role: "Full-stack development at Sanjivani Media & Technology",
    status: "Published on Google Play",
    statusTone: "live",
    description:
      "A production HR system used by Sanjivani staff every day — geo-fenced attendance, leave and late management and attendance-driven payroll, on an Android app published on Google Play and a web portal for HR.",
    highlight: { value: 10, suffix: "K+", label: "downloads on Google Play" },
    features: [
      "Geo-fenced attendance with device-based authentication, reducing proxy attendance.",
      "Time In / Time Out and Break In / Out tracking with automated time calculation.",
      "Leave requests and late-arrival management linked to attendance data.",
      "Payroll driven by attendance, leave and late records; attendance, leave and payroll reports.",
      "Web portal for HR: employee directory and office mapping, salary import and payslips.",
      "Admin panel with authentication and authorization controls.",
    ],
    technologies: ["C#", "ASP.NET", "MySQL", "REST APIs", "Bootstrap 5", "JavaScript", "Android"],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.sanjivani.SanjivaniGroup", kind: "store" },
      { label: "Web portal", href: "https://sanjivanipay.com/", kind: "live" },
    ],
  },
  {
    id: "ai-voice",
    short: "AI Voice",
    index: "03",
    name: "AI Voice Calling Platform",
    tagline: "Open-source, real-time AI voice agent",
    year: "2026",
    role: "Solo build — backend, realtime pipeline and dashboard",
    status: "Open source",
    statusTone: "open",
    description:
      "Talk to an AI agent from the browser: microphone in, spoken answer out. Voice activity detection, speech-to-text, an LLM and text-to-speech — every model open-source and running locally. No paid AI APIs. English, Hindi and Hinglish.",
    highlight: { value: 23, label: "automated pytest tests" },
    features: [
      "Realtime pipeline: VAD → faster-whisper STT → Ollama (Qwen 2.5) → Piper TTS, all self-hosted.",
      "WebSocket call protocol with barge-in, so callers can interrupt naturally.",
      "Async FastAPI backend with JWT auth and per-agent tool calling.",
      "RAG knowledge base over uploaded documents; conversation memory.",
      "Call transcripts and latency stored in PostgreSQL; React dashboard for agents and calls.",
      "Docker Compose deployment (Postgres, Redis, Ollama, backend, frontend).",
    ],
    technologies: ["Python", "FastAPI", "WebSockets", "React", "PostgreSQL", "Redis", "Docker", "Ollama", "faster-whisper", "Piper"],
    links: [{ label: "Source on GitHub", href: "https://github.com/Sahilssr1/New_Voice_model", kind: "repo" }],
  },
  {
    id: "bhc",
    short: "Health Conclave",
    index: "04",
    name: "Bihar Healthcare Conclave 2026",
    tagline: "Event website, free registration & admin",
    year: "2026",
    role: "Full-stack development and deployment",
    status: "Live · Event postponed",
    statusTone: "paused",
    description:
      "The website for a healthcare conclave in Patna: programme, partners and free registration, backed by a protected admin dashboard. Built with Next.js, TypeScript, PostgreSQL and Prisma, and deployed with Docker on a VPS alongside existing services.",
    features: [
      "Free registration with server-side validation, honeypot, database-backed rate limits and unique references.",
      "Protected admin dashboard: search, filters, statistics, daily trends, attendance marking and CSV export.",
      "Hashed opaque sessions with 8-hour expiry, HttpOnly cookies, exact-origin checks and security headers.",
      "Email outbox with retries and claim locking; optional Google Sheets mirror for organisers.",
      "Independent Docker Compose deployment with its own PostgreSQL 16 database, behind the shared proxy.",
    ],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Docker", "Nginx", "Nodemailer"],
    links: [
      { label: "Visit the site", href: "https://biharhealthcareconclave.com/", kind: "live" },
      { label: "Source on GitHub", href: "https://github.com/Sahilssr1/health-care", kind: "repo" },
    ],
    note: "The organisers have postponed the event: the live site shows their notice, with a revised date to be announced.",
  },
];

/** Other public projects from GitHub — shown as an index list. */
export interface MoreProject {
  id: string;
  name: string;
  short: string;
  description: string;
  stack: string[];
  year: string;
  href: string;
  live?: string;
  label?: string;
}

export const moreProjects: MoreProject[] = [
  {
    id: "insightboard",
    name: "InsightBoard",
    short: "InsightBoard",
    description:
      "Instagram Insights analytics for Professional accounts — official Meta OAuth only, encrypted tokens, and metrics the API doesn't provide shown as unavailable.",
    stack: ["FastAPI", "React", "TypeScript"],
    year: "2026",
    href: "https://github.com/Sahilssr1/insta_Insights",
    live: "https://insta-insights-lilac.vercel.app/",
  },
  {
    id: "lrms",
    name: "Land Revenue Management System",
    short: "Land Revenue",
    description:
      "An independent demo inspired by land-administration workflows: records, mutations, revenue, certificates and six roles. Not an official government system.",
    stack: ["React", "Express", "Prisma", "PostgreSQL"],
    year: "2026",
    href: "https://github.com/Sahilssr1/land_revnue",
    live: "https://lrms-psi.vercel.app/",
    label: "Demo",
  },
  {
    id: "snapcalora",
    name: "SnapCalora AI",
    short: "SnapCalora",
    description: "An offline-first mobile nutrition app: snap a meal, vision AI estimates it, with Open Food Facts lookups and Neon Postgres sync.",
    stack: ["React Native", "Expo", "TypeScript"],
    year: "2026",
    href: "https://github.com/Sahilssr1/ColoraSnapAi",
  },
  {
    id: "connectdesk",
    name: "ConnectDesk",
    short: "ConnectDesk",
    description: "A peer-to-peer remote desktop built from scratch: screen streaming, remote input, encrypted sessions and a TCP signalling server.",
    stack: ["C++17", "Qt 6", "MySQL"],
    year: "2026",
    href: "https://github.com/Sahilssr1/ConnectDesk",
  },
  {
    id: "codebuddy",
    name: "CodeBuddy",
    short: "CodeBuddy",
    description: "An animated VS Code companion that watches terminal commands and reacts to passing tests and real errors.",
    stack: ["TypeScript", "VS Code API"],
    year: "2026",
    href: "https://github.com/Sahilssr1/codebuddy_Extension",
    label: "In development",
  },
];

/* ------------------------------------------------------------------ */
/* How I work                                                          */
/* ------------------------------------------------------------------ */

export interface ProcessStep {
  title: string;
  body: string;
  /** Where the habit shows up in real work — every claim here is from the projects above. */
  proof: string;
  project: string;
}

export const process = {
  lead: "Five habits behind the projects above, each with the place it shows up in real, shipped work.",
  steps: [
    {
      title: "Start with the people",
      body: "Before any code: who uses it, where they are and what they do every day. The answer decides what the first screen has to get right.",
      proof: "Sanjivani staff mark attendance on their phones, so the HR app's attendance is geo-fenced and tied to the device, which reduces proxy attendance.",
      project: "HR app · Google Play",
    },
    {
      title: "Model the data first",
      body: "A clear schema and API keep the interface simple. Tables, roles and endpoints come before the screens that use them.",
      proof: "In the AI voice platform, every call's transcript and latency lands in PostgreSQL, and the React dashboard reads the same records back.",
      project: "AI voice platform",
    },
    {
      title: "Design every state",
      body: "Loading, empty, error and “not available” are screens too. Showing the truth, even when it's “we don't know”, is what makes a dashboard trustworthy.",
      proof: "The Atheleos admin shows metrics it can't measure as unavailable, never as a fake zero. InsightBoard does the same for metrics the API doesn't provide.",
      project: "Atheleos · InsightBoard",
    },
    {
      title: "Build security into the flow",
      body: "Validation, sessions and rate limits shape how a product feels: easy to use, hard to misuse.",
      proof: "Conclave registration validates on the server, with a honeypot and database-backed rate limits; admin sessions use hashed opaque tokens in HttpOnly cookies that expire after 8 hours.",
      project: "Bihar Healthcare Conclave",
    },
    {
      title: "Ship it, then keep it running",
      body: "Done means in people's hands: published, deployed, tested and looked after.",
      proof: "The HR app is published on Google Play, the conclave site runs in Docker on a VPS, and the voice platform has 23 automated tests.",
      project: "HR app · Conclave · AI voice",
    },
  ] satisfies ProcessStep[],
};

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export interface Skill {
  name: string;
  icon?: string;
  /** Names from `skillProjects` where this skill was used. */
  usedIn: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  blurb: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Interfaces that are fast, accessible and honest about their data.",
    skills: [
      { name: "React", icon: "/icons/react.svg", usedIn: ["Atheleos", "AI Voice", "InsightBoard", "LRMS"] },
      { name: "Next.js", icon: "/icons/nextjs.svg", usedIn: ["Atheleos", "Healthcare Conclave"] },
      { name: "TypeScript", icon: "/icons/typescript.svg", usedIn: ["Atheleos", "Healthcare Conclave", "InsightBoard", "LRMS"] },
      { name: "JavaScript", icon: "/icons/javascript.svg", usedIn: ["HRMS", "Atheleos"] },
      { name: "HTML", icon: "/icons/html5.svg", usedIn: ["HRMS"] },
      { name: "CSS", icon: "/icons/css3.svg", usedIn: ["HRMS", "Healthcare Conclave"] },
      { name: "Tailwind CSS", icon: "/icons/tailwind.svg", usedIn: ["Atheleos", "LRMS"] },
      { name: "Bootstrap 5", icon: "/icons/bootstrap.svg", usedIn: ["HRMS"] },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    blurb: "APIs, auth and business logic that hold up in production.",
    skills: [
      { name: "C#", icon: "/icons/csharp.svg", usedIn: ["HRMS"] },
      { name: "ASP.NET", icon: "/icons/dotnet.svg", usedIn: ["HRMS"] },
      { name: "Node.js", icon: "/icons/nodejs.svg", usedIn: ["Atheleos", "LRMS"] },
      { name: "Express", icon: "/icons/express.svg", usedIn: ["Atheleos", "LRMS"] },
      { name: "Python", icon: "/icons/python.svg", usedIn: ["AI Voice", "InsightBoard"] },
      { name: "FastAPI", icon: "/icons/fastapi.svg", usedIn: ["AI Voice", "InsightBoard"] },
      { name: "REST APIs", usedIn: ["HRMS", "Atheleos", "LRMS"] },
      { name: "WebSockets", usedIn: ["AI Voice"] },
    ],
  },
  {
    id: "mobile",
    title: "Mobile",
    blurb: "Apps people install and use every day.",
    skills: [
      { name: "Flutter", icon: "/icons/flutter.svg", usedIn: ["Atheleos"] },
      { name: "Dart", icon: "/icons/dart.svg", usedIn: ["Atheleos"] },
      { name: "Android", icon: "/icons/android.svg", usedIn: ["HRMS"] },
    ],
  },
  {
    id: "database",
    title: "Database",
    blurb: "Schemas, queries and the performance work behind them.",
    skills: [
      { name: "MySQL", icon: "/icons/mysql.svg", usedIn: ["HRMS"] },
      { name: "PostgreSQL", icon: "/icons/postgresql.svg", usedIn: ["AI Voice", "Healthcare Conclave", "LRMS"] },
      { name: "Firebase", icon: "/icons/firebase.svg", usedIn: ["Atheleos"] },
      { name: "Firestore", icon: "/icons/firebase.svg", usedIn: ["Atheleos"] },
      { name: "Redis", usedIn: ["AI Voice"] },
      { name: "Prisma", usedIn: ["Healthcare Conclave", "LRMS"] },
    ],
  },
  {
    id: "tools",
    title: "Tools",
    blurb: "How the work gets versioned, packaged and shipped.",
    skills: [
      { name: "Git", icon: "/icons/git.svg", usedIn: ["Atheleos", "HRMS", "AI Voice", "Healthcare Conclave"] },
      { name: "GitHub", icon: "/icons/github.svg", usedIn: ["Atheleos", "AI Voice", "Healthcare Conclave", "InsightBoard"] },
      { name: "Docker", icon: "/icons/docker.svg", usedIn: ["AI Voice", "Healthcare Conclave", "LRMS"] },
      { name: "Cloudflare", icon: "/icons/cloudflare.svg", usedIn: ["Atheleos"] },
      { name: "Visual Studio", icon: "/icons/visualstudio.svg", usedIn: ["HRMS"] },
      { name: "Ollama", usedIn: ["AI Voice"] },
    ],
  },
];

/** Projects named in `usedIn`, in the order the skills rail shows them. */
export const skillProjects = ["Atheleos", "HRMS", "AI Voice", "Healthcare Conclave", "InsightBoard", "LRMS"];

/* ------------------------------------------------------------------ */
/* Experience & education                                              */
/* ------------------------------------------------------------------ */

export interface ExperienceItem {
  role: string;
  period: string;
  current?: boolean;
  summary: string;
  points: string[];
  tech: string[];
}

export const experience = {
  company: "Sanjivani Media & Technology",
  location: "Patna, India",
  period: "Aug 2024 — Present",
  intro:
    "One company, a clear progression: from web development intern to full-time full stack developer, working on production software across frontend, backend and database.",
  roles: [
    {
      role: "Full Stack Developer",
      period: "Mar 2025 — Present",
      current: true,
      summary: "Design, develop and test production web applications.",
      points: [
        "Build backend business logic, database operations and REST API integrations with C#, ASP.NET and MySQL.",
        "Implemented authentication, authorization and employee/attendance workflows, including device-based authentication.",
        "Build responsive interfaces with HTML, CSS, JavaScript and Bootstrap, translating requirement discussions into features.",
        "Optimize SQL queries and application logic for performance and scalability.",
        "Debug production issues across frontend, backend and database; support testing, deployment and post-release fixes.",
      ],
      tech: ["C#", "ASP.NET", "MySQL", "REST APIs", "JavaScript", "Bootstrap"],
    },
    {
      role: "Web Development Intern",
      period: "Aug 2024 — Mar 2025",
      summary: "Contributed to production web applications from the start.",
      points: [
        "Worked with C#, ASP.NET and MySQL on backend features and database operations.",
        "Built responsive pages with HTML, CSS, JavaScript and Bootstrap alongside senior developers.",
        "Progressed to a full-time Full Stack Developer role in March 2025.",
      ],
      tech: ["C#", "ASP.NET", "MySQL", "HTML", "CSS"],
    },
  ] as ExperienceItem[],
  production: [
    { name: "HR app on Google Play", detail: "10K+ downloads", href: "https://play.google.com/store/apps/details?id=com.sanjivani.SanjivaniGroup" },
    { name: "HR & Payroll web portal", detail: "sanjivanipay.com", href: "https://sanjivanipay.com/" },
  ],
};

export interface EducationItem {
  degree: string;
  short: string;
  institution: string;
  period: string;
  status: "Pursuing" | "Completed";
}

export const education: EducationItem[] = [
  {
    degree: "Master of Computer Applications",
    short: "MCA",
    institution: "Lovely Professional University",
    period: "2025 — 2027",
    status: "Pursuing",
  },
  {
    degree: "Bachelor of Science — Information Technology",
    short: "B.Sc. IT",
    institution: "Patliputra University",
    period: "2022 — 2025",
    status: "Completed",
  },
];

/* ------------------------------------------------------------------ */
/* GitHub                                                              */
/* ------------------------------------------------------------------ */

/**
 * Public repositories featured in the open-source section. The GitHub API fills
 * in stars, forks, language and dates; private repositories are never shown.
 */
export const featuredRepos: { name: string; description: string }[] = [
  { name: "New_Voice_model", description: "Open-source AI voice calling platform — FastAPI, WebSockets, Ollama, faster-whisper, Piper." },
  { name: "Atheleos_Admin", description: "Admin & moderation console for Atheleos — React, Express, TypeScript, RBAC and audit logs." },
  { name: "Atheleos_App", description: "Flutter app for the Atheleos sports social platform — Firebase, Firestore, Cloudflare R2." },
  { name: "health-care", description: "Bihar Healthcare Conclave 2026 — Next.js, PostgreSQL, Prisma, registration & admin." },
  { name: "insta_Insights", description: "InsightBoard — Instagram Insights analytics with official Meta OAuth (FastAPI + React)." },
  { name: "land_revnue", description: "Land Revenue Management System demo — React, Express, Prisma, PostgreSQL." },
];

/* ------------------------------------------------------------------ */
/* Contact & navigation                                                */
/* ------------------------------------------------------------------ */

export const work = {
  label: "Now showing",
  title: "Four rooms, four products",
  lead: "Each product hangs here as a piece made for it in code: what it does, drawn rather than screenshotted. Walk the room, then open any piece for the full story.",
  indexLabel: "Every project",
  indexLead: "Products, demos and experiments from GitHub. Open any title for the details.",
};

export const contact = {
  headline: ["Have an idea?", "Let's make it real."],
  lead: "I'm open to software engineering roles and interesting projects. Email is the fastest way to reach me — I read everything myself and usually reply within a day.",
};

export const chapters = [
  { id: "work", label: "Work", number: "01" },
  { id: "about", label: "About", number: "02" },
  { id: "journey", label: "Journey", number: "03" },
  { id: "process", label: "How I work", number: "04" },
  { id: "expertise", label: "Expertise", number: "05" },
  { id: "experience", label: "Experience", number: "06" },
  { id: "open-source", label: "Open source", number: "07" },
  { id: "education", label: "Education", number: "08" },
  { id: "contact", label: "Contact", number: "09" },
];
