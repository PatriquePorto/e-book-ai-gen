import { FileText, Sparkles } from 'lucide-react'
import type { DemoEditorProps } from './types'
import { cn } from '../../../lib/cn'

function wordCount(chapter: DemoEditorProps['activeChapter']): number {
  return chapter.paragraphs.join(' ').split(/\s+/).filter(Boolean).length
}

export default function DemoEditor({
  chapters,
  activeChapter,
  activeId,
  fontScale,
  onSelect,
  onTitleChange,
  onContentChange,
  onGenerate,
}: DemoEditorProps) {
  return (
    <div className="grid h-full min-h-0 md:grid-cols-[172px_minmax(0,1fr)]">
      <aside className="hidden min-h-0 flex-col border-r border-white/[0.06] bg-white/[0.015] md:flex">
        <div className="flex items-center justify-between px-3.5 pb-2 pt-3.5">
          <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-mist-500">
            Capítulos
          </p>
          <span className="text-[8px] text-mist-600">{chapters.length}</span>
        </div>
        <nav aria-label="Capítulos do ebook" className="min-h-0 flex-1 overflow-y-auto px-2">
          <ul className="space-y-0.5">
            {chapters.map((chapter) => {
              const active = chapter.id === activeId
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelect(chapter.id)}
                    className={cn(
                      'group flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                      active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.035]',
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-[8px]',
                        active ? 'text-iris-300' : 'text-mist-600',
                      )}
                    >
                      {chapter.number}
                    </span>
                    <span
                      className={cn(
                        'flex-1 truncate text-[9.5px]',
                        active ? 'font-medium text-mist-100' : 'text-mist-500',
                      )}
                    >
                      {chapter.title}
                    </span>
                    {active ? (
                      <span className="h-1 w-1 rounded-full bg-iris-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="border-t border-white/[0.06] p-2">
          <button
            type="button"
            onClick={onGenerate}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/12 px-2 py-2 text-[8.5px] font-medium text-mist-500 transition-colors hover:border-iris-400/40 hover:text-iris-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400"
          >
            <Sparkles className="h-2.5 w-2.5" strokeWidth={2} />
            Gerar capítulo
          </button>
        </div>
      </aside>

      <div className="flex min-h-0 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-3 py-2 md:hidden">
          <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
            {chapters.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelect(chapter.id)}
                aria-current={chapter.id === activeId ? 'page' : undefined}
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400',
                  chapter.id === activeId
                    ? 'bg-white/[0.09] text-mist-100'
                    : 'text-mist-500 hover:text-mist-200',
                )}
              >
                {chapter.number} · {chapter.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
          <div className="mx-auto max-w-[560px]">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-iris-300/80">
                <FileText className="h-2.5 w-2.5" strokeWidth={2} />
                {activeChapter.kicker}
              </p>
              <span className="flex items-center gap-1.5 text-[8px] text-mist-600">
                <span className="h-1 w-1 rounded-full bg-emerald-400/80" />
                Salvo automaticamente
              </span>
            </div>

            <input
              value={activeChapter.title}
              onChange={(event) => onTitleChange(event.target.value)}
              aria-label="Título do capítulo"
              className="mt-3 w-full border-none bg-transparent font-grotesk text-[25px] font-semibold leading-[1.12] tracking-[-0.035em] text-mist-50 outline-none placeholder:text-mist-600 focus-visible:ring-0 sm:text-[30px]"
            />

            <div className="my-4 h-px bg-gradient-to-r from-white/12 via-white/[0.05] to-transparent" />

            <label htmlFor="demo-content" className="sr-only">
              Conteúdo do capítulo
            </label>
            <textarea
              id="demo-content"
              value={activeChapter.paragraphs.join('\n\n')}
              onChange={(event) => onContentChange(event.target.value)}
              style={{ fontSize: `${fontScale}px`, lineHeight: 1.85 }}
              className="block min-h-[260px] w-full resize-none border-none bg-transparent text-mist-300 outline-none focus-visible:ring-0"
              spellCheck={false}
            />

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[8.5px] text-mist-600">
              <span>{wordCount(activeChapter)} palavras</span>
              <span className="flex items-center gap-1.5">
                <span className="hidden sm:inline">Editado agora</span>
                <span className="h-1 w-1 rounded-full bg-mist-600" />
                IA disponível
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
