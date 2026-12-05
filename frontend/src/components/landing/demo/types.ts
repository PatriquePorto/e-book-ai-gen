import type { AiActionId, DemoChapter, DemoTheme } from '../../../data/demo'

export type DemoTab = 'editor' | 'preview' | 'design'
export type PreviewLayout = 'spread' | 'single'

export interface DemoEditorProps {
  chapters: DemoChapter[]
  activeChapter: DemoChapter
  activeId: string
  fontScale: number
  onSelect: (id: string) => void
  onTitleChange: (value: string) => void
  onContentChange: (value: string) => void
  onGenerate: () => void
}

export interface DemoPreviewProps {
  chapter: DemoChapter
  theme: DemoTheme
  fontScale: number
  layout: PreviewLayout
}

export interface DemoDesignProps {
  theme: DemoTheme
  chapter: DemoChapter
  fontScale: number
  layout: PreviewLayout
  onThemeChange: (id: string) => void
  onFontScaleChange: (value: number) => void
  onLayoutChange: (layout: PreviewLayout) => void
  onApply: () => void
}

export interface DemoAiPanelProps {
  chapterTitle: string
  busyAction: AiActionId | null
  generating: boolean
  progress: number
  ideas: string[]
  onAction: (id: AiActionId) => void
  onGenerate: () => void
  compact?: boolean
}
