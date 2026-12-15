import { useState } from 'react'
import Editor, { type BeforeMount } from '@monaco-editor/react'
import { Loader2 } from 'lucide-react'
import type { LanguageOption } from '../types'
import { getPreferences } from '../utils/preferences'

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: LanguageOption
  height?: number | string
  ariaLabel?: string
}

const defineTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('devtrack-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6B7280', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'A5B4FC' },
      { token: 'string', foreground: '86EFAC' },
      { token: 'number', foreground: 'FBBF24' },
      { token: 'type', foreground: '7DD3FC' },
      { token: 'type.identifier', foreground: '7DD3FC' },
      { token: 'identifier', foreground: 'E5E7EB' },
      { token: 'delimiter', foreground: '9CA3AF' },
    ],
    colors: {
      'editor.background': '#0B1020',
      'editor.foreground': '#E5E7EB',
      'editorLineNumber.foreground': '#475569',
      'editorLineNumber.activeForeground': '#A5B4FC',
      'editor.lineHighlightBackground': '#111827',
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': '#33415599',
      'editor.inactiveSelectionBackground': '#33415555',
      'editorCursor.foreground': '#818CF8',
      'editorIndentGuide.background1': '#1E293B',
      'editorIndentGuide.activeBackground1': '#475569',
      'editorWidget.background': '#111827',
      'editorWidget.border': '#263149',
      'editorSuggestWidget.background': '#111827',
      'editorSuggestWidget.border': '#263149',
      'editorSuggestWidget.selectedBackground': '#1E293B',
      'scrollbarSlider.background': '#33415580',
      'scrollbarSlider.hoverBackground': '#47556999',
      'scrollbarSlider.activeBackground': '#64748B99',
    },
  })
}

export function CodeEditor({ value, onChange, language, height = 360, ariaLabel }: CodeEditorProps) {
  const [preferences] = useState(() => getPreferences())

  return (
    <Editor
      height={height}
      language={language.monacoLanguage}
      value={value}
      onChange={(nextValue) => onChange(nextValue ?? '')}
      beforeMount={defineTheme}
      theme="devtrack-dark"
      loading={
        <div role="status" className="flex h-full min-h-[280px] items-center justify-center gap-2.5 bg-ink-900 text-sm text-gray-400">
          <Loader2 className="h-4 w-4 animate-spin text-accent-soft" aria-hidden="true" />
          Loading the code editor…
        </div>
      }
      options={{
        ariaLabel: ariaLabel ?? 'Code editor',
        fontSize: preferences.editorFontSize,
        fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        fontLigatures: true,
        lineNumbers: preferences.showLineNumbers ? 'on' : 'off',
        wordWrap: preferences.wordWrap ? 'on' : 'off',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 14, bottom: 14 },
        automaticLayout: true,
        tabSize: 4,
        insertSpaces: true,
        renderLineHighlight: 'line',
        roundedSelection: false,
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        contextmenu: false,
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8, useShadows: false },
        fixedOverflowWidgets: true,
      }}
    />
  )
}
