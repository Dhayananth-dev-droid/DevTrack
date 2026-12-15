import { readJson, writeJson } from './storage'

export interface AppPreferences {
  editorFontSize: number
  showLineNumbers: boolean
  wordWrap: boolean
  autoSaveDrafts: boolean
}

export const EDITOR_FONT_SIZES = [12, 13, 14, 16, 18]

export const DEFAULT_PREFERENCES: AppPreferences = {
  editorFontSize: 14,
  showLineNumbers: true,
  wordWrap: false,
  autoSaveDrafts: true,
}

const PREFERENCES_KEY = 'devtrack_preferences_v1'

export function getPreferences(): AppPreferences {
  const stored = readJson<Partial<AppPreferences>>(PREFERENCES_KEY, {})
  const merged = { ...DEFAULT_PREFERENCES, ...stored }
  if (!EDITOR_FONT_SIZES.includes(Number(merged.editorFontSize))) {
    merged.editorFontSize = DEFAULT_PREFERENCES.editorFontSize
  }
  return {
    editorFontSize: Number(merged.editorFontSize),
    showLineNumbers: Boolean(merged.showLineNumbers),
    wordWrap: Boolean(merged.wordWrap),
    autoSaveDrafts: Boolean(merged.autoSaveDrafts),
  }
}

export function savePreferences(preferences: AppPreferences): void {
  writeJson(PREFERENCES_KEY, preferences)
}
