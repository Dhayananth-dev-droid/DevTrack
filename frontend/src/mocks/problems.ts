import type { Problem } from '../types'

/**
 * Demo problem set. There is no questions API yet, so these live only in the frontend.
 * Every screen that shows this data carries a "Demo data" badge.
 */
export const PROBLEMS: Problem[] = [
  {
    id: 'problem-first-duplicate',
    slug: 'first-duplicate-isbn',
    title: 'First Duplicate ISBN',
    difficulty: 'Medium',
    topics: ['Hashing', 'Arrays'],
    estimatedMinutes: 25,
    statement: [
      'A bookshop’s overnight inventory sync produces a list of ISBN strings in arrival order. One title may appear more than once.',
      'Given an array `isbns`, return the first ISBN that appears for the second time. If every ISBN is unique, return `null`.',
      '“First” means the duplicate whose second occurrence appears earliest in the list.',
    ],
    constraints: [
      '1 <= isbns.length <= 200,000',
      'Each ISBN is a non-empty string of digits and hyphens, at most 20 characters long.',
      'Aim for average O(n) time and O(n) extra space.',
      'Return null when no ISBN repeats.',
    ],
    examples: [
      {
        input: 'isbns = ["978-1", "978-2", "978-1", "978-3", "978-2"]',
        output: '"978-1"',
        explanation: 'The second 978-1 appears before the second 978-2, so it is the first duplicate.',
      },
      {
        input: 'isbns = ["111", "222", "333"]',
        output: 'null',
        explanation: 'Every ISBN is unique.',
      },
      {
        input: 'isbns = ["0-306", "0-306"]',
        output: '"0-306"',
        explanation: 'The only ISBN already seen when it appears again is 0-306.',
      },
    ],
    hints: [
      {
        level: 1,
        title: 'Look for what you have already met',
        body: 'As you walk the list once, ask: have I seen this ISBN before? You need a way to answer that question quickly.',
      },
      {
        level: 2,
        title: 'Trade a little memory for time',
        body: 'A hash set gives near-constant membership checks. When you meet an ISBN that is already in the set, you have found the first duplicate. What should you do when it is not there yet?',
      },
      {
        level: 3,
        title: 'One pass, one set',
        body: 'Create an empty set. Iterate through the array in order. If the current value is in the set, return it immediately. Otherwise add it and continue. Return null after the loop.',
      },
    ],
    concepts: [
      { name: 'Hashing', note: 'A hash set stores seen values and answers “have I met this?” in average O(1).' },
      { name: 'Arrays', note: 'Order matters here. You must stop at the first repeated value, not any repeated value.' },
    ],
    solutionApproach: [
      'Keep an empty hash set called `seen`.',
      'Scan the ISBNs from left to right. If an ISBN is already in `seen`, return it immediately.',
      'Otherwise add it to `seen`. If the loop ends, every ISBN was unique, so return null.',
    ],
    solutionCode: {
      python: `def first_duplicate(isbns: list[str]) -> str | None:
    seen: set[str] = set()
    for isbn in isbns:
        if isbn in seen:
            return isbn
        seen.add(isbn)
    return None`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

string firstDuplicate(const vector<string>& isbns) {
    unordered_set<string> seen;
    for (const string& isbn : isbns) {
        if (seen.count(isbn)) return isbn;
        seen.insert(isbn);
    }
    return "";
}`,
      java: `import java.util.*;

class Solution {
    public static String firstDuplicate(String[] isbns) {
        Set<String> seen = new HashSet<>();
        for (String isbn : isbns) {
            if (!seen.add(isbn)) return isbn;
        }
        return null;
    }
}`,
    },
    starterCode: {
      c: `#include <stdio.h>
#include <string.h>

const char* first_duplicate(const char **isbns, int n) {
    /* Return NULL if every ISBN is unique. */
    return NULL;
}`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

string firstDuplicate(const vector<string>& isbns) {
    // Return "" when there is no duplicate.
    return "";
}`,
      java: `import java.util.*;

class Solution {
    public static String firstDuplicate(String[] isbns) {
        // Return null when there is no duplicate.
        return null;
    }
}`,
      python: `def first_duplicate(isbns: list[str]) -> str | None:
    # Return None when there is no duplicate.
    pass`,
    },
    testCases: [
      {
        id: 'tc-1',
        label: 'Example 1',
        input: '["978-1", "978-2", "978-1", "978-3", "978-2"]',
        expected: '"978-1"',
      },
      { id: 'tc-2', label: 'Example 2', input: '["111", "222", "333"]', expected: 'null' },
      { id: 'tc-3', label: 'Example 3', input: '["0-306", "0-306"]', expected: '"0-306"' },
    ],
  },
  {
    id: 'problem-trace-call-stack',
    slug: 'trace-the-call-stack',
    title: 'Trace the Call Stack',
    difficulty: 'Medium',
    topics: ['Recursion'],
    estimatedMinutes: 20,
    statement: [
      'Given a non-negative integer `n`, return the sum 1 + 2 + 3 + ... + n using recursion.',
      'Your function must stop at `n = 0` and return `0`. Use recursion instead of a loop or a closed-form formula.',
    ],
    constraints: [
      '0 <= n <= 10,000',
      'Solve it recursively: no loops and no n * (n + 1) / 2 shortcut.',
      'The result fits in a 32-bit signed integer.',
      'Every recursive call must move toward the base case.',
    ],
    examples: [
      {
        input: 'n = 4',
        output: '10',
        explanation: 'sum(4) = 4 + sum(3) = 4 + 3 + 2 + 1 + sum(0) = 10.',
      },
      {
        input: 'n = 0',
        output: '0',
        explanation: 'The empty sum is 0. This is the base case.',
      },
      { input: 'n = 1', output: '1', explanation: 'sum(1) = 1 + sum(0) = 1 + 0.' },
    ],
    hints: [
      {
        level: 1,
        title: 'Start at the end of the chain',
        body: 'What is the smallest input you can answer without making another recursive call? That answer is your base case.',
      },
      {
        level: 2,
        title: 'Make the problem smaller',
        body: 'For n > 0, the answer is n plus the answer for a smaller input. Which smaller input gets you one step closer to the base case?',
      },
      {
        level: 3,
        title: 'Two lines that matter',
        body: 'Use sum(n) = n + sum(n - 1) for n > 0, and return 0 when n is 0. Check that every call reduces n, or the stack will never stop growing.',
      },
    ],
    concepts: [
      { name: 'Recursion', note: 'Every recursive function needs a base case and a step that moves toward it.' },
      { name: 'Call stack', note: 'Each pending call waits for the result of the next smaller call before it can finish.' },
    ],
    solutionApproach: [
      'Write the base case first: if n is 0, return 0.',
      'Trust the recursive call: sum(n - 1) already returns the sum from 1 to n - 1.',
      'Add n to that result and return it. Each call reduces n by 1 until it reaches 0.',
    ],
    solutionCode: {
      c: `long long sum_to_n(int n) {
    if (n <= 0) return 0;
    return n + sum_to_n(n - 1);
}`,
      cpp: `long long sumToN(int n) {
    if (n <= 0) return 0;
    return n + sumToN(n - 1);
}`,
      java: `class Solution {
    public static long sumToN(int n) {
        if (n <= 0) return 0;
        return n + sumToN(n - 1);
    }
}`,
      python: `def sum_to_n(n: int) -> int:
    if n <= 0:
        return 0
    return n + sum_to_n(n - 1)`,
    },
    starterCode: {
      c: `long long sum_to_n(int n) {
    // Base case: sum_to_n(0) == 0
    return 0;
}`,
      cpp: `long long sumToN(int n) {
    // Base case: sumToN(0) == 0
    return 0;
}`,
      java: `class Solution {
    public static long sumToN(int n) {
        // Base case: sumToN(0) == 0
        return 0;
    }
}`,
      python: `def sum_to_n(n: int) -> int:
    # Base case: sum_to_n(0) == 0
    return 0`,
    },
    testCases: [
      { id: 'tc-1', label: 'Example 1', input: 'n = 4', expected: '10' },
      { id: 'tc-2', label: 'Example 2', input: 'n = 0', expected: '0' },
      { id: 'tc-3', label: 'Example 3', input: 'n = 1', expected: '1' },
    ],
  },
  {
    id: 'problem-longest-unique-window',
    slug: 'longest-unique-window',
    title: 'Longest Unique Window',
    difficulty: 'Medium',
    topics: ['Sliding Window', 'Strings', 'Hashing'],
    estimatedMinutes: 30,
    statement: [
      'The lighthouse keeper records a long signal string. A clean signal block is a contiguous substring with no repeated characters.',
      'Given a string `s`, return the length of its longest substring that contains no repeated characters. A substring is a contiguous part of the string.',
    ],
    constraints: [
      '0 <= s.length <= 200,000',
      's consists of printable ASCII characters.',
      'Aim for O(n) time. A fresh window scan for every starting position is too slow at the upper limit.',
      'For an empty string, return 0.',
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The longest unique substrings are "abc" and "bca", both of length 3.',
      },
      { input: 's = "bbbbb"', output: '1', explanation: 'The longest unique substring is "b".' },
      {
        input: 's = "pwwkew"',
        output: '3',
        explanation: '"wke" has length 3. Note that "pwke" is a subsequence, not a substring.',
      },
    ],
    hints: [
      {
        level: 1,
        title: 'Picture a moving window',
        body: 'A substring is a contiguous window. As you extend its right edge, what makes the window invalid?',
      },
      {
        level: 2,
        title: 'Move only what you must',
        body: 'When the new character repeats inside the window, where can the left edge move so the window becomes valid again — and stays as long as possible?',
      },
      {
        level: 3,
        title: 'Remember the last position',
        body: 'Store each character’s most recent index. If you meet a character whose last index is at or after the left edge, move left to lastIndex + 1. Update the best length after each step.',
      },
    ],
    concepts: [
      { name: 'Sliding Window', note: 'Both edges move in one direction, so each character enters and leaves the window at most once.' },
      { name: 'Hashing', note: 'A map from character to last index lets you jump the left edge directly.' },
    ],
    solutionApproach: [
      'Keep a map from each character to its most recent index, plus a left pointer and a best answer.',
      'For each right index, if the character’s previous index is inside the current window, move left to that index + 1.',
      'Record the character’s new index and update best with the current window length. Return best at the end.',
    ],
    solutionCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

int longestUniqueWindow(const string& s) {
    unordered_map<char, int> lastSeen;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char ch = s[right];
        if (lastSeen.count(ch) && lastSeen[ch] >= left) {
            left = lastSeen[ch] + 1;
        }
        lastSeen[ch] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`,
      java: `import java.util.*;

class Solution {
    public static int longestUniqueWindow(String s) {
        Map<Character, Integer> lastSeen = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            Integer previous = lastSeen.get(ch);
            if (previous != null && previous >= left) {
                left = previous + 1;
            }
            lastSeen.put(ch, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
      python: `def longest_unique_window(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
    },
    starterCode: {
      c: `#include <string.h>

int longest_unique_window(const char *s) {
    /* Return 0 for an empty string. */
    return 0;
}`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

int longestUniqueWindow(const string& s) {
    return 0;
}`,
      java: `import java.util.*;

class Solution {
    public static int longestUniqueWindow(String s) {
        return 0;
    }
}`,
      python: `def longest_unique_window(s: str) -> int:
    return 0`,
    },
    testCases: [
      { id: 'tc-1', label: 'Example 1', input: 's = "abcabcbb"', expected: '3' },
      { id: 'tc-2', label: 'Example 2', input: 's = "bbbbb"', expected: '1' },
      { id: 'tc-3', label: 'Example 3', input: 's = "pwwkew"', expected: '3' },
    ],
  },
  {
    id: 'problem-pair-sum',
    slug: 'pair-sum-three-ways',
    title: 'Pair Sum, Three Ways',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hashing', 'Two Pointers'],
    estimatedMinutes: 20,
    statement: [
      'A till receives a list of item prices and a target total. Exactly one pair of different items adds up to the target.',
      'Given an integer array `nums` and an integer `target`, return the indices of the two numbers that add up to `target`. You may not use the same element twice.',
      'Try to solve it three ways: brute force, sorting with two pointers, and a hash map. Then compare which one you would ship.',
    ],
    constraints: [
      '2 <= nums.length <= 100,000',
      'Exactly one valid answer exists.',
      'You may return the indices in any order.',
      'Aim for O(n) time with a hash map for the final version.',
    ],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]', explanation: 'The two 3s are different elements, so both indices are valid.' },
    ],
    hints: [
      {
        level: 1,
        title: 'Ask a simpler question at each step',
        body: 'When you look at a number x, what other number would complete the pair? Can you check whether you have already seen it?',
      },
      {
        level: 2,
        title: 'Remember earlier values',
        body: 'A hash map from value to index stores every earlier number. For the current number, compute target - x and check the map before inserting x.',
      },
      {
        level: 3,
        title: 'One pass, one lookup',
        body: 'For each index i and value x, let need = target - x. If need is in seen, return [seen[need], i]. Otherwise set seen[x] = i. This also handles duplicate values like [3, 3] correctly.',
      },
    ],
    concepts: [
      { name: 'Arrays', note: 'Indices are the output, so keep track of where each value came from.' },
      { name: 'Hashing', note: 'A dictionary turns “is the complement here?” into one average O(1) lookup.' },
      { name: 'Two Pointers', note: 'After sorting pairs of (value, originalIndex), a left and right pointer find the target in O(n) after sorting.' },
    ],
    solutionApproach: [
      'Brute force: check every pair (i, j) with j > i. It is simple, but O(n²).',
      'Two pointers: keep each value’s original index, sort by value, then move inward from both ends until the sum matches. O(n log n) time.',
      'Hash map: scan once, store value → index, and look for target - value before inserting. O(n) time and O(n) space.',
    ],
    solutionCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
      java: `import java.util.*;

class Solution {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, value in enumerate(nums):
        need = target - value
        if need in seen:
            return [seen[need], i]
        seen[value] = i
    return []`,
    },
    starterCode: {
      c: `void two_sum(int *nums, int n, int target, int *out) {
    out[0] = -1;
    out[1] = -1;
}`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    return {};
}`,
      java: `import java.util.*;

class Solution {
    public static int[] twoSum(int[] nums, int target) {
        return new int[]{};
    }
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    return []`,
    },
    testCases: [
      { id: 'tc-1', label: 'Example 1', input: 'nums = [2, 7, 11, 15], target = 9', expected: '[0, 1]' },
      { id: 'tc-2', label: 'Example 2', input: 'nums = [3, 2, 4], target = 6', expected: '[1, 2]' },
      { id: 'tc-3', label: 'Example 3', input: 'nums = [3, 3], target = 6', expected: '[0, 1]' },
    ],
  },
]

export function findProblem(slug: string): Problem | undefined {
  return PROBLEMS.find((problem) => problem.slug === slug)
}
