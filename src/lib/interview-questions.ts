export type QuestionCategory =
  | "Data Structures"
  | "Algorithms"
  | "System Design"
  | "Databases"
  | "OOP & Languages"
  | "Behavioral";

export type InterviewQuestion = {
  id: string;
  category: QuestionCategory;
  question: string;
  answer: string;
  companies: string[];
  level: "Entry" | "Mid" | "Senior";
};

export const questionCategories: QuestionCategory[] = [
  "Data Structures",
  "Algorithms",
  "System Design",
  "Databases",
  "OOP & Languages",
  "Behavioral",
];

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: "ds-1",
    category: "Data Structures",
    question: "How does a hash map achieve O(1) average lookup, and when does it degrade?",
    answer:
      "A hash function maps a key to a bucket index, so lookup touches one bucket instead of scanning. It degrades to O(n) when many keys collide into the same bucket — from a weak hash function, adversarial keys, or a load factor that grows without resizing. Real implementations resize and rehash, and Java 8+ converts long collision chains into balanced trees for O(log n) worst case.",
    companies: ["Amazon", "Google", "Microsoft"],
    level: "Entry",
  },
  {
    id: "ds-2",
    category: "Data Structures",
    question: "When would you use a linked list over a dynamic array?",
    answer:
      "When you need O(1) insertion/removal at a known position and never need random access — LRU caches, adjacency lists with frequent splicing, or free lists. Arrays win almost everywhere else because of cache locality and lower per-element overhead.",
    companies: ["Adobe", "Uber"],
    level: "Entry",
  },
  {
    id: "ds-3",
    category: "Data Structures",
    question: "Explain a min-heap and one problem it solves elegantly.",
    answer:
      "A complete binary tree where each parent is <= its children, stored in an array. Push and pop are O(log n), peek is O(1). It solves 'top K largest elements' in O(n log k): keep a min-heap of size k and evict the smallest whenever the heap overflows.",
    companies: ["Google", "Flipkart"],
    level: "Mid",
  },
  {
    id: "ds-4",
    category: "Data Structures",
    question: "What is a trie and why use it over a hash set of words?",
    answer:
      "A trie stores strings character by character along tree edges. It gives prefix queries, autocomplete and lexicographic ordering in O(length) without scanning the dictionary — a hash set can only answer exact membership.",
    companies: ["Microsoft", "Atlassian"],
    level: "Mid",
  },
  {
    id: "algo-1",
    category: "Algorithms",
    question: "Explain the two-pointer technique with an example.",
    answer:
      "Two indices move over a sorted structure based on a comparison, removing a nested loop. For 'pair with target sum' in a sorted array, start at both ends: if the sum is too small move left forward, if too large move right backward. O(n) time, O(1) space.",
    companies: ["Amazon", "Meta"],
    level: "Entry",
  },
  {
    id: "algo-2",
    category: "Algorithms",
    question: "How do you decide between BFS and DFS?",
    answer:
      "BFS for shortest path in unweighted graphs and level-order traversal — it uses a queue and O(width) memory. DFS for connectivity, cycle detection, topological sort and backtracking — it uses a stack/recursion and O(depth) memory.",
    companies: ["Google", "Swiggy"],
    level: "Mid",
  },
  {
    id: "algo-3",
    category: "Algorithms",
    question: "What signals a dynamic programming problem, and how do you design the state?",
    answer:
      "Overlapping subproblems plus optimal substructure. Define the state as the minimum information needed to describe a subproblem (index, remaining capacity, last choice), write the recurrence, then either memoize top-down or fill a table bottom-up. Reduce space by keeping only the rows the recurrence touches.",
    companies: ["Meta", "Goldman Sachs"],
    level: "Senior",
  },
  {
    id: "algo-4",
    category: "Algorithms",
    question: "Why is quicksort usually faster than mergesort in practice despite the same average complexity?",
    answer:
      "Quicksort sorts in place with excellent cache locality and a small constant factor, while mergesort allocates an auxiliary array and copies. Mergesort wins when stability is required or when sorting linked lists / external data.",
    companies: ["Microsoft", "Oracle"],
    level: "Mid",
  },
  {
    id: "sd-1",
    category: "System Design",
    question: "Design a URL shortener. What are the key decisions?",
    answer:
      "Generate a short key (base62 of an ID counter or a hash with collision retry), store key -> long URL in a KV store, and serve redirects from cache with a 301/302 depending on analytics needs. Key decisions: read-heavy caching, key length vs collision rate, custom aliases, expiry, and rate limiting per client.",
    companies: ["Amazon", "PhonePe"],
    level: "Mid",
  },
  {
    id: "sd-2",
    category: "System Design",
    question: "How would you scale a read-heavy service?",
    answer:
      "Add caching layers (CDN, application cache, query cache), read replicas with an explicit staleness budget, denormalized read models, and connection pooling. Measure first: cache hit rate, p99 latency and DB CPU tell you which layer is actually the bottleneck.",
    companies: ["Netflix", "Zomato"],
    level: "Senior",
  },
  {
    id: "sd-3",
    category: "System Design",
    question: "Explain CAP theorem in a practical scenario.",
    answer:
      "During a network partition you can either reject requests to stay consistent (CP, e.g. a payments ledger) or serve possibly stale data to stay available (AP, e.g. a social feed). Without a partition you tune the consistency/latency trade-off — which is what PACELC adds to CAP.",
    companies: ["Google", "Razorpay"],
    level: "Senior",
  },
  {
    id: "sd-4",
    category: "System Design",
    question: "How do you design an idempotent payment API?",
    answer:
      "The client sends an idempotency key per logical operation. The server stores key -> response in a durable table inside the same transaction as the effect; a repeated key returns the stored response instead of charging again. Keys expire after a defined window.",
    companies: ["Stripe", "Razorpay"],
    level: "Senior",
  },
  {
    id: "db-1",
    category: "Databases",
    question: "What is an index and what does it cost?",
    answer:
      "A secondary data structure (usually a B-tree) that lets the engine find rows without a full scan. It costs storage and slows writes, since every insert/update maintains the index. Composite index column order matters: it can only be used left-to-right.",
    companies: ["Amazon", "Infosys"],
    level: "Entry",
  },
  {
    id: "db-2",
    category: "Databases",
    question: "Explain ACID and where NoSQL relaxes it.",
    answer:
      "Atomicity, Consistency, Isolation, Durability — a transaction fully applies or not at all, invariants hold, concurrent transactions do not interfere, and committed data survives crashes. Many NoSQL stores relax isolation and immediate consistency for horizontal scale, offering eventual consistency plus per-document atomicity.",
    companies: ["Oracle", "TCS"],
    level: "Mid",
  },
  {
    id: "db-3",
    category: "Databases",
    question: "How do you debug a slow SQL query?",
    answer:
      "Read the execution plan first. Look for sequential scans on large tables, nested loops over big row counts, and bad row estimates. Fix with the right index, rewriting the query to be sargable, updating statistics, or reducing the amount of data returned.",
    companies: ["Meta", "Walmart"],
    level: "Mid",
  },
  {
    id: "oop-1",
    category: "OOP & Languages",
    question: "What is the difference between composition and inheritance?",
    answer:
      "Inheritance is an 'is-a' relationship fixed at compile time and couples subclasses to the parent's implementation. Composition is a 'has-a' relationship assembled at runtime and keeps behaviour swappable. Prefer composition unless the subtype truly substitutes the base type.",
    companies: ["Microsoft", "SAP"],
    level: "Mid",
  },
  {
    id: "oop-2",
    category: "OOP & Languages",
    question: "Explain the JavaScript event loop.",
    answer:
      "JS runs on one call stack. Async completions queue as macrotasks (timers, I/O) or microtasks (promises). After the stack empties, all microtasks drain, then one macrotask runs, then rendering. A long synchronous function blocks everything, which is why heavy work belongs in a worker.",
    companies: ["Meta", "Zoho"],
    level: "Mid",
  },
  {
    id: "oop-3",
    category: "OOP & Languages",
    question: "What are SOLID principles, briefly?",
    answer:
      "Single responsibility (one reason to change), Open/closed (extend without modifying), Liskov substitution (subtypes are usable as their base), Interface segregation (small focused interfaces), Dependency inversion (depend on abstractions). Together they keep modules independently changeable.",
    companies: ["Accenture", "Adobe"],
    level: "Mid",
  },
  {
    id: "beh-1",
    category: "Behavioral",
    question: "Tell me about a time you disagreed with a teammate.",
    answer:
      "Use STAR. Situation: the disagreement and its stakes. Task: your responsibility. Action: how you surfaced data, listened, and proposed a decision path. Result: the outcome and what you changed about how you disagree. Never blame the other person.",
    companies: ["Amazon", "Google"],
    level: "Entry",
  },
  {
    id: "beh-2",
    category: "Behavioral",
    question: "Describe your biggest production failure.",
    answer:
      "Own the mistake explicitly, describe the blast radius and the detection gap, explain the immediate mitigation, then the systemic fix (tests, alerts, rollout gates). Interviewers grade honesty and the follow-up, not the absence of failure.",
    companies: ["Amazon", "Atlassian"],
    level: "Mid",
  },
  {
    id: "beh-3",
    category: "Behavioral",
    question: "Why do you want to leave your current role?",
    answer:
      "Frame it forward: the kind of problems, scale or ownership you want next, and why this team offers it. Avoid criticising people or listing grievances — talk about growth direction instead.",
    companies: ["Any"],
    level: "Entry",
  },
];
