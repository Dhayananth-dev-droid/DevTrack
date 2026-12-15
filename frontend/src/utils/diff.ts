export interface LineDiff {
  removed: Set<number>
  added: Set<number>
}

/**
 * Small line-level LCS diff used by ThinkTrace's initial-vs-final comparison.
 * Removed refers to line indices in `before`; added refers to line indices in `after`.
 */
export function diffLines(before: string, after: string): LineDiff {
  const a = before.split('\n')
  const b = after.split('\n')
  const rows = a.length
  const cols = b.length
  const dp: number[][] = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0))

  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const removed = new Set<number>()
  const added = new Set<number>()
  let i = 0
  let j = 0

  while (i < rows && j < cols) {
    if (a[i] === b[j]) {
      i += 1
      j += 1
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      removed.add(i)
      i += 1
    } else {
      added.add(j)
      j += 1
    }
  }
  while (i < rows) {
    removed.add(i)
    i += 1
  }
  while (j < cols) {
    added.add(j)
    j += 1
  }

  return { removed, added }
}
