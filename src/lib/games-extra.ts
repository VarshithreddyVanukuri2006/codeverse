export type ChoiceItem = { code: string; options: string[]; answer: number; why: string; lang?: string };

/** Regex Ranger — does the pattern match the string? */
export const regexItems: ChoiceItem[] = [
  {
    code: 'pattern: ^\\d{3}-\\d{4}$\nwhich string matches?',
    options: ["555-1234", "5555-123", "abc-1234", "555 1234"],
    answer: 0,
    why: "Exactly three digits, a hyphen, then exactly four digits, anchored at both ends.",
  },
  {
    code: 'pattern: colou?r\nwhich strings match?',
    options: ["only 'color'", "only 'colour'", "both 'color' and 'colour'", "neither"],
    answer: 2,
    why: "`u?` makes the u optional, so both spellings match.",
  },
  {
    code: 'pattern: [A-Za-z_]\\w*\nwhat does it describe?',
    options: ["A number", "An identifier", "An email", "A date"],
    answer: 1,
    why: "A letter or underscore followed by word characters — the classic identifier rule.",
  },
  {
    code: 'text: "aaa"\npattern: a+?\nhow much does it match first?',
    options: ["aaa", "aa", "a", "nothing"],
    answer: 2,
    why: "`+?` is lazy: it takes the smallest match that works — a single 'a'.",
  },
  {
    code: 'pattern: ^(?!admin).*$\nwhich string matches?',
    options: ["administrator", "admin", "adminx", "user"],
    answer: 3,
    why: "The negative lookahead rejects anything starting with 'admin'.",
  },
  {
    code: 'pattern: \\bcat\\b\ntext: "concatenate cat"\nhow many matches?',
    options: ["0", "1", "2", "3"],
    answer: 1,
    why: "Word boundaries stop it matching the 'cat' inside 'concatenate'.",
  },
];

/** Data Structure Duel — pick the right structure for the job. */
export const dsItems: ChoiceItem[] = [
  {
    code: "You must always pop the smallest pending task,\nand tasks arrive continuously.",
    options: ["Array + sort each time", "Min-heap", "Hash map", "Stack"],
    answer: 1,
    why: "A min-heap gives O(log n) insert and O(log n) extract-min without re-sorting.",
  },
  {
    code: "Return whether any two numbers in a stream\nhave been seen before, in O(1) average.",
    options: ["Hash set", "Linked list", "Queue", "Trie"],
    answer: 0,
    why: "Hash sets give O(1) average membership tests.",
  },
  {
    code: "Autocomplete: given a prefix, list every\nstored word starting with it.",
    options: ["Binary search tree", "Trie", "Heap", "Hash map"],
    answer: 1,
    why: "A trie walks the prefix once and enumerates the subtree below it.",
  },
  {
    code: "Undo history for an editor.",
    options: ["Queue", "Stack", "Deque of pairs", "Priority queue"],
    answer: 1,
    why: "Last action in, first action undone — a stack by definition.",
  },
  {
    code: "Maximum in every sliding window of size k,\nin O(n) total.",
    options: ["Monotonic deque", "Heap", "Segment tree", "Sorted list"],
    answer: 0,
    why: "A monotonic deque drops dominated elements so each index is pushed and popped once.",
  },
  {
    code: "Merge accounts that share an email —\ngroup connected items fast.",
    options: ["Union-Find", "Hash map", "Graph DFS each query", "Trie"],
    answer: 0,
    why: "Disjoint-set union merges groups in near-constant amortised time.",
  },
  {
    code: "LRU cache: O(1) get and put.",
    options: ["Hash map + doubly linked list", "Heap", "Array", "Balanced BST"],
    answer: 0,
    why: "The map gives O(1) lookup; the linked list reorders recency in O(1).",
  },
];

/** Syntax Sprint — type the line exactly, as fast as you can. */
export const sprintLines: { lang: string; line: string }[] = [
  { lang: "Python", line: "for i, n in enumerate(nums):" },
  { lang: "Python", line: "return sorted(freq.items(), key=lambda kv: -kv[1])" },
  { lang: "JavaScript", line: "const seen = new Map();" },
  { lang: "JavaScript", line: "arr.filter((x) => x % 2 === 0).map((x) => x * x)" },
  { lang: "C++", line: "vector<int> dp(n + 1, INT_MAX);" },
  { lang: "C++", line: "sort(a.begin(), a.end(), greater<int>());" },
  { lang: "Java", line: "Map<String, Integer> freq = new HashMap<>();" },
  { lang: "Go", line: "for i := 0; i < len(a); i++ {" },
  { lang: "SQL", line: "SELECT dept, COUNT(*) FROM emp GROUP BY dept;" },
  { lang: "Rust", line: "let mut stack: Vec<i32> = Vec::new();" },
];

/** Binary Blitz — generated base-conversion rounds. */
export type BaseRound = { prompt: string; answer: string; why: string };

export function makeBaseRound(): BaseRound {
  const n = 3 + Math.floor(Math.random() * 250);
  const kind = Math.floor(Math.random() * 3);
  if (kind === 0)
    return {
      prompt: `${n} in binary =`,
      answer: n.toString(2),
      why: `${n} = ${n.toString(2)}₂ — keep halving and read the remainders bottom-up.`,
    };
  if (kind === 1)
    return {
      prompt: `${n} in hexadecimal =`,
      answer: n.toString(16),
      why: `${n} = 0x${n.toString(16)} — each hex digit is four bits.`,
    };
  return {
    prompt: `0b${n.toString(2)} in decimal =`,
    answer: String(n),
    why: `Add the powers of two that are set: ${n.toString(2)}₂ = ${n}.`,
  };
}

/** Bitwise Boss — one-line bit-trick reading. */
export const bitItems: ChoiceItem[] = [
  {
    code: "x & (x - 1)",
    options: ["Sets the lowest bit", "Clears the lowest set bit", "Doubles x", "Negates x"],
    answer: 1,
    why: "Classic Brian Kernighan trick — used to count set bits in O(popcount).",
  },
  {
    code: "x & -x",
    options: ["Isolates the lowest set bit", "Clears all bits", "Returns |x|", "Flips all bits"],
    answer: 0,
    why: "Two's complement makes -x flip everything above the lowest set bit, so AND keeps only it.",
  },
  {
    code: "x ^ x",
    options: ["x", "0", "1", "-1"],
    answer: 1,
    why: "XOR of equal values is 0 — the basis of the 'single number' problem.",
  },
  {
    code: "x << 3",
    options: ["x / 8", "x * 8", "x * 3", "x % 8"],
    answer: 1,
    why: "Each left shift multiplies by two, so three shifts multiply by 8.",
  },
  {
    code: "(x & 1) == 0",
    options: ["x is odd", "x is even", "x is zero", "x is negative"],
    answer: 1,
    why: "The lowest bit is the parity bit.",
  },
];
