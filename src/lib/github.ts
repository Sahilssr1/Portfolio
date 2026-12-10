import "server-only";
import { featuredRepos, siteConfig } from "@/data/content";

/**
 * GitHub data for the open-source section, fetched on the server only.
 *
 * - Results are cached and revalidated hourly (ISR), so visitors never hit the
 *   GitHub API directly and rate limits aren't a concern.
 * - GITHUB_TOKEN is optional and server-side only (never NEXT_PUBLIC_): it
 *   raises the rate limit and enables the GraphQL contribution calendar.
 *   Without it the public contributions page is used instead.
 * - Only public, non-fork repositories are ever returned. Private repositories
 *   are filtered out even if a token could see them.
 * - On any failure the section falls back to the curated list in content.ts,
 *   without numbers (nothing is made up).
 */

export interface RepoCard {
  name: string;
  description: string;
  url: string;
  language: string | null;
  stars: number | null;
  forks: number | null;
  updated: string | null;
}

export interface LanguageShare {
  name: string;
  repos: number;
}

export interface ContributionDay {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubData {
  live: boolean;
  profileUrl: string;
  publicRepos: number | null;
  followers: number | null;
  repos: RepoCard[];
  languages: LanguageShare[];
  contributions: { total: number; weeks: ContributionDay[][] } | null;
}

interface ApiRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  private: boolean;
  visibility?: string;
  archived: boolean;
}

const USER = siteConfig.githubUsername;
const REVALIDATE = 3600;

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-site",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function getJSON<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: headers(), next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const isPublic = (r: ApiRepo) => !r.private && (r.visibility ?? "public") === "public";

function groupWeeks(days: ContributionDay[]): ContributionDay[][] {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const weeks: ContributionDay[][] = [];
  for (const d of sorted) {
    const weekday = new Date(`${d.date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
    if (!weeks.length || weekday === 0) weeks.push([]);
    weeks[weeks.length - 1].push(d);
  }
  return weeks;
}

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function contributionsFromGraphQL(): Promise<GithubData["contributions"]> {
  if (!process.env.GITHUB_TOKEN) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionLevel } } } } } }`,
        variables: { login: USER },
      }),
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { user?: { contributionsCollection?: { contributionCalendar?: { totalContributions: number; weeks: { contributionDays: { date: string; contributionLevel: string }[] }[] } } } };
    };
    const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) return null;
    const days = cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, level: LEVELS[d.contributionLevel] ?? 0 })));
    return { total: cal.totalContributions, weeks: groupWeeks(days) };
  } catch {
    return null;
  }
}

/** Parses the public contributions page (the same calendar shown on the profile). */
async function contributionsFromProfile(): Promise<GithubData["contributions"]> {
  try {
    const res = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { "User-Agent": "portfolio-site", Accept: "text/html" },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const days: ContributionDay[] = [];
    for (const tag of html.match(/<td\b[^>]*data-date="[^"]+"[^>]*>/g) ?? []) {
      const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
      const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? "0");
      if (date) days.push({ date, level: Math.min(4, Math.max(0, level)) as ContributionDay["level"] });
    }
    if (days.length < 30) return null;
    const total = Number((/([\d,]+)\s+contributions?\s+in the last year/i.exec(html)?.[1] ?? "").replace(/,/g, ""));
    return { total: Number.isFinite(total) ? total : 0, weeks: groupWeeks(days) };
  } catch {
    return null;
  }
}

const fallback = (): GithubData => ({
  live: false,
  profileUrl: siteConfig.github,
  publicRepos: null,
  followers: null,
  repos: featuredRepos.map((r) => ({
    name: r.name,
    description: r.description,
    url: `${siteConfig.github}/${r.name}`,
    language: null,
    stars: null,
    forks: null,
    updated: null,
  })),
  languages: [],
  contributions: null,
});

export async function getGithubData(): Promise<GithubData> {
  const [profile, repos, contributions] = await Promise.all([
    getJSON<{ public_repos: number; followers: number; html_url: string }>(`https://api.github.com/users/${USER}`),
    getJSON<ApiRepo[]>(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&type=owner`),
    contributionsFromGraphQL().then((c) => c ?? contributionsFromProfile()),
  ]);

  if (!profile || !repos) {
    const base = fallback();
    return { ...base, contributions };
  }

  const own = repos.filter((r) => isPublic(r) && !r.fork);
  const byName = new Map(own.map((r) => [r.name.toLowerCase(), r]));

  const featured: RepoCard[] = featuredRepos.flatMap((f) => {
    const r = byName.get(f.name.toLowerCase());
    if (!r) return []; // renamed, removed or not public — never show it
    return [
      {
        name: r.name,
        description: f.description || r.description || "",
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        updated: r.pushed_at,
      },
    ];
  });

  const counts = new Map<string, number>();
  for (const r of own) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  const languages = [...counts.entries()]
    .map(([name, n]) => ({ name, repos: n }))
    .sort((a, b) => b.repos - a.repos)
    .slice(0, 6);

  return {
    live: true,
    profileUrl: profile.html_url || siteConfig.github,
    publicRepos: profile.public_repos,
    followers: profile.followers,
    // If none of the curated repositories is public any more, show the most recently pushed public ones.
    repos: featured.length
      ? featured
      : own.slice(0, 6).map((r) => ({
          name: r.name,
          description: r.description ?? "",
          url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          forks: r.forks_count,
          updated: r.pushed_at,
        })),
    languages,
    contributions,
  };
}
