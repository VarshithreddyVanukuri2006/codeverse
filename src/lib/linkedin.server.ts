import { z } from "zod";
import { callAI } from "./ai.server";

const APIFY = "https://connector-gateway.lovable.dev/apify";
const ACTOR = "apimaestro~linkedin-profile-detail";

export const linkedinInput = z.object({
  url: z.string().trim().min(3).max(300),
});

export type LinkedInProfile = {
  fullName: string;
  headline: string;
  location: string;
  currentCompany: string;
  avatarUrl: string;
  about: string;
  skills: string[];
  experienceLevel: string;
  targetCompanies: string;
  experience: { title: string; company: string; duration: string }[];
  education: { school: string; degree: string }[];
};

function toUsername(raw: string): string {
  const cleaned = raw.trim().replace(/\?.*$/, "").replace(/\/+$/, "");
  const match = cleaned.match(/linkedin\.com\/in\/([^/?#]+)/i);
  const handle = match ? match[1] : /^[\w\-À-ÿ%.]+$/.test(cleaned) ? cleaned : "";
  if (!handle) {
    throw new Error("Enter your public LinkedIn profile URL, e.g. linkedin.com/in/your-handle");
  }
  return decodeURIComponent(handle);
}

type ApifyProfile = {
  basic_info?: {
    fullname?: string;
    headline?: string;
    about?: string;
    current_company?: string;
    profile_picture_url?: string;
    location?: { full?: string };
    top_skills?: string[];
  };
  experience?: { title?: string; company?: string; duration?: string; is_current?: boolean }[];
  education?: { school?: string; degree?: string; field_of_study?: string }[];
};

export async function scrapeLinkedIn(data: z.infer<typeof linkedinInput>): Promise<LinkedInProfile> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const apifyKey = process.env["APIFY_API_KEY"];
  if (!lovableKey || !apifyKey) throw new Error("LinkedIn import is not configured.");

  const username = toUsername(data.url);

  const res = await fetch(`${APIFY}/acts/${ACTOR}/run-sync-get-dataset-items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": apifyKey,
    },
    body: JSON.stringify({ username }),
  });

  const raw = await res.text();
  if (!res.ok) {
    console.error(`LinkedIn fetch failed [${res.status}]: ${raw.slice(0, 500)}`);
    throw new Error(
      res.status === 402
        ? "The LinkedIn import service is out of credits."
        : `Couldn't fetch that LinkedIn profile [${res.status}]. Make sure the profile is public.`,
    );
  }

  let items: ApifyProfile[] = [];
  try {
    items = JSON.parse(raw) as ApifyProfile[];
  } catch {
    throw new Error("LinkedIn returned an unreadable response. Try again.");
  }

  const p = items[0];
  const basic = p?.basic_info;
  if (!basic?.headline && !basic?.fullname) {
    throw new Error("No profile found at that URL — check the handle and that the profile is public.");
  }

  const experience = (p?.experience ?? []).slice(0, 8).map((e) => ({
    title: e.title ?? "",
    company: e.company ?? "",
    duration: e.duration ?? "",
  }));
  const education = (p?.education ?? []).slice(0, 4).map((e) => ({
    school: e.school ?? "",
    degree: [e.degree, e.field_of_study].filter(Boolean).join(", "),
  }));

  // Derive the coaching signals (skills, level, target companies) from the real LinkedIn data.
  const derived = await callAI(
    [
      {
        role: "system",
        content:
          'Extract coding-prep signals from a LinkedIn profile. Reply with JSON only: {"skills": string[], "experienceLevel": "Student"|"Fresher"|"0-2 years"|"2-5 years"|"5+ years", "targetCompanies": string}. skills = concrete technical skills, languages, frameworks and domains evidenced by the profile (max 15). experienceLevel from the work history dates. targetCompanies = comma separated companies from their history or clear aspirations, else "".',
      },
      {
        role: "user",
        content: JSON.stringify({
          headline: basic.headline ?? "",
          about: (basic.about ?? "").slice(0, 2000),
          topSkills: basic.top_skills ?? [],
          experience,
          education,
        }),
      },
    ],
    { json: true },
  );

  let signals: { skills?: string[]; experienceLevel?: string; targetCompanies?: string } = {};
  try {
    signals = JSON.parse(derived) as typeof signals;
  } catch {
    signals = {};
  }

  const levels = ["Student", "Fresher", "0-2 years", "2-5 years", "5+ years"];
  return {
    fullName: basic.fullname ?? "",
    headline: basic.headline ?? "",
    location: basic.location?.full ?? "",
    currentCompany: basic.current_company ?? education[0]?.school ?? "",
    avatarUrl: basic.profile_picture_url ?? "",
    about: basic.about ?? "",
    skills: (signals.skills ?? basic.top_skills ?? []).slice(0, 20),
    experienceLevel: levels.includes(signals.experienceLevel ?? "")
      ? signals.experienceLevel!
      : "Student",
    targetCompanies: signals.targetCompanies ?? "",
    experience,
    education,
  };
}
