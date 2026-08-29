import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listProblems from "./tools/list-problems";
import getProblem from "./tools/get-problem";
import listInterviewQuestions from "./tools/list-interview-questions";
import getLeaderboard from "./tools/get-leaderboard";
import myProgress from "./tools/my-progress";
import listInterviewExperiences from "./tools/list-interview-experiences";
import postInterviewExperience from "./tools/post-interview-experience";
import listCommunityGroups from "./tools/list-community-groups";

const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "your-website-assistant",
  title: "Your Website Assistant",
  version: "0.1.0",
  instructions:
    "Tools for CodeVerse, an AI-powered online judge and interview-prep community. Browse coding problems and interview questions, read the leaderboard and community groups, check the signed-in member's own progress and submissions, and read or publish interview-experience write-ups.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listProblems,
    getProblem,
    listInterviewQuestions,
    getLeaderboard,
    myProgress,
    listInterviewExperiences,
    postInterviewExperience,
    listCommunityGroups,
  ] as unknown as Parameters<typeof defineMcp>[0]["tools"],
});
