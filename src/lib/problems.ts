export type Difficulty = "Easy" | "Medium" | "Hard";

export type TestCase = { input: string; output: string; hidden?: boolean };

export type Problem = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  acceptance: number;
  statement: string;
  constraints: string[];
  sampleInput: string;
  sampleOutput: string;
  tests: TestCase[];
  starter: Record<Language, string>;
};

export type Language =
  | "python"
  | "cpp"
  | "c"
  | "java"
  | "javascript"
  | "typescript"
  | "csharp"
  | "go"
  | "rust"
  | "kotlin"
  | "swift"
  | "ruby"
  | "php"
  | "scala"
  | "dart"
  | "r"
  | "perl"
  | "haskell"
  | "sql"
  | "bash";

export const LANGUAGES: { id: Language; label: string; group: string }[] = [
  { id: "python", label: "Python 3", group: "Popular" },
  { id: "cpp", label: "C++20", group: "Popular" },
  { id: "java", label: "Java 21", group: "Popular" },
  { id: "javascript", label: "JavaScript", group: "Popular" },
  { id: "typescript", label: "TypeScript", group: "Popular" },
  { id: "c", label: "C (GCC)", group: "Systems" },
  { id: "go", label: "Go", group: "Systems" },
  { id: "rust", label: "Rust", group: "Systems" },
  { id: "csharp", label: "C#", group: "Systems" },
  { id: "swift", label: "Swift", group: "Mobile & JVM" },
  { id: "kotlin", label: "Kotlin", group: "Mobile & JVM" },
  { id: "scala", label: "Scala", group: "Mobile & JVM" },
  { id: "dart", label: "Dart", group: "Mobile & JVM" },
  { id: "ruby", label: "Ruby", group: "Scripting" },
  { id: "php", label: "PHP", group: "Scripting" },
  { id: "perl", label: "Perl", group: "Scripting" },
  { id: "bash", label: "Bash", group: "Scripting" },
  { id: "r", label: "R", group: "Data & Functional" },
  { id: "haskell", label: "Haskell", group: "Data & Functional" },
  { id: "sql", label: "SQL", group: "Data & Functional" },
];

const starterFor = (fn: string): Record<Language, string> => ({
  python: `def ${fn}(data):\n    # write your solution here\n    pass\n`,
  cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // write your solution here\n    return 0;\n}\n`,
  c: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    /* write your solution here */\n    return 0;\n}\n`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // write your solution here\n    }\n}\n`,
  javascript: `function ${fn}(data) {\n  // write your solution here\n}\n`,
  typescript: `function ${fn}(data: string): string {\n  // write your solution here\n  return "";\n}\n`,
  csharp: `using System;\n\npublic class Solution {\n    public static void Main() {\n        // write your solution here\n    }\n}\n`,
  go: `package main\n\nimport "fmt"\n\nfunc main() {\n\t// write your solution here\n\t_ = fmt.Sprint\n}\n`,
  rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    // write your solution here\n}\n`,
  kotlin: `fun main() {\n    // write your solution here\n}\n`,
  swift: `import Foundation\n\n// write your solution here\n`,
  ruby: `def ${fn}(data)\n  # write your solution here\nend\n`,
  php: `<?php\nfunction ${fn}($data) {\n    // write your solution here\n}\n`,
  scala: `object Main extends App {\n  // write your solution here\n}\n`,
  dart: `void main() {\n  // write your solution here\n}\n`,
  r: `${fn} <- function(data) {\n  # write your solution here\n}\n`,
  perl: `use strict;\nuse warnings;\n\n# write your solution here\n`,
  haskell: `main :: IO ()\nmain = do\n  input <- getContents\n  -- write your solution here\n  return ()\n`,
  sql: `-- write your solution as a single SELECT statement\nSELECT 1;\n`,
  bash: `#!/usr/bin/env bash\n# write your solution here\n`,
});


export const problems: Problem[] = [
  {
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Map"],
    acceptance: 52,
    statement:
      "Given an array of integers and a target value, return the indices of the two numbers such that they add up to the target. Each input has exactly one solution and you may not use the same element twice.",
    constraints: ["2 <= n <= 10^5", "-10^9 <= a[i] <= 10^9", "Exactly one valid answer exists"],
    sampleInput: "4\n2 7 11 15\n9",
    sampleOutput: "0 1",
    tests: [
      { input: "4\n2 7 11 15\n9", output: "0 1" },
      { input: "3\n3 2 4\n6", output: "1 2", hidden: true },
    ],
    starter: starterFor("twoSum"),
  },
  {
    slug: "longest-substring",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    tags: ["String", "Sliding Window"],
    acceptance: 34,
    statement:
      "Given a string s, find the length of the longest substring that contains no repeating characters.",
    constraints: ["0 <= |s| <= 5 * 10^4", "s consists of English letters, digits and symbols"],
    sampleInput: "abcabcbb",
    sampleOutput: "3",
    tests: [
      { input: "abcabcbb", output: "3" },
      { input: "bbbbb", output: "1", hidden: true },
    ],
    starter: starterFor("lengthOfLongestSubstring"),
  },
  {
    slug: "course-schedule",
    title: "Course Schedule",
    difficulty: "Medium",
    tags: ["Graph", "Topological Sort", "BFS"],
    acceptance: 41,
    statement:
      "There are n courses labelled 0..n-1 with prerequisite pairs. Return 1 if you can finish all courses, otherwise 0.",
    constraints: ["1 <= n <= 2000", "0 <= edges <= 5000"],
    sampleInput: "2 1\n1 0",
    sampleOutput: "1",
    tests: [
      { input: "2 1\n1 0", output: "1" },
      { input: "2 2\n1 0\n0 1", output: "0", hidden: true },
    ],
    starter: starterFor("canFinish"),
  },
  {
    slug: "edit-distance",
    title: "Edit Distance",
    difficulty: "Hard",
    tags: ["Dynamic Programming", "String"],
    acceptance: 27,
    statement:
      "Given two strings word1 and word2, return the minimum number of insert, delete or replace operations required to convert word1 into word2.",
    constraints: ["0 <= |word1|, |word2| <= 500"],
    sampleInput: "horse\nros",
    sampleOutput: "3",
    tests: [
      { input: "horse\nros", output: "3" },
      { input: "intention\nexecution", output: "5", hidden: true },
    ],
    starter: starterFor("minDistance"),
  },
  {
    slug: "median-two-sorted",
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    tags: ["Binary Search", "Divide & Conquer"],
    acceptance: 19,
    statement:
      "Given two sorted arrays, return the median of the combined array in O(log(m+n)) time.",
    constraints: ["0 <= m, n <= 10^5", "1 <= m + n"],
    sampleInput: "2 1\n1 3\n2",
    sampleOutput: "2.0",
    tests: [{ input: "2 1\n1 3\n2", output: "2.0" }],
    starter: starterFor("findMedianSortedArrays"),
  },
  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    tags: ["Stack", "String"],
    acceptance: 61,
    statement:
      "Given a string containing only the characters ()[]{}, determine whether the brackets are correctly balanced. Print 1 for valid and 0 otherwise.",
    constraints: ["1 <= |s| <= 10^4"],
    sampleInput: "()[]{}",
    sampleOutput: "1",
    tests: [
      { input: "()[]{}", output: "1" },
      { input: "(]", output: "0", hidden: true },
    ],
    starter: starterFor("isValid"),
  },
];

export const getProblem = (slug: string) => problems.find((p) => p.slug === slug);
