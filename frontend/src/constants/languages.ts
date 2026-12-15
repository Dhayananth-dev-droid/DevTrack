import type { LanguageOption } from '../types'

export const LANGUAGES: LanguageOption[] = [
  { id: 'c', label: 'C', monacoLanguage: 'c', extension: 'c' },
  { id: 'cpp', label: 'C++', monacoLanguage: 'cpp', extension: 'cpp' },
  { id: 'java', label: 'Java', monacoLanguage: 'java', extension: 'java' },
  { id: 'python', label: 'Python', monacoLanguage: 'python', extension: 'py' },
]

export function getLanguage(id: string | null | undefined): LanguageOption {
  return LANGUAGES.find((language) => language.id === id) ?? LANGUAGES[3]
}
