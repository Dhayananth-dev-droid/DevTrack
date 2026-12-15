export function mockDelay(ms = 220): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/** Return a deep copy so callers can never change the mock source data. */
export function cloneMock<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}
