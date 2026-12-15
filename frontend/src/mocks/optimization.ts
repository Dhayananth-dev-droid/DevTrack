import type { OptimizationCase } from '../types'

export const OPTIMIZATION_CASES: OptimizationCase[] = [
  {
    id: 'opt-pair-sum',
    title: 'Pair Sum: nested loops to one pass',
    problemSlug: 'pair-sum-three-ways',
    prompt:
      'Given an array of prices and a target total, return the indices of the two items that add up to the target. Compare the brute-force baseline with the hash-map approach.',
    inputScaleLabel: 'n = 10,000 prices',
    inputScaleValue: 10_000,
    bottleneck: 'The baseline re-scans earlier values for every new item. Work grows with n².',
    keyInsight:
      'Instead of asking “which earlier number completes this one?” with another loop, store every earlier number in a hash map and ask once.',
    benchmarkNote:
      'Measured runtime and memory will come from Judge0 CE later. The comparison below uses operation counts derived from the algorithm, not timings.',
    baseline: {
      id: 'baseline',
      name: 'Brute force',
      tag: 'Baseline',
      timeComplexity: 'O(n²)',
      timeExplanation:
        'For each index i, the inner loop checks all later indices j. In the worst case that is n(n − 1)/2 pair checks, so doubling n roughly quadruples the work.',
      spaceComplexity: 'O(1)',
      spaceExplanation: 'Only a few loop variables are stored, so extra memory does not grow with the input.',
      whenToUse: 'Small inputs or a quick correctness baseline when you want to test your understanding.',
      tradeoffs: 'Simple to write, but slow on large inputs. At n = 10,000 it checks about 49,995,000 pairs.',
      language: 'python',
      illustrativeOperations: 49_995_000,
      passedTests: 'Demo note: covers all 3 sample cases',
      summary: 'Check every pair with two nested loops and return the first match.',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
    },
    optimized: {
      id: 'optimized',
      name: 'Hash map, one pass',
      tag: 'Optimal',
      timeComplexity: 'O(n)',
      timeExplanation:
        'The array is scanned once. Each step does one average O(1) map lookup and one insertion, so total work grows linearly with n.',
      spaceComplexity: 'O(n)',
      spaceExplanation: 'In the worst case, every earlier value is stored in the map before the pair is found.',
      whenToUse: 'The general choice when the array is unsorted and you need the original indices.',
      tradeoffs: 'Faster time at the cost of extra memory. At n = 10,000 the loop runs at most 10,000 times.',
      language: 'python',
      illustrativeOperations: 10_000,
      passedTests: 'Demo note: covers all 3 sample cases',
      summary: 'Store each seen value and its index. Look for target − value before inserting the current value.',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, value in enumerate(nums):
        need = target - value
        if need in seen:
            return [seen[need], i]
        seen[value] = i
    return []`,
    },
  },
  {
    id: 'opt-longest-window',
    title: 'Longest Unique Window: rebuild vs slide',
    problemSlug: 'longest-unique-window',
    prompt:
      'Given a string, return the length of its longest substring without repeated characters. Compare rebuilding a window from every start with sliding one window through the string.',
    inputScaleLabel: 'n = 20,000 characters',
    inputScaleValue: 20_000,
    bottleneck: 'The baseline throws away everything it learned about a window when the window becomes invalid.',
    keyInsight:
      'When a window breaks, do not restart from the next character. Move the left edge just past the previous copy of the character you just met.',
    benchmarkNote:
      'Measured runtime and memory will come from Judge0 CE later. The comparison below uses operation counts derived from the algorithm, not timings.',
    baseline: {
      id: 'baseline',
      name: 'Fresh set for every start',
      tag: 'Baseline',
      timeComplexity: 'O(n²)',
      timeExplanation:
        'For each starting index, extend a new window to the right until a character repeats. In a string with all unique characters, the first window scans n characters, the next scans n − 1, and so on.',
      spaceComplexity: 'O(n)',
      spaceExplanation: 'Each fresh set can hold up to n characters before a repeat is found.',
      whenToUse: 'Only for very small strings, or as a first version to check your understanding of “substring”.',
      tradeoffs: 'Easy to reason about, but it repeats most comparisons. At n = 20,000 the worst case checks about 200 million characters.',
      language: 'python',
      illustrativeOperations: 200_010_000,
      passedTests: 'Demo note: covers all 3 sample cases',
      summary: 'For every start index, grow a new set until a repeat appears. Track the largest set size.',
      code: `def longest_unique_window(s: str) -> int:
    best = 0
    for start in range(len(s)):
        seen = set()
        for end in range(start, len(s)):
            if s[end] in seen:
                break
            seen.add(s[end])
            best = max(best, len(seen))
    return best`,
    },
    optimized: {
      id: 'optimized',
      name: 'Sliding window + last-seen map',
      tag: 'Optimal',
      timeComplexity: 'O(n)',
      timeExplanation:
        'The right edge visits each character once. The left edge only moves forward, so each character leaves the window at most once.',
      spaceComplexity: 'O(min(n, k))',
      spaceExplanation: 'The map stores the most recent index of each distinct character. For ASCII input this is effectively constant space.',
      whenToUse: 'Long strings, streaming-style scans, and any problem that asks about a contiguous subarray or substring.',
      tradeoffs: 'A little more index bookkeeping, but each character is processed a constant number of times.',
      language: 'python',
      illustrativeOperations: 20_000,
      passedTests: 'Demo note: covers all 3 sample cases',
      summary: 'Remember the last index of each character. Jump the left edge past a repeat only when it is inside the window.',
      code: `def longest_unique_window(s: str) -> int:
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
  },
]
