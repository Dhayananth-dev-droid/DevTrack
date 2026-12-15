import type { Language } from '../types'
import { readJson, removeStoredValue, writeJson } from './storage'

const LANGUAGE_KEY = 'devtrack_editor_language_v1'
const DRAFT_PREFIX = 'devtrack_code_draft_v1'
const VALID_LANGUAGES: Language[] = ['c', 'cpp', 'java', 'python']

export function getPreferredLanguage(): Language {
  const stored = readJson<string>(LANGUAGE_KEY, 'python')
  return VALID_LANGUAGES.includes(stored as Language) ? (stored as Language) : 'python'
}

export function setPreferredLanguage(language: Language): void {
  writeJson(LANGUAGE_KEY, language)
}

function draftKey(userId: number | null | undefined, problemId: string, language: Language): string {
  return `${DRAFT_PREFIX}:${userId ?? 'guest'}:${problemId}:${language}`
}

export function loadDraft(userId: number | null | undefined, problemId: string, language: Language): string | null {
  const stored = readJson<string | null>(draftKey(userId, problemId, language), null)
  return typeof stored === 'string' ? stored : null
}

export function saveDraft(userId: number | null | undefined, problemId: string, language: Language, code: string): void {
  writeJson(draftKey(userId, problemId, language), code)
}

export function clearDraft(userId: number | null | undefined, problemId: string, language: Language): void {
  removeStoredValue(draftKey(userId, problemId, language))
}
