import type { Metadata, Viewport } from "next";
import { Inter_Tight, Saira_Condensed } from "next/font/google";
import { education, experience, siteConfig } from "@/data/content";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Preloader from "@/components/layout/Preloader";
import Cursor from "@/components/ui/Cursor";
import { ResumeProvider } from "@/components/resume/Resume";
import "./globals.css";

/* Display: heavy condensed caps. Text: a tight neo-grotesk. Both OFL, self-hosted by next/font. */
const saira = Saira_Condensed({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-saira",
  display: "swap",
});

const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.title,
  description: siteConfig.description,
  applicationName: "Sahil Kumar — Portfolio",
  keywords: [
    "Sahil Kumar",
    "Full Stack Developer",
    "Software Engineer",
    "Patna",
    "React",
    "Next.js",
    "ASP.NET",
    "Flutter",
    "FastAPI",
    "Atheleos",
    "Portfolio",
  ],
  authors: [{ name: "Sahil Kumar", url: siteConfig.url }],
  creator: "Sahil Kumar",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: "Sahil Kumar — Portfolio",
    locale: "en_IN",
    firstName: "Sahil",
    lastName: "Kumar",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/** Runs before first paint: enables JS-only start states, skips the intro for returning visitors. */
const PRE_PAINT = `(function(){var d=document.documentElement;d.classList.add('js');try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('reduce-motion')}if(sessionStorage.getItem('sk-intro')==='1'){d.setAttribute('data-intro','seen')}}catch(e){}})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  url: siteConfig.url,
  jobTitle: "Full Stack Developer",
  description: siteConfig.description,
  email: `mailto:${siteConfig.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Patna", addressRegion: "Bihar", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: experience.company },
  alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
  sameAs: [siteConfig.github, siteConfig.linkedin],
  knowsAbout: ["React", "Next.js", "TypeScript", "C#", "ASP.NET", "Flutter", "FastAPI", "PostgreSQL", "MySQL", "Firebase"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${saira.variable} ${interTight.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body>
        <a href="#main" className="skip-link label">
          Skip to content
        </a>
        <SmoothScroll>
          <ResumeProvider>
            <Preloader />
            {children}
            <Cursor />
          </ResumeProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
