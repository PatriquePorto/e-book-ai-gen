import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import type { FaqItem } from '../../../data/faq'
import { cn } from '../../../lib/cn'
import { EASE_OUT } from '../animations/motionVariants'

export default function Accordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)

  return (
    <div className="border-t border-white/[0.07]">
      {items.map((item, index) => {
        const open = openId === item.id
        return (
          <div key={item.id} className="border-b border-white/[0.07]">
            <h3>
              <button
                type="button"
                id={`faq-trigger-${item.id}`}
                aria-expanded={open}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className="group flex w-full items-start gap-4 py-5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iris-400 focus-visible:ring-offset-4 focus-visible:ring-offset-night-900 sm:gap-6"
              >
                <span className="mt-0.5 font-mono text-[9px] text-mist-700 transition-colors group-hover:text-iris-300">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={cn(
                    'flex-1 text-[14px] font-medium leading-[1.45] tracking-[-0.02em] transition-colors duration-200 sm:text-[15px]',
                    open ? 'text-mist-50' : 'text-mist-300 group-hover:text-mist-100',
                  )}
                >
                  {item.question}
                </span>
                <span
                  className={cn(
                    'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-all duration-300',
                    open
                      ? 'rotate-45 border-iris-400/40 bg-iris-500/15 text-iris-200'
                      : 'border-white/10 bg-white/[0.025] text-mist-500 group-hover:border-white/20 group-hover:text-mist-200',
                  )}
                  aria-hidden="true"
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  key="content"
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${item.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.38, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[620px] pb-6 pl-8 pr-10 text-[12.5px] leading-[1.75] text-mist-500 sm:pl-10 sm:text-[13px]">
                    {item.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
