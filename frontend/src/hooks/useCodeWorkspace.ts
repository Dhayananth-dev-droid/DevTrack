import { useCallback, useState } from 'react'
import { LANGUAGES } from '../constants/languages'
import { getLanguage } from '../constants/languages'
import type { AppPreferences } from '../utils/preferences'
import type { Language, LanguageOption, Problem } from '../types'
import {
  clearDraft,
  getPreferredLanguage,
  loadDraft,
  saveDraft,
  setPreferredLanguage,
} from '../utils/codeDrafts'
import { getPreferences } from '../utils/preferences'

type CodeByLanguage = Record<Language, string>

function buildInitialCode(problem: Problem, userId: number | null, autoSaveDrafts: boolean): CodeByLanguage {
  const map = {} as CodeByLanguage
  LANGUAGES.forEach((language) => {
    const draft = autoSaveDrafts ? loadDraft(userId, problem.id, language.id) : null
    map[language.id] = draft ?? problem.starterCode[language.id]
  })
  return map
}

/**
 * Editor state for one problem: language selection, draft persistence per language,
 * and a reset action. Mount with key={problem.id} so switching problems starts clean.
 */
export function useCodeWorkspace(problem: Problem, userId: number | null) {
  const [preferences] = useState<AppPreferences>(() => getPreferences())
  const [languageId, setLanguageId] = useState<Language>(() => getPreferredLanguage())
  const [codeByLanguage, setCodeByLanguage] = useState<CodeByLanguage>(() =>
    buildInitialCode(problem, userId, preferences.autoSaveDrafts),
  )

  const language: LanguageOption = getLanguage(languageId)
  const code = codeByLanguage[languageId]

  const changeCode = useCallback(
    (next: string) => {
      setCodeByLanguage((previous) => ({ ...previous, [languageId]: next }))
      if (preferences.autoSaveDrafts) {
        saveDraft(userId, problem.id, languageId, next)
      }
    },
    [languageId, preferences.autoSaveDrafts, problem.id, userId],
  )

  const selectLanguage = useCallback((next: Language) => {
    setLanguageId(next)
    setPreferredLanguage(next)
  }, [])

  const resetCode = useCallback(() => {
    setCodeByLanguage((previous) => ({ ...previous, [languageId]: problem.starterCode[languageId] }))
    if (preferences.autoSaveDrafts) {
      clearDraft(userId, problem.id, languageId)
    }
  }, [languageId, preferences.autoSaveDrafts, problem.id, problem.starterCode, userId])

  return {
    preferences,
    language,
    languageId,
    code,
    changeCode,
    selectLanguage,
    resetCode,
  }
}
