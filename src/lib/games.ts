export type BigOItem = { code: string; options: string[]; answer: number; why: string };

export const bigOItems: BigOItem[] = [
  {
    code: "for i in range(n):\n    for j in range(n):\n        total += grid[i][j]",
    options: ["O(n)", "O(n log n)", "O(n^2)", "O(1)"],
    answer: 2,
    why: "Two nested loops, each running n times.",
  },
  {
    code: "while n > 1:\n    n = n // 2\n    steps += 1",
    options: ["O(log n)", "O(n)", "O(sqrt n)", "O(n log n)"],
    answer: 0,
    why: "n halves every iteration, so it takes log2(n) steps.",
  },
  {
    code: "seen = set(nums)\nreturn target in seen",
    options: ["O(n^2)", "O(n)", "O(log n)", "O(1)"],
    answer: 1,
    why: "Building the set is O(n); the lookup itself is O(1) average.",
  },
  {
    code: "nums.sort()\nreturn nums[0] + nums[-1]",
    options: ["O(n)", "O(n^2)", "O(n log n)", "O(1)"],
    answer: 2,
    why: "The sort dominates everything else.",
  },
  {
    code: "def f(n):\n    if n < 2: return n\n    return f(n-1) + f(n-2)",
    options: ["O(n)", "O(2^n)", "O(n^2)", "O(log n)"],
    answer: 1,
    why: "Naive Fibonacci branches twice per call — exponential without memoisation.",
  },
  {
    code: "l, r = 0, len(a) - 1\nwhile l < r:\n    l += 1; r -= 1",
    options: ["O(n)", "O(n^2)", "O(log n)", "O(1)"],
    answer: 0,
    why: "Two pointers meet in the middle: n/2 iterations is still O(n).",
  },
  {
    code: "for i in range(n):\n    heapq.heappush(h, a[i])",
    options: ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"],
    answer: 1,
    why: "n pushes, each O(log n) to sift up the heap.",
  },
  {
    code: "return arr[len(arr) // 2]",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answer: 0,
    why: "A single indexed access, no matter how big the array is.",
  },
];

export type TraceItem = { lang: string; code: string; options: string[]; answer: number; why: string };

export const traceItems: TraceItem[] = [
  {
    lang: "Python",
    code: "a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))",
    options: ["3", "4", "1", "Error"],
    answer: 1,
    why: "b is the same list object as a — lists are passed by reference.",
  },
  {
    lang: "JavaScript",
    code: 'console.log(typeof NaN);',
    options: ['"nan"', '"undefined"', '"number"', '"object"'],
    answer: 2,
    why: "NaN is a numeric value meaning 'not a number', but its type is number.",
  },
  {
    lang: "Python",
    code: "print(0.1 + 0.2 == 0.3)",
    options: ["True", "False", "Error", "None"],
    answer: 1,
    why: "Floating point rounding: 0.1 + 0.2 is 0.30000000000000004.",
  },
  {
    lang: "JavaScript",
    code: "const xs = [10, 9, 1, 2];\nconsole.log(xs.sort()[0]);",
    options: ["1", "10", "2", "9"],
    answer: 0,
    why: "Default sort compares strings, so '1' < '10' < '2' < '9' — here index 0 is still 1.",
  },
  {
    lang: "Python",
    code: "s = 'abc'\nprint(s[::-1])",
    options: ["abc", "cba", "Error", "a c b"],
    answer: 1,
    why: "A slice with step -1 walks the string backwards.",
  },
  {
    lang: "Java",
    code: 'String a = "hi";\nString b = new String("hi");\nSystem.out.println(a == b);',
    options: ["true", "false", "hi", "Compile error"],
    answer: 1,
    why: "== compares references; new String creates a different object. Use .equals().",
  },
  {
    lang: "Python",
    code: "x = 5\ndef f():\n    x = 10\nf()\nprint(x)",
    options: ["10", "5", "None", "Error"],
    answer: 1,
    why: "Assignment inside a function creates a new local variable, shadowing the global.",
  },
  {
    lang: "C++",
    code: "int i = 5;\nstd::cout << i++ + ++i;",
    options: ["11", "12", "10", "Undefined behaviour"],
    answer: 3,
    why: "Modifying i twice without a sequence point is undefined behaviour — never write this.",
  },
];

export type BugItem = { title: string; lines: string[]; buggyLine: number; fix: string };

export const bugItems: BugItem[] = [
  {
    title: "Sum an array",
    lines: ["def total(nums):", "    s = 0", "    for i in range(len(nums) - 1):", "        s += nums[i]", "    return s"],
    buggyLine: 2,
    fix: "range(len(nums) - 1) skips the last element. Use range(len(nums)).",
  },
  {
    title: "Binary search",
    lines: ["while lo <= hi:", "    mid = (lo + hi) // 2", "    if a[mid] == t: return mid", "    if a[mid] < t: hi = mid - 1", "    else: lo = mid + 1"],
    buggyLine: 3,
    fix: "The halves are swapped: if a[mid] < t the target is to the right, so lo = mid + 1.",
  },
  {
    title: "Reverse a string in place",
    lines: ["l, r = 0, len(s) - 1", "while l < r:", "    s[l], s[r] = s[r], s[l]", "    l += 1", "    r += 1"],
    buggyLine: 4,
    fix: "The right pointer must move inward: r -= 1, otherwise the loop never terminates.",
  },
  {
    title: "Count word frequency",
    lines: ["freq = {}", "for w in words:", "    freq[w] = freq[w] + 1", "return freq"],
    buggyLine: 2,
    fix: "KeyError on the first sighting. Use freq[w] = freq.get(w, 0) + 1.",
  },
  {
    title: "Fizz check",
    lines: ["for i in range(1, n + 1):", "    if i % 3 == 0: print('Fizz')", "    elif i % 5 == 0: print('Buzz')", "    elif i % 15 == 0: print('FizzBuzz')", "    else: print(i)"],
    buggyLine: 3,
    fix: "The %15 case can never run — check it first, before %3 and %5.",
  },
];

export type ScrambleItem = { title: string; lang: string; lines: string[] };

export const scrambleItems: ScrambleItem[] = [
  {
    title: "Two Sum with a hash map",
    lang: "Python",
    lines: [
      "def two_sum(nums, target):",
      "    seen = {}",
      "    for i, n in enumerate(nums):",
      "        if target - n in seen:",
      "            return [seen[target - n], i]",
      "        seen[n] = i",
    ],
  },
  {
    title: "Iterative binary search",
    lang: "Python",
    lines: [
      "def search(a, t):",
      "    lo, hi = 0, len(a) - 1",
      "    while lo <= hi:",
      "        mid = (lo + hi) // 2",
      "        if a[mid] == t: return mid",
      "        if a[mid] < t: lo = mid + 1",
      "        else: hi = mid - 1",
      "    return -1",
    ],
  },
  {
    title: "BFS over a graph",
    lang: "Python",
    lines: [
      "def bfs(graph, start):",
      "    q = deque([start])",
      "    seen = {start}",
      "    while q:",
      "        node = q.popleft()",
      "        for nxt in graph[node]:",
      "            if nxt not in seen:",
      "                seen.add(nxt)",
      "                q.append(nxt)",
      "    return seen",
    ],
  },
];
