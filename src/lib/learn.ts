export type LearnStage = {
  id: string;
  weeks: string;
  title: string;
  goal: string;
  doThis: string[];
  practice: string[];
  proofOfSkill: string;
};

export const learningPath: LearnStage[] = [
  {
    id: "foundations",
    weeks: "Week 1–2",
    title: "Foundations: make the computer obey",
    goal: "Write, run and debug a program without copying it from anywhere.",
    doThis: [
      "Pick exactly one language and stay with it for 90 days (Python if unsure).",
      "Learn: variables, types, if/else, loops, functions, lists/arrays, strings, dictionaries/maps.",
      "Type every example by hand — never copy-paste while learning syntax.",
      "Learn to read an error message top-to-bottom before searching for it.",
    ],
    practice: ["10 tiny Easy problems", "Rewrite 3 of them from a blank file the next day"],
    proofOfSkill: "You can solve an Easy problem in under 20 minutes without help.",
  },
  {
    id: "problem-solving",
    weeks: "Week 3–6",
    title: "Problem solving: think before you type",
    goal: "Turn a word problem into an algorithm on paper, then into code.",
    doThis: [
      "Always write the brute force first, then ask 'what work am I repeating?'",
      "Learn Big-O well enough to reject a plan before coding it.",
      "Master the workhorse patterns: two pointers, sliding window, prefix sums, hashing, sorting + greedy, binary search on the answer.",
      "Use the Runtime Visualizer on every solution you barely understand.",
    ],
    practice: ["3 problems a day: 1 Easy warm-up, 2 Medium", "Redo any problem you failed after 3 days"],
    proofOfSkill: "You explain your approach out loud before writing a single line.",
  },
  {
    id: "data-structures",
    weeks: "Week 7–12",
    title: "Data structures & algorithms",
    goal: "Know which structure to reach for, and why.",
    doThis: [
      "Implement from scratch once: dynamic array, linked list, stack, queue, heap, hash map, trie, union-find.",
      "Trees and graphs: DFS, BFS, topological sort, shortest paths.",
      "Dynamic programming: start with 1-D, then grids, then knapsack, then intervals.",
      "Write every solution twice — once to make it work, once to make it clean.",
    ],
    practice: ["Topic-locked days: only graphs on Monday, only DP on Tuesday, etc."],
    proofOfSkill: "Given a new problem, you can name the right structure in 60 seconds.",
  },
  {
    id: "build",
    weeks: "Week 13–20",
    title: "Build real software",
    goal: "Prove you can ship, not just solve.",
    doThis: [
      "Ship 3 projects: a CLI tool, a full-stack app with auth and a database, and something that talks to a real API.",
      "Learn Git properly: branches, rebase, resolving conflicts, writing readable commits.",
      "Add tests, handle errors, and read someone else's codebase.",
      "Deploy it publicly — a project nobody can open does not count.",
    ],
    practice: ["Keep contributing: 1 small open-source pull request per month"],
    proofOfSkill: "A stranger can clone your repo and run it from the README alone.",
  },
  {
    id: "interview",
    weeks: "Week 21+",
    title: "Interview & career mode",
    goal: "Perform under a timer, with someone watching.",
    doThis: [
      "Timed sets: 2 problems in 70 minutes, no hints, no editor autocomplete.",
      "Practise talking while coding — silence loses interviews that code would have won.",
      "Prepare 6 stories from your projects using situation → action → measurable result.",
      "Do mock interviews with AI Interview Mode, then with real humans in the community groups.",
    ],
    practice: ["1 mock interview a week", "Write an experience blog after every real interview"],
    proofOfSkill: "You finish a Medium in 25 minutes while explaining every decision.",
  },
];

export type StudyRule = { title: string; body: string };

export const studyRules: StudyRule[] = [
  {
    title: "The 25-minute rule",
    body: "Stuck for 25 minutes? Read one hint — not the solution. Stuck for 45? Read the solution, close it, and re-implement from memory the same day.",
  },
  {
    title: "Spaced repetition beats volume",
    body: "Revisit a solved problem after 1 day, 7 days and 30 days. Fifty problems reviewed properly beat five hundred solved once.",
  },
  {
    title: "Learn in public",
    body: "Explain each pattern in your own words in AI Notes or an experience blog. If you cannot explain it simply, you have not learned it.",
  },
  {
    title: "Consistency over intensity",
    body: "90 focused minutes daily beats a 10-hour Sunday. Skipping two days in a row is the habit killer — never miss twice.",
  },
  {
    title: "Debug like an engineer",
    body: "Reproduce, isolate, form one hypothesis, test it. Print statements and the Runtime Visualizer beat staring at the screen.",
  },
  {
    title: "Read more code than you write",
    body: "Every week, read one well-written open-source file end to end. Style is absorbed, not taught.",
  },
];

export type LanguagePick = { label: string; when: string };

export const languagePicker: LanguagePick[] = [
  { label: "Python", when: "Beginners, interviews, data & AI. Shortest path from idea to working code." },
  { label: "C++", when: "Competitive programming and anything where microseconds matter." },
  { label: "Java / Kotlin", when: "Large enterprise backends and Android." },
  { label: "JavaScript / TypeScript", when: "Anything in a browser, plus Node backends." },
  { label: "Go / Rust", when: "Cloud infrastructure, systems and high-throughput services." },
  { label: "SQL", when: "Not optional. Every backend role assumes you can query a database." },
];
