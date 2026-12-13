import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS6: Trees, Heaps & Graph Algorithms (7 lessons: cs-m6-1 .. cs-m6-7)
 * Level: 1st-Year University Data Structures & Graph Algorithms — trees, BSTs, heaps, graphs, BFS, DFS & Dijkstra.
 */
export const CS6_TREES_HEAPS_GRAPHS_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m6-1',
    courseCode: 'CS6.1',
    unitId: 'cs-m6',
    title: 'Trees & Recursive Hierarchies: Folders, DOM & Parse Trees',
    centralQuestion:
      'Why can flat lists never naturally represent folders inside folders, webpage HTML tags, or `3 + 4 * 5` syntax—and why is every subtree a smaller tree of the exact same kind?',
    interactionSummary:
      'Click folders and files in the interactive Tree Hierarchy Explorer to watch recursive subtree size aggregate from leaf base cases upward.',
    observableOutcome:
      'Identify root, internal nodes, leaves, depth, and height of a tree, prove `edges = nodes − 1`, and trace recursive tree traversals (`O(n)`).',
    prerequisiteIds: ['cs-m5-4'],
    prerequisites: ['CS5.4 Recursion & Call Stack'],
    difficulty: 'Intermediate',
    standardsTag: '1st-Year University CS · Trees & Structural Recursion',
    buildDiscover: {
      title: 'Explore Recursive Subtree Aggregation Live',
      prompt:
        'A **{{term:tree-graph|tree}}** organizes items hierarchically from one **root** down through parent → child branches to **leaves** (nodes with zero children) with **no cycles**. Click different folders and files in `odyssey_station/` below—notice how `total_size(node)` uses **one single 3-line recursive rule** at every level!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'tree-folders',
        promptHint: 'Click day1.csv (leaf base case: 12 KB), logs/ (12 + 18 = 30 KB), and odyssey_station/ (36 KB)!',
      },
      insightCallout:
        'A tree IS recursive by shape: every child of a node is itself the root of a smaller subtree!',
    },
    whyItWorks: {
      title: 'Tree Structural Invariant (`E = V − 1`) & Pre/Post-Order Traversals',
      prompt:
        'In any connected {{term:tree-graph|tree}} with `V ≥ 1` nodes, every node except the single root has **exactly one incoming parent edge**—immediately proving the fundamental tree equation:',
      formulaReveal: {
        equation: 'Connected Acyclic Tree with V nodes   ⇔   Exactly E = V − 1 edges (and unique root → node path)',
        caption: 'Post-order traversal computes children FIRST and combines at the parent (like folder disk usage `du` or evaluating expression trees).',
      },
      workedExample: {
        title: 'Evaluating an Expression Tree `(3 + 4) * 5` Without Parentheses',
        problem:
          'Compilers parse `(3 + 4) * 5` into a tree with root `*`, left child `+` (leaves `3` and `4`), and right leaf `5`. Trace recursive `eval_tree(root)`.',
        steps: [
          {
            expression: 'At root `*`: recursively evaluate left `+` → `eval(3) + eval(4) = 7`, and right leaf → `5`',
            explanation: 'Because `+` sits deeper in the tree than `*`, addition automatically finishes BEFORE multiplication—parentheses are encoded in tree geometry!',
          },
          {
            expression: 'Combine at root `*`: `7 * 5 = 35`   (visiting each of the 5 nodes once → `O(V)` time)',
            explanation: 'In `3 + 4 * 5` (no parens), `+` becomes the root and `*` sits deeper on the right (`3 + 20 = 23`)!',
          },
        ],
        takeaway:
          'Browser HTML (`<html> → <body> → <div>`), file systems, JSON documents, compiler ASTs, and AI game decision trees are all trees!',
      },
      goDeeper: {
        title: 'Pre-Order, In-Order & Post-Order: Three Ways One DFS Walk Visits a Tree',
        formula: 'Pre-order: Node → Children   |   In-order (Binary): Left → Node → Right   |   Post-order: Children → Node',
        body: 'Every recursive tree walk visits each edge twice (once going down, once returning up) in `Θ(V)` time and `O(height)` call-stack space—differing only in WHEN you process the current node! **Pre-order** processes the parent before its children (ideal for cloning a folder hierarchy or printing an outline); **Post-order** processes children before their parent (mandatory when deleting folders or totaling disk space); and on binary search trees (`CS6.2`), **In-order** (`Left → Node → Right`) visits keys in strictly sorted order!',
        dimensionalOrEngineeringNote:
          'Tree height bounds: A binary tree of height `h` (root at depth `0`) holds at most `2^(h+1) − 1` nodes, so `height ≥ ⌊log₂ V⌋` always.',
      },
    },
    yourTurn: {
      title: 'Apply the `E = V − 1` Tree Invariant',
      prompt:
        'A campus fiber-optic network connects **25 buildings** as a single connected tree (zero redundant loops). How many fiber-optic links (`edges`) connect those `25` buildings?',
      mathInput: {
        prompt: 'Enter the exact number of edges in a 25-node tree:',
        placeholder: 'e.g. 24',
        acceptedAnswers: ['24'],
        hint: 'Root building #1 needs 0 parent links, and each of the other 24 buildings has 1 parent link: V − 1.',
        misconceptions: [
          {
            match: '25',
            feedback: '25 edges on 25 connected nodes ALWAYS creates 1 closed cycle! A tree has zero cycles, so `E = V − 1 = 24`.',
          },
        ],
        fallbackFeedback: 'Apply E = V − 1 = 25 − 1 = 24 edges.',
        successFeedback: 'Exactly 24 links! Adding even 1 extra link (`25`) creates a cycle; cutting any 1 link (`23`) splits the campus in two.',
      },
    },
    applyIt: {
      title: 'Pre-Order vs. Post-Order Deletion',
      prompt:
        'An operating system will only let you delete an **empty** directory (all files and subfolders inside must be deleted *before* the parent folder itself is removed). Which tree traversal order must `delete_tree(folder)` use?',
      quiz: {
        prompt: 'Select the traversal order where children finish before their parent:',
        allowRetry: true,
        options: [
          {
            id: 'post',
            label: 'Post-order (Children → Parent) — recursively delete every child file/subfolder first, so the parent folder is guaranteed empty when deleted last!',
            isCorrect: true,
            feedback:
              'Spot on! `rm -rf` in Unix walks directory trees in post-order for this exact reason.',
          },
          {
            id: 'pre',
            label: 'Pre-order (Parent → Children) — delete the parent directory first, then look inside it.',
            isCorrect: false,
            feedback:
              'Deleting a non-empty parent fails immediately (or orphans its children so you lose pointers to them)!',
          },
          {
            id: 'root-only',
            label: 'Inspect only the root node without recursion.',
            isCorrect: false,
            feedback:
              'Subfolders can nest arbitrarily deep, requiring recursive (or explicit-stack) post-order traversal.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Binary Search Trees & Balance',
        bridgeTitle: 'Next: Dynamic Sorted Data — Binary Search Trees (`O(log n)` vs. Skewed `O(n)`)',
        explanation:
          'Sorted arrays search in O(log n) yet insert slowly in O(n); see how Binary Search Trees make BOTH fast—as long as they stay balanced!',
        targetLessonId: 'cs-m6-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-2',
    courseCode: 'CS6.2',
    unitId: 'cs-m6',
    title: 'Binary Search Trees (BSTs): Dynamic Order & Why Balance Matters',
    centralQuestion:
      'How do Binary Search Trees support `O(log n)` search, insertion, AND sorted range queries without shifting arrays—and why does inserting already-sorted keys degrade a naive BST to `O(n)`?',
    interactionSummary:
      'Toggle between a Balanced BST (`height = 2`) and a Sorted-Insertion Skewed BST (`height = 6`) to step search comparisons live.',
    observableOutcome:
      'Enforce the global BST ordering invariant (`left subtree < node < right subtree`), trace `O(height)` search/insert, and explain why self-balancing trees keep `height = O(log n)`.',
    prerequisiteIds: ['cs-m6-1', 'cs-binary-search'],
    prerequisites: ['CS6.1 Trees & Hierarchies', 'CS5.3 Binary Search'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Binary Search Trees & Balance',
    buildDiscover: {
      title: 'Compare Balanced `O(log n)` vs. Skewed `O(n)` BST Search',
      prompt:
        'A sorted array searches in `O(log n)` yet takes `O(n)` shifts to insert a new item! A **{{term:binary-search-tree|Binary Search Tree (BST)}}** stores keys in linked nodes where **every key in `node.left` is `< node.key` and every key in `node.right` is `> node.key`**. Search for `70` in **Balanced** mode (`3` checks) below—then click **Skewed** (built by inserting `10, 20, …, 70` in sorted order!) and watch it take all `7` checks!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'bst-search',
        initialTarget: 70,
        promptHint: 'Step search for 70 in Balanced (height 2 → 3 checks) vs Skewed (height 6 → 7 checks)!',
      },
      insightCallout:
        'BST operations cost `O(height)`—not automatically `O(log n)`! Keeping `height = Θ(log n)` requires tree balance.',
    },
    whyItWorks: {
      title: 'Global Subtree Invariant & In-Order Sorted Walk',
      prompt:
        'Be careful with a classic exam trap: checking only immediate children (`left.key < node.key < right.key`) is **not enough**—the {{term:binary-search-tree|BST invariant}} constrains the **entire left and right subtrees** (`min_allowed < node.key < max_allowed`):',
      formulaReveal: {
        equation: '∀x ∈ Left(u): x < u.key < ∀y ∈ Right(u)   ⇒   Search / Insert = O(height) = O(log n) when balanced',
        caption: 'Walking Left → Node → Right (in-order traversal) prints every key in strictly ascending order in Θ(n) time!',
      },
      workedExample: {
        title: 'Catching a Subtle Fake-BST Trap Using `[min, max]` Bounds',
        problem:
          'Root is `40`, its left child is `20`, and `20`’s right child is `45`. Locally `20 < 40` and `45 > 20` both look fine—is this a valid BST?',
        steps: [
          {
            expression: 'Pass valid interval down from root `40`: left subtree of `40` must satisfy `(-∞, 40)`!',
            explanation: 'Every descendant anywhere to the left of `40` MUST be strictly `< 40` so binary search at root `40` never misses it.',
          },
          {
            expression: 'Going right from `20` narrows interval to `(20, 40)` → `45` violates `45 < 40` → INVALID BST!',
            explanation: 'Indeed, searching for `45` at root `40` (`45 > 40`) would branch RIGHT and miss `45` hiding on the left!',
          },
        ],
        takeaway:
          'Production ordered maps (C++ `std::map`, Java `TreeMap`, Linux process scheduler, database B+ trees) use **self-balancing rotations** (AVL / Red–Black / B-trees) so sorted insertions NEVER skew!',
      },
      goDeeper: {
        title: 'AVL & Red–Black Rotations vs. Hash Tables: When `O(log n)` Ordered Trees Beat `O(1)` Hashing',
        formula: 'Local Tree Rotation (3 pointer updates in O(1))  →  Restores Height ≤ c · log₂ n Without Breaking Order!',
        body: 'Wait—if hash tables (`CS4.7`) do `O(1)` expected lookup/insert, why do databases and standard libraries also build `O(log n)` balanced search trees (invented by Adelson-Velsky & Landis in 1962 as AVL trees, and Rudolf Bayer / Leo Guibas & Robert Sedgewick as Red–Black / B-trees)? Because hash functions deliberately **destroy key order**! A hash table cannot answer `"Find all timestamps between 10:00 and 10:15"`, `"Who has the next-highest score after 84?"`, or `"Iterate keys alphabetically"` without scanning all `n` buckets (`O(n)`), whereas a balanced BST / B+ tree answers predecessor, successor, and range queries in **`O(log n + k)` worst-case guaranteed time**!',
        dimensionalOrEngineeringNote:
          'Disk & SSD adaptation: Databases widen binary nodes into **B+ trees** with branching factor `B ≈ 256` keys per 4 KB page, squashing 1,000,000,000 rows into height **4**!',
      },
    },
    yourTurn: {
      title: 'Compare Balanced vs. Skewed BST Comparisons',
      prompt:
        'Suppose `1,023` (`2¹⁰ − 1`) distinct user IDs are inserted into two naive BSTs: Tree A is perfectly balanced (height `9`, max `10` comparisons), whereas Tree B received IDs in **already-sorted ascending order** `1, 2, …, 1,023` (forming a right-leaning chain). How many node comparisons does searching for `1,023` take in **skewed Tree B**?',
      mathInput: {
        prompt: 'Number of node comparisons to reach 1,023 at the bottom of skewed Tree B:',
        placeholder: 'e.g. 1023',
        acceptedAnswers: ['1023', '1,023'],
        hint: 'In sorted insertion `1 → 2 → 3 → … → 1,023`, every single one of the `1,023` nodes sits along one right-child chain!',
        misconceptions: [
          {
            match: '10',
            feedback: '`10` is balanced Tree A! Without self-balancing rotations, inserting sorted keys builds a 1,023-node linked list requiring all `1,023` checks.',
          },
        ],
        fallbackFeedback: 'Searching from root `1` down the chain `1 → 2 → … → 1,023` compares against all `1,023` nodes.',
        successFeedback: 'All `1,023` nodes (`100×` slower than `10`)! That stark contrast is the entire reason AVL and Red–Black rotations were invented.',
      },
    },
    applyIt: {
      title: 'Hash Table (`dict`) vs. Balanced Search Tree',
      prompt:
        'You are building an stock-exchange order book that must continuously insert/cancel price bids AND instantly find the **highest bid ≤ $105.50** plus list all bids between **$105.00 and $106.00** in price order. Which structure fits best?',
      quiz: {
        prompt: 'Choose the data structure engineered for dynamic ordered range & neighbor queries:',
        allowRetry: true,
        options: [
          {
            id: 'bst',
            label: 'A Self-Balancing Binary Search Tree (or B+ Tree) — guarantees `O(log n)` insert/delete AND `O(log n + k)` sorted range/floor queries.',
            isCorrect: true,
            feedback:
              'Spot on! Real financial matching engines and SQL database indexes rely on balanced ordered trees whenever range or floor/ceiling queries matter.',
          },
          {
            id: 'hash',
            label: 'An unordered Hash Table (`dict`) — hashing puts nearby prices into adjacent buckets automatically.',
            isCorrect: false,
            feedback:
              'Good hashes scatter `$105.00` and `$105.01` to completely unrelated buckets—answering a range query on a hash table forces an `O(n)` full table scan!',
          },
          {
            id: 'sorted-list',
            label: 'A plain contiguous sorted array — insertions in the middle are `O(1)`.',
            isCorrect: false,
            feedback:
              'Inserting or canceling bids in the middle of a sorted array shifts `O(n)` elements on every single trade!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Priority Queues & Binary Heaps',
        bridgeTitle: 'Next: What If You Only Ever Need the #1 Most Urgent Item Next?',
        explanation:
          'Hospital triage, CPU schedulers, and Dijkstra’s GPS router use an even sleeker array-backed tree: the Binary Heap!',
        targetLessonId: 'cs-m6-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-3',
    courseCode: 'CS6.3',
    unitId: 'cs-m6',
    title: 'Priority Queues & Binary Heaps: Serving Urgency in O(log n)',
    centralQuestion:
      'How does an emergency-room priority queue always know the #1 most urgent patient in `O(1)` time and insert/extract in `O(log n)`—stored inside a flat array with zero node pointers?',
    interactionSummary:
      'Insert urgent priorities (`1, 3, 6`) and click Extract Min in the synchronized SVG Binary Heap + 0-indexed Array visualizer.',
    observableOutcome:
      'Maintain the complete-tree shape and `heap[parent] ≤ heap[child]` min-heap invariant using `2i + 1` / `2i + 2` array indexing in `O(log n)` time.',
    prerequisiteIds: ['cs-m6-2', 'cs-m4-5'],
    prerequisites: ['CS6.2 Binary Search Trees', 'CS4.5 FIFO Queues'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Priority Queues & Binary Heaps',
    buildDiscover: {
      title: 'Insert Urgent Priorities & Extract Min in a Live Binary Heap',
      prompt:
        'A regular FIFO queue serves arrival order—terrible for an ER when a critical priority-`1` patient arrives behind ten mild sprains! A **{{term:binary-heap|Binary Min-Heap}}** relaxes full BST sorting into one sleek rule: **every parent is `≤` its children**, and levels fill densely left-to-right inside a **plain contiguous array**! Click **+ Insert Priority 1** below to watch it bubble straight to `heap[0]`, then click **Extract Min**!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'min-heap',
        promptHint: 'Insert Priority 1 to watch bubble-up swaps, then click Extract Min to watch sift-down restore heap[0]!',
      },
      insightCallout:
        'Because a complete binary tree has NO gaps, pointers are unnecessary: children of index `i` sit right at `2i + 1` and `2i + 2`!',
    },
    whyItWorks: {
      title: 'Array Index Math + Bubble-Up / Sift-Down in `O(log n)`',
      prompt:
        'A {{term:binary-heap|binary min-heap}} of `n` items always has exact height `⌊log₂ n⌋` (it can **never** skew!) and packs into `heap[0..n−1]` (`heapq` in Python):',
      formulaReveal: {
        equation: 'parent(i) = (i − 1) // 2   |   left(i) = 2i + 1   |   right(i) = 2i + 2   |   peek_min = heap[0] O(1)',
        caption: 'Insert appends at end & bubbles UP (`≤ log₂ n` swaps); Extract-Min moves last item to `[0]` & sifts DOWN (`≤ log₂ n` swaps).',
      },
      workedExample: {
        title: 'Tracing `insert(1)` into Min-Heap `[2, 5, 4, 9, 8]`',
        problem:
          'Append `1` at index `5` (`[2, 5, 4, 9, 8, 1]`) and trace parent index math until the min-heap property holds.',
        steps: [
          {
            expression: 'At `i = 5` (`1`): `parent = (5 − 1) // 2 = 2` (`heap[2] == 4 > 1`) → swap `[5]` ↔ `[2]` → `[2, 5, 1, 9, 8, 4]`',
            explanation: '`1` bubbles up one level into index `2`.',
          },
          {
            expression: 'At `i = 2` (`1`): `parent = (2 − 1) // 2 = 0` (`heap[0] == 2 > 1`) → swap `[2]` ↔ `[0]` → `[1, 5, 2, 9, 8, 4]`!',
            explanation: 'In just 2 swaps (`⌊log₂ 6⌋`), `1` reaches root `heap[0]` without touching indices `1, 3, 4` at all!',
          },
        ],
        takeaway:
          'Heaps do NOT keep left < right between siblings (`5` on left and `2` on right is 100% valid!)—doing *less* ordering work is why heaps live in a compact pointer-free array!',
      },
      goDeeper: {
        title: 'Floyd’s `O(n)` Heapify Surprise & In-Place `O(n log n)` Heapsort',
        formula: 'Bottom-Up `heapify(array)` = ∑ (n / 2ʰ⁺¹) · O(h)  =  O(n) Linear Time — NOT O(n log n)!',
        body: 'Calling `insert` `n` times takes `O(n log n)`, yet Robert Floyd discovered in 1964 that turning an existing unsorted array into a valid heap bottom-up (`heapq.heapify(xs)`) takes **linear `O(n)` time**! Why? Half of all nodes (`n/2` leaves) sit at height `0` (0 swaps), a quarter sit at height `1` (≤ 1 swap), an eighth at height `2` (≤ 2 swaps), and `∑ h / 2^h = 2` converges to a tiny constant! Pairing `O(n)` heapify with `n` `extract_max` swaps also yields **Heapsort** (J. W. J. Williams, 1964): `O(n log n)` worst-case time in **`O(1)` extra RAM**!',
        dimensionalOrEngineeringNote:
          'Top-K pattern: To find the `10` largest values among `100,000,000` streamed events, keep a size-`10` min-heap (`O(n log 10) = O(n)` time and `O(10)` RAM) instead of sorting 100M items!',
      },
    },
    yourTurn: {
      title: 'Compute Array Heap Indices',
      prompt:
        'In a 0-indexed binary heap array `heap = [3, 7, 5, 11, 9, 8, 6, 15]`, node `"5"` sits at index `i = 2`. Its left child sits at `2i + 1` and its **right child** sits at `2i + 2`. What **value** (`heap[2i + 2]`) is the right child of `"5"`?',
      mathInput: {
        prompt: 'Enter the value stored at right-child index (2*2 + 2 = 6) in [3, 7, 5, 11, 9, 8, 6, 15]:',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        hint: 'Compute `right = 2 * 2 + 2 = 6`, then read index `6` of `[3, 7, 5, 11, 9, 8, 6, 15]` (counting `0, 1, 2, 3, 4, 5, 6`).',
        misconceptions: [
          {
            match: '8',
            feedback: '`8` sits at index `5` (`2*2 + 1`), which is the LEFT child of `"5"`; index `6` (`2*2 + 2`) holds `6`!',
          },
        ],
        fallbackFeedback: 'Right child index is `2*2 + 2 = 6`, and `heap[6]` in `[3, 7, 5, 11, 9, 8, 6, 15]` equals `6`.',
        successFeedback: 'Spot on—`heap[6] == 6` (and notice `5 ≤ 8` and `5 ≤ 6` satisfies the min-heap invariant)!',
      },
    },
    applyIt: {
      title: 'Why Priority Queues Beat Re-Sorting on Every Arrival',
      prompt:
        'An operating-system task scheduler receives `50,000` tasks interleaved with `50,000` "run highest-priority task next" dispatches. Compare **(A)** calling `tasks.sort()` (`O(n log n)`) on every arrival vs. **(B)** using a binary heap priority queue.',
      quiz: {
        prompt: 'Compare total runtime across `n = 50,000` interleaved arrivals and dispatches:',
        allowRetry: true,
        options: [
          {
            id: 'heap-wins',
            label: 'Re-sorting `n` times costs `O(n² log n)` (~billions of ops), whereas `n` heap pushes + `n` heap pops cost `O(n log n)` total (~millions of ops)!',
            isCorrect: true,
            feedback:
              'Massive win! Never maintain full global sorted order when your workflow only ever asks for the current minimum/maximum next.',
          },
          {
            id: 'same',
            label: 'Both take `O(n log n)` total across all `50,000` arrivals.',
            isCorrect: false,
            feedback:
              'Sorting ONCE is `O(n log n)`; re-sorting on EVERY one of `n` arrivals multiplies by `n` → `O(n² log n)`!',
          },
          {
            id: 'fifo',
            label: 'A standard FIFO queue already dispatches highest-priority tasks first.',
            isCorrect: false,
            feedback:
              'A FIFO queue dispatches strictly by arrival timestamp, ignoring task urgency.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Graphs & Adjacency Lists',
        bridgeTitle: 'Next: Allowing Loops & Arbitrary Connections — Meet Graphs!',
        explanation:
          'Drop the "no cycles, one parent" tree restriction to model road maps, the internet, flight routes, and social networks.',
        targetLessonId: 'cs-m6-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-4',
    courseCode: 'CS6.4',
    unitId: 'cs-m6',
    title: 'Graphs & Representations: Modeling Networks in Code',
    centralQuestion:
      'How do you store a billion-user social network or global road map in memory without running out of RAM—and why does an adjacency matrix waste 99.999% of space on sparse graphs?',
    interactionSummary:
      'Build and query a Python adjacency-list graph `adj = {u: [...]}` in the live code runner and verify degree sums (`∑ deg(v) = 2E`).',
    observableOutcome:
      'Distinguish directed/undirected and weighted/unweighted graphs, implement adjacency lists in Python, and compare `O(V + E)` adjacency lists against `O(V²)` adjacency matrices.',
    prerequisiteIds: ['cs-m6-3', 'cs-m4-7'],
    prerequisites: ['CS6.3 Binary Heaps', 'CS4.7 Dictionaries'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Graph Models, Adjacency Lists & Handshaking Lemma',
    buildDiscover: {
      title: 'Build an Undirected Adjacency List & Verify Euler’s Degree Law',
      prompt:
        'A **{{term:tree-graph|graph}} `G = (V, E)`** is a set of **vertices (nodes)** `V` and **edges** `E`—allowing cycles, multiple paths, or disconnected islands! In Python, an **adjacency list** is simply a dictionary mapping each node to its neighbor list (`adj[u] = [...]`). Step through below and predict `total_degrees` for `4` undirected edges!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `edges = [["HQ", "Ridge"], ["HQ", "Valley"], ["Ridge", "Relay"], ["Valley", "Relay"]]
adj = {"HQ": [], "Ridge": [], "Valley": [], "Relay": []}
for pair in edges:
    u = pair[0]
    v = pair[1]
    adj[u].append(v)
    adj[v].append(u)

total_deg = 0
for node in adj:
    total_deg = total_deg + len(adj[node])
print(adj["HQ"], total_deg)`,
        pauseBeforeStep: 20,
        predictQuestion:
          'Each of the `4` undirected edges appended BOTH `v` to `adj[u]` AND `u` to `adj[v]`. What will `total_deg` (the sum of neighbor counts across all 4 nodes) equal?',
        predictOptions: [
          {
            id: '8',
            label: '`8` (`2 × 4`)! Every undirected edge touches two endpoints, so summing all degrees ALWAYS equals `2 * E`!',
            isCorrect: true,
            feedback:
              'Leonhard Euler’s Handshaking Lemma (1736)! That also explains why storing an adjacency list uses `O(V + E)` memory!',
          },
          {
            id: '4',
            label: '`4`, equal to the number of edges.',
            isCorrect: false,
            feedback:
              '`4` would happen in a one-way DIRECTED graph (`adj[u].append(v)` only); in a two-way undirected graph, each edge contributes `+2` to total degree!',
          },
        ],
        promptHint: 'Notice how cleanly a dict of lists represents any sparse network!',
      },
      insightCallout:
        'Road maps, airline routes, hyperlink webs, prerequisite DAGs, and molecule bonds are ALL graphs `G = (V, E)`!',
    },
    whyItWorks: {
      title: 'Sparse Adjacency List `O(V + E)` vs. Dense Adjacency Matrix `O(V²)`',
      prompt:
        'You have two classic ways to store a {{term:tree-graph|graph}} of `V` vertices and `E` edges in RAM:',
      formulaReveal: {
        equation: 'Adjacency List Space = Θ(V + E)     vs.     Adjacency Matrix Space = Θ(V²)',
        caption: 'With V = 1,000,000 intersections and ~3 roads each (E ≈ 1.5M), an adjacency list takes ~30 MB while a V × V matrix demands 1,000,000,000,000 entries (~1 TB)!',
      },
      workedExample: {
        title: 'Choosing Directed vs. Undirected & Weighted vs. Unweighted Models',
        problem:
          'Model two real systems as graphs: (1) Course prerequisites (`CS1.1` before `CS1.2`), and (2) City highway driving times with one-way downtown streets.',
        steps: [
          {
            expression: '(1) Prerequisites: **Directed, Unweighted, Acyclic Graph (DAG)** — edge `u → v` means `u` before `v`.',
            explanation: 'A cycle (`A → B → A`) would mean neither course could ever be taken first!',
          },
          {
            expression: '(2) City Driving: **Directed, Weighted Graph** — `adj[u]` stores `(neighbor, travel_minutes)` pairs.',
            explanation: 'One-way streets require directed edges, and highway speed vs. side streets require positive edge weights (`CS6.7`).',
          },
        ],
        takeaway:
          'Real-world networks are almost always **sparse** (`E` proportional to `V`, far smaller than `V²`), making adjacency lists the default representation across industry.',
      },
      goDeeper: {
        title: 'Leonhard Euler’s Seven Bridges of Königsberg (1736): How One Walk Invented Graph Theory',
        formula: 'Eulerian Walk Crossing Every Bridge Exactly Once   ⇔   Connected + 0 or 2 Odd-Degree Vertices',
        body: 'In 1736, citizens of Königsberg wondered if anyone could stroll across all seven river bridges connecting two islands and two riverbanks **without crossing any bridge twice**. Leonhard Euler realized the shapes of the islands and lengths of the bridges were completely irrelevant—only **nodes** (4 landmasses) and **edges** (7 bridges) mattered! Every time you walk *into* and *out of* an intermediate landmass, you use up **2 bridges** (an even number). Since all 4 landmasses in Königsberg had odd degrees (`5, 3, 3, 3`), Euler proved no such walk could ever exist—founding both Graph Theory and Topology in a single stroke!',
        dimensionalOrEngineeringNote:
          'When matrices DO win: On small **dense** graphs (`E ≈ V²`, e.g., `V = 500` pairwise correlation matrices or GPU tensor operations), an adjacency matrix gives `O(1)` `has_edge(u, v)` checks and contiguous SIMD speed.',
      },
    },
    yourTurn: {
      title: 'Apply the Handshaking Lemma (`∑ deg(v) = 2E`)',
      prompt:
        'An undirected server cluster has **6 servers**, and every server’s degree (number of direct cables plugged into it) is **`3`** (`degrees = [3, 3, 3, 3, 3, 3]`, summing to `18` cable ends). How many physical cables (`edges E`) connect the cluster?',
      mathInput: {
        prompt: 'Compute the number of physical cables E when sum of degrees is 18:',
        placeholder: 'e.g. 9',
        acceptedAnswers: ['9'],
        hint: 'Each physical cable has 2 ends (`2E = sum of degrees = 18`), so divide `18 / 2`.',
        misconceptions: [
          {
            match: '18',
            feedback: '`18` counts cable ENDS (plugs)! Because every cable plugs into 2 servers, `18` ends correspond to `18 / 2 = 9` physical cables.',
          },
        ],
        fallbackFeedback: 'Solve 2E = 6 × 3 = 18 → E = 9 cables.',
        successFeedback: 'Exactly 9 cables! Notice why an odd sum of degrees (like 5 servers each of degree 3 → sum 15) is physically impossible!',
      },
    },
    applyIt: {
      title: 'Adjacency List vs. Adjacency Matrix at Scale',
      prompt:
        'You are storing a nationwide rail map with `V = 50,000` stations where each station connects directly to at most `4` neighboring stations (`E ≈ 100,000` tracks). Your algorithm repeatedly loops `for neighbor in neighbors_of(u):`. Which representation is dramatically faster and leaner?',
      quiz: {
        prompt: 'Compare iterating over `u`’s neighbors in an Adjacency List vs. Adjacency Matrix:',
        allowRetry: true,
        options: [
          {
            id: 'list',
            label: 'Adjacency List — inspects only the ~4 real neighbors (`O(deg(u))`) in megabytes of RAM, whereas a matrix row scans all `50,000` mostly-zero columns (`2,500,000,000` cells)!',
            isCorrect: true,
            feedback:
              'Spot on! Iterating all neighbors across the entire graph takes `O(V + E)` (~150K steps) on an adjacency list vs. `O(V²)` (2.5 billion steps) on a matrix!',
          },
          {
            id: 'matrix',
            label: 'Adjacency Matrix — `50,000 × 50,000` uses less memory than `100,000` list entries.',
            isCorrect: false,
            feedback:
              '`50,000² = 2.5 billion` cells is `25,000×` larger than `100,000` sparse edges!',
          },
          {
            id: 'tree',
            label: 'Binary Search Tree — rail maps never contain cycles.',
            isCorrect: false,
            feedback:
              'Rail and road networks have cycles everywhere, requiring general graph structures!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Breadth-First Search (BFS) & Minimum-Hop Paths',
        bridgeTitle: 'Next: Finding the Fewest-Hop Path Across Any Network with BFS!',
        explanation:
          'Combine your adjacency list with a FIFO Queue (`CS4.5`) and a `visited` Set (`CS4.6`) to unlock Breadth-First Search.',
        targetLessonId: 'cs-m6-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-5',
    courseCode: 'CS6.5',
    unitId: 'cs-m6',
    title: 'Breadth-First Search (BFS): Ripples, Queues & Fewest-Hop Paths',
    centralQuestion:
      'How does combining a FIFO queue with a `visited` set guarantee finding the fewest-hop route between any two nodes in an unweighted network in `O(V + E)` time?',
    interactionSummary:
      'Step wave-by-wave through the Station Network BFS visualizer, switch destination nodes, and watch the FIFO queue discover distance-1 before distance-2.',
    observableOutcome:
      'Trace Breadth-First Search (`BFS`) with a FIFO queue, `visited` set, and `parent` pointers to reconstruct guaranteed minimum-hop unweighted shortest paths in `O(V + E)` time.',
    prerequisiteIds: ['cs-m6-4', 'cs-m4-5', 'cs-m4-6'],
    prerequisites: ['CS6.4 Graphs & Adjacency Lists', 'CS4.5 FIFO Queues', 'CS4.6 Sets'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Breadth-First Search & Shortest Unweighted Paths',
    buildDiscover: {
      title: 'Step Wave-by-Wave Through Queue-Powered BFS',
      prompt:
        'Drop a pebble into a pond and ripples expand evenly: distance `0`, then all distance-`1` nodes, then all distance-`2` nodes! **{{term:bfs-dfs|Breadth-First Search (BFS)}}** achieves that exact ripple order using a **FIFO queue** + a **`visited` set** (so loops never trap us!). Click **Next Wave** below to trace the fewest-hop route from `HQ` to `Summit`!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'graph-bfs',
        startNode: 'HQ',
        goalNode: 'Summit',
        promptHint: 'Step Next Wave and watch the queue hold 1-hop neighbors (Ridge, Valley) before any 2-hop neighbors (Relay, River)!',
      },
      insightCallout:
        'Because the FIFO queue finishes ALL `d`-hop nodes before dequeuing any `(d + 1)`-hop node, the **very first time** BFS sees `goal` is guaranteed to be a shortest-hop path!',
    },
    whyItWorks: {
      title: 'FIFO Wave Invariant, `parent` Path Reconstruction & `O(V + E)` Bound',
      prompt:
        'Three data structures from `CS4` lock together inside {{term:bfs-dfs|BFS}}—`queue` (FIFO order), `visited` (`O(1)` cycle shield, marked **on enqueue**!), and `parent[nb] = curr` (breadcrumb trail back to `start`):',
      formulaReveal: {
        equation: 'BFS Time = O(V + E)   |   BFS Space = O(V)   |   First Arrival at Goal = Minimum Unweighted Hops!',
        caption: 'Each reachable vertex enters and leaves the queue at most ONCE (`O(V)`), and its adjacency list is scanned ONCE (`O(E)`).',
      },
      workedExample: {
        title: 'Reconstructing the Shortest Path via `parent` Breadcrumbs',
        problem:
          'During BFS from `HQ`, `HQ` enqueues `Ridge` (`parent["Ridge"] = "HQ"`), `Ridge` enqueues `Relay` (`parent["Relay"] = "Ridge"`), and `Relay` enqueues `Summit` (`parent["Summit"] = "Relay"`). Reconstruct the route!',
        steps: [
          {
            expression: 'Walk backward from `Summit`: `Summit → parent["Summit"] = Relay → Ridge → HQ → None`',
            explanation: 'Following `cur = parent[cur]` traces the exact winning path in reverse in `O(hops)` steps.',
          },
          {
            expression: 'Reverse breadcrumbs: `["HQ", "Ridge", "Relay", "Summit"]` (`3` hops)',
            explanation: 'Why mark `visited.add(nb)` WHEN ENQUEUING instead of when dequeuing? So two nodes at wave `d` don’t enqueue the same `(d+1)` neighbor twice!',
          },
        ],
        takeaway:
          '"Six Degrees of Separation", chess knight minimum moves, word-ladder puzzles, and unweighted peer-to-peer routing are all pure BFS!',
      },
      goDeeper: {
        title: 'Small-World Networks & Bidirectional BFS: Meeting in the Middle on Million-Node Graphs',
        formula: 'Standard BFS Branching b, Depth d: O(b^d)     vs.     Bidirectional BFS from Start & Goal: O(2 · b^(d/2))!',
        body: 'On a social graph where each person has `b = 100` friends and shortest path length is `d = 6` hops, standard one-way BFS explores up to `100⁶ = 10¹²` edges! Expanding two simultaneous BFS ripples—one forward from `Start` and one backward from `Goal` until their frontiers touch in the middle at depth `d/2 = 3`—explores only `2 × 100³ = 2,000,000` edges, a **500,000×** speedup used every day by LinkedIn connection-degree badges and route engines!',
        dimensionalOrEngineeringNote:
          'Crucial limitation: BFS counts every edge as `1` hop! If one direct dirt road takes `60` minutes while two highway hops take `5 + 5 = 10` minutes, unweighted BFS picks the slow `60`-minute 1-hop road—requiring Dijkstra’s algorithm (`CS6.7`)!',
      },
    },
    yourTurn: {
      title: 'Count `O(V + E)` Queue & Edge Operations',
      prompt:
        'Suppose BFS explores a connected unweighted graph of `V = 20` stations and `E = 35` undirected radio links starting from `HQ`. Because `visited` guards every node on enqueue, what is the **maximum number of times** any vertex is dequeued across the entire run?',
      mathInput: {
        prompt: 'Maximum total dequeue operations across all V = 20 vertices:',
        placeholder: 'e.g. 20',
        acceptedAnswers: ['20'],
        hint: 'Each of the `V = 20` vertices is added to `visited` and enqueued at most ONCE!',
        misconceptions: [
          {
            match: '35',
            feedback: '`35` is the number of edges (`70` neighbor checks across both directions); `visited` ensures each of the `20` vertices enters and leaves the queue at most once!',
          },
        ],
        fallbackFeedback: 'With `visited` marking on enqueue, each of the `V = 20` vertices is enqueued and dequeued at most once (`20`).',
        successFeedback: 'At most `20` dequeues! Even if `E` were much denser, `visited` prevents any vertex from ever re-entering the queue.',
      },
    },
    applyIt: {
      title: 'What Happens If BFS Forgets the `visited` Set?',
      prompt:
        'A student implements BFS on an undirected graph containing a single triangle `A — B — C — A`, starting at `A` while searching for an unreachable node `Z`, and **forgets** the `visited` set. What happens?',
      quiz: {
        prompt: 'Trace `queue` on `A — B` without a `visited` set:',
        allowRetry: true,
        options: [
          {
            id: 'inf',
            label: '`A` enqueues `B`, `B` immediately re-enqueues `A` (and `C`), cycling infinitely until memory runs out!',
            isCorrect: true,
            feedback:
              'Unlike trees (`CS6.1`), general graphs have cycles (even a single undirected edge `A — B` bounces `A ↔ B`!)—so `visited` is mandatory!',
          },
          {
            id: 'ok',
            label: 'It still finishes in `O(V + E)` time and returns `"not found"`.',
            isCorrect: false,
            feedback:
              'Without `visited`, nothing stops `B` from pushing `A` right back into the queue forever.',
          },
          {
            id: 'wrong-hops',
            label: 'It stops after 3 steps with the wrong hop count.',
            isCorrect: false,
            feedback:
              'Since `Z` is unreachable, the queue grows exponentially and never empties.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Depth-First Search (DFS) & Cycle Detection',
        bridgeTitle: 'Next: Swap the Queue for a Stack — Depth-First Search & Cycle Detection!',
        explanation:
          'What happens if you replace BFS’s FIFO Queue with a LIFO Stack (or recursion)? Meet DFS, topological sort, and cycle detection!',
        targetLessonId: 'cs-m6-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-6',
    courseCode: 'CS6.6',
    unitId: 'cs-m6',
    title: 'Depth-First Search (DFS): Backtracking, Cycles & Topological Order',
    centralQuestion:
      'What happens when you replace BFS’s FIFO queue with a LIFO stack—and how does Depth-First Search detect circular dependencies in spreadsheets and package managers?',
    interactionSummary:
      'Step through LIFO-stack Depth-First Search on the Station Network and watch DFS plunge deep along one corridor and spot cycle back-edges.',
    observableOutcome:
      'Trace recursive and explicit-stack Depth-First Search (`O(V + E)`), contrast DFS vs. BFS paths, detect cycles, and order dependency DAGs topologically.',
    prerequisiteIds: ['cs-m6-5', 'cs-m4-4'],
    prerequisites: ['CS6.5 Breadth-First Search', 'CS4.4 LIFO Stacks'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Depth-First Search, Cycle Detection & Topological Sort',
    buildDiscover: {
      title: 'Step Through Stack-Powered DFS & Spot Cycles Live',
      prompt:
        'Swap BFS’s FIFO queue for a **LIFO stack** (or recursion) and ripples turn into a bold maze explorer! **{{term:bfs-dfs|Depth-First Search (DFS)}}** plunges all the way down one corridor until hitting a dead end or an already-visited node (exposing a **cycle**!), then backtracks. Click **Step Dive** below!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'graph-dfs',
        startNode: 'HQ',
        promptHint: 'Watch the LIFO stack plunge HQ → Ridge → Relay → Summit BEFORE ever backtracking to Valley!',
      },
      insightCallout:
        'Notice the symmetry: `Queue (FIFO) → BFS (layer-by-layer shortest hops)` vs. `Stack / Recursion (LIFO) → DFS (deep plunge, cycles & dependencies)`!',
    },
    whyItWorks: {
      title: 'Cycle Detection (`3-Color` States) & Topological Sort of DAGs',
      prompt:
        'Does DFS guarantee shortest paths? **No**—its first plunge to `Summit` might wind through `5` hops even when a `2`-hop shortcut exists! Instead, {{term:bfs-dfs|DFS}} unlocks structural superpowers in `O(V + E)` time:',
      formulaReveal: {
        equation: 'Directed Cycle Exists   ⇔   DFS sees an edge to a node currently ON the active recursion stack ("GRAY")!',
        caption: 'If a directed graph has ZERO cycles (a DAG), reversing DFS post-order produces a valid **Topological Sort** (every prerequisite before its dependent)!',
      },
      workedExample: {
        title: 'Catching a Circular Spreadsheet Formula (`A1 → B1 → C1 → A1`)',
        problem:
          'Cell `B1` depends on `A1`, `C1` depends on `B1`, and someone types `=C1 + 1` into `A1`. How does 3-state DFS (`UNVISITED`, `VISITING`, `DONE`) catch the circular reference?',
        steps: [
          {
            expression: 'Mark `A1 = VISITING` → dive `B1 = VISITING` → dive `C1 = VISITING` → inspect edge `C1 → A1`!',
            explanation: 'Seeing a neighbor already marked `VISITING` (still active on the call stack!) proves a directed cycle `A1 → B1 → C1 → A1`!',
          },
          {
            expression: 'Why `DONE` differs from `VISITING`: in diamond `A → B → D` and `A → C → D`, `D` is `DONE` when `C` reaches it — NOT a cycle!',
            explanation: 'Distinguishing `VISITING` (ancestor on current path) from `DONE` (finished earlier branch) avoids false cycle alarms on directed diamonds!',
          },
        ],
        takeaway:
          'Compilers (`import` cycles), `npm`/`pip` package installers, `make` build tools, and Excel formula evaluators all run DFS cycle detection + topological sort!',
      },
      goDeeper: {
        title: 'Robert Tarjan’s Linear-Time Graph Miracles: Bridges & Strongly Connected Components in `O(V + E)`',
        formula: 'Tarjan’s DFS Discovery + Low-Link Numbers  →  Finds Single-Point-of-Failure Bridges in ONE O(V + E) Pass!',
        body: 'Turing Award laureate Robert Tarjan showed in 1972 that recording two integers per vertex during a single DFS walk—`disc[u]` (when `u` was first discovered) and `low[u]` (the earliest-discovered ancestor reachable from `u`’s subtree via a back-edge)—solves seemingly formidable network reliability problems in **linear `O(V + E)` time**: identifying every "bridge" link whose failure would split an internet backbone in two, and partitioning billion-node web graphs into Strongly Connected Components!',
        dimensionalOrEngineeringNote:
          'Python stack limit: On a deep 50,000-node chain graph, recursive `dfs(u)` hits Python’s ~1,000 call-frame limit (`RecursionError`), whereas explicit `stack = [start]` in a `while` loop handles millions of nodes on the heap effortlessly!',
      },
    },
    yourTurn: {
      title: 'BFS vs. DFS Shortest-Path Check',
      prompt:
        'Suppose `HQ` has two routes to `Summit`: a direct path `HQ → A → Summit` (`2` hops) and a winding path `HQ → B → C → D → E → Summit` (`5` hops). If DFS happens to push `B` on top of its stack first, it reaches `Summit` in `5` hops. How many hops does **BFS** guarantee finding regardless of neighbor list order?',
      mathInput: {
        prompt: 'Guaranteed hop count returned by BFS from HQ to Summit:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        hint: 'BFS explores ALL 1-hop nodes (`A, B`) and ALL 2-hop nodes (`Summit, C`) before touching 3-, 4-, or 5-hop nodes!',
        misconceptions: [
          {
            match: '5',
            feedback: '`5` is the winding path that deep-plunging DFS stumbled onto first; wave-by-wave BFS ALWAYS finds the `2`-hop route first!',
          },
        ],
        fallbackFeedback: 'Wave 2 of BFS reaches `Summit` via `HQ → A → Summit` in `2` hops regardless of neighbor ordering.',
        successFeedback: 'Guaranteed `2` hops! Use BFS for unweighted shortest hops; use DFS for cycles, topological ordering, connected components, and backtracking.',
      },
    },
    applyIt: {
      title: 'When Does a Valid Build Order Exist?',
      prompt:
        'A build tool must compile `8` software modules where directed edges `u → v` mean "`u` must compile before `v`". Under what exact condition does a valid linear compilation order (**topological sort**) exist?',
      quiz: {
        prompt: 'When can a directed dependency graph be topologically ordered?',
        allowRetry: true,
        options: [
          {
            id: 'dag',
            label: 'If and only if the directed graph has ZERO directed cycles (it is a Directed Acyclic Graph — DAG).',
            isCorrect: true,
            feedback:
              'Fundamental theorem of dependency graphs! Any cycle `X → Y → X` creates a deadlock where each module waits for the other.',
          },
          {
            id: 'tree',
            label: 'Only when the graph is a strict binary tree where no module is shared by two callers.',
            isCorrect: false,
            feedback:
              'Shared utility modules (diamonds like `Core → Auth` and `Core → Billing`, both feeding `App`) are DAGs and have completely valid build orders (`Core, Auth, Billing, App`)!',
          },
          {
            id: 'always',
            label: 'Every directed graph has at least one valid topological sort.',
            isCorrect: false,
            feedback:
              'Try ordering `A` before `B` AND `B` before `A`—cycles make linear ordering impossible!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Dijkstra’s Weighted Shortest Path',
        bridgeTitle: 'Next: GPS Navigation on Weighted Roads — Dijkstra’s Algorithm!',
        explanation:
          'Combine Graph Adjacency Lists (`CS6.4`) + BFS’s frontier idea (`CS6.5`) + a Min-Heap Priority Queue (`CS6.3`) to invent modern GPS routing!',
        targetLessonId: 'cs-m6-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m6-7',
    courseCode: 'CS6.7',
    unitId: 'cs-m6',
    title: 'Dijkstra’s Shortest Path: How GPS Finds the Fastest Weighted Route',
    centralQuestion:
      'When a 2-hop mountain trail takes `29` minutes while a 3-hop valley highway takes `12` minutes, how does Dijkstra’s algorithm guarantee the fastest weighted route without testing exponentially many paths?',
    interactionSummary:
      'Click Relax Next in the Weighted Dijkstra Network visualizer to watch edge relaxation (`dist[u] + w < dist[v]`) beat fewer-hop slow routes.',
    observableOutcome:
      'Trace Dijkstra’s priority-queue relaxation algorithm (`O((V + E) log V)`), reconstruct minimum-weight paths, and explain why non-negative edge weights (`w ≥ 0`) are required.',
    prerequisiteIds: ['cs-m6-5', 'cs-m6-3'],
    prerequisites: ['CS6.5 Breadth-First Search', 'CS6.3 Binary Min-Heaps'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Dijkstra’s Weighted Shortest-Path Algorithm',
    buildDiscover: {
      title: 'Step Through Edge Relaxation on a Weighted Network',
      prompt:
        'Look at the edge weights below: `HQ → Ridge → Relay → Summit` vs. `HQ → Valley (3m) → Relay (4m) → Summit (5m)`! Instead of a FIFO queue counting hops, **{{term:dijkstra-algorithm|Dijkstra’s algorithm}}** uses a **Min-Heap Priority Queue (`CS6.3`)** to always settle the **closest unvisited node `u` by total travel time** and **relax** its outgoing roads (`dist[u] + w < dist[v]`). Click **Relax Next** to watch `Relay` drop from `15m` to `7m` and `Summit` lock in at `12` minutes!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'dijkstra',
        startNode: 'HQ',
        goalNode: 'Summit',
        promptHint: 'Step Relax Next and watch HQ settle (0m), then Valley (3m) unlock Relay at 3 + 4 = 7m, reaching Summit in 12m!',
      },
      insightCallout:
        'Dijkstra IS BFS with the FIFO queue upgraded to a Min-Heap ordered by cumulative distance `dist[v]`!',
    },
    whyItWorks: {
      title: 'Edge Relaxation, Non-Negative Invariant (`w ≥ 0`) & `O((V + E) log V)`',
      prompt:
        'Why is `dist[u]` **permanently optimal** the moment the min-heap pops unsettled node `u`? Because every other unsettled node `x` already has `dist[x] ≥ dist[u]`, and with **non-negative road weights (`w ≥ 0`)**, detouring through `x` can only **add `≥ 0`**, never undercut `dist[u]`!',
      formulaReveal: {
        equation: 'Relax(u, v, w):   if dist[u] + w < dist[v]:  dist[v] = dist[u] + w     |     Time = O((V + E) log V)',
        caption: 'Start with `dist[start] = 0` and `dist[other] = ∞`; pop min-distance unsettled node and relax its edges.',
      },
      workedExample: {
        title: 'Where Negative Edge Weights Break Dijkstra’s Settled Guarantee',
        problem:
          'Suppose `S → A` has weight `4`, `S → B` has weight `6`, and a magical downhill energy-recovery edge `B → A` has **negative** weight `-5`. Trace what naive Dijkstra does!',
        steps: [
          {
            expression: 'From `S` (`0`): `dist[A] = 4`, `dist[B] = 6` → pops `A` (`4 < 6`) and declares `dist[A] = 4` FINAL!',
            explanation: 'Dijkstra assumes no path through `B` (`6`) could ever come back below `4`.',
          },
          {
            expression: 'True shortest path to `A` is `S → B → A` with cost `6 + (-5) = 1 < 4`!',
            explanation: 'Because `w = -5 < 0` violated the non-negative precondition, `B` undercut already-settled `A`! (Graphs with negative weights use Bellman–Ford in `O(V·E)`.)',
          },
        ],
        takeaway:
          'Real travel times, cable latencies, and physical distances satisfy `w ≥ 0` naturally—making Dijkstra (and heuristic-guided `A*`) the engine behind Google Maps, OSPF internet routing, and game pathfinding!',
      },
      goDeeper: {
        title: 'Edsger Dijkstra’s 20-Minute Café Napkin Sketch (1956) & How `A*` Adds Compass Direction',
        formula: 'Dijkstra Priority: g(v) = dist_from_start     vs.     A* Priority: f(v) = g(v) + h_straight_line(v, goal)',
        body: 'In 1956 in Amsterdam, 26-year-old Edsger Dijkstra was sitting at a café terrace with his fiancée without pencil or paper and designed his shortest-path algorithm in twenty minutes in his head to demonstrate the ARMAC computer on a 64-city Dutch map! Twelve years later (1968), Hart, Nilsson, and Raphael enhanced Dijkstra into **`A*` ("A-Star") Search**: by ordering the min-heap on `g(v) + h(v)`—where `h(v)` is an optimistic lower-bound estimate like straight-line crow-flies distance to `goal`—`A*` focuses its search toward the destination instead of expanding backward in all directions, while STILL guaranteeing the 100% optimal path!',
        dimensionalOrEngineeringNote:
          'Internet backbone link: Every internet autonomous system runs OSPF / IS-IS ("Open Shortest Path First"), which literally executes Dijkstra’s algorithm across router link-state graphs!',
      },
    },
    yourTurn: {
      title: 'Perform One Edge-Relaxation Step by Hand',
      prompt:
        'Suppose current best distance estimates from `HQ` are `dist["Valley"] = 3` and `dist["Relay"] = 14` (via an earlier slow route). Now Dijkstra settles `"Valley"` and inspects the road `"Valley" → "Relay"` of weight `w = 4`. After relaxing `("Valley", "Relay", 4)`, what is the updated value of `dist["Relay"]`?',
      mathInput: {
        prompt: 'Compute updated dist["Relay"] = min(14, 3 + 4):',
        placeholder: 'e.g. 7',
        acceptedAnswers: ['7'],
        hint: 'Check `dist["Valley"] + w = 3 + 4 = 7`. Since `7 < 14`, `dist["Relay"]` relaxes down to `7`!',
        misconceptions: [
          {
            match: '14',
            feedback: 'Since `3 + 4 = 7` is strictly smaller than the old estimate `14`, relaxation replaces `14` with `7`!',
          },
          {
            match: '4',
            feedback: '`4` is just the single edge `"Valley" → "Relay"`; `dist["Relay"]` tracks total distance from `HQ`: `3 + 4 = 7`!',
          },
        ],
        fallbackFeedback: 'Evaluate `min(dist["Relay"], dist["Valley"] + 4) = min(14, 3 + 4) = 7`.',
        successFeedback: 'Relaxed straight to `7`! That single `if dist[u] + w < dist[v]:` check is the beating heart of weighted pathfinding.',
      },
    },
    applyIt: {
      title: 'Match Each Graph Problem to Its Optimal Algorithm',
      prompt:
        'You face three routing tasks: **(1)** fewest subway transfers (all transfers count `1`), **(2)** fastest driving route with positive road minutes (`w > 0`), and **(3)** detecting circular package dependencies. Which mapping is 100% accurate?',
      quiz: {
        prompt: 'Select the optimal algorithm for each of the three tasks:',
        allowRetry: true,
        options: [
          {
            id: 'all-right',
            label: '(1) BFS `O(V + E)` for unweighted hops;  (2) Min-Heap Dijkstra `O((V + E) log V)` for `w ≥ 0` weights;  (3) 3-State DFS `O(V + E)` for directed cycles.',
            isCorrect: true,
            feedback:
              'Complete CS6 mastery! Knowing WHICH graph tool matches unweighted hops, non-negative weights, and cycles is pure 1st-year university CS fluency.',
          },
          {
            id: 'dfs-all',
            label: 'Use DFS for all three because recursion is shortest to write.',
            isCorrect: false,
            feedback:
              'DFS fails both (1) fewest transfers and (2) minimum weighted driving time!',
          },
          {
            id: 'bfs-weighted',
            label: 'Use unweighted BFS for (2) fastest driving route and Dijkstra for (3) cycle detection.',
            isCorrect: false,
            feedback:
              'Unweighted BFS ignores edge travel minutes, picking a 1-hop 60-minute traffic jam over a 2-hop 10-minute highway!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Algorithm Paradigms & Theory of Computation',
        bridgeTitle: 'Next Subtopic (CS7): Greedy, Dynamic Programming, Backtracking & Turing’s Limits!',
        explanation:
          'Notice Dijkstra made a greedy choice that worked—when do greedy choices FAIL, how does Dynamic Programming rescue them, and are there problems NO computer can ever solve?',
        targetLessonId: 'cs-m7-1',
      },
    ],
  }),
];
