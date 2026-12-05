import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { EASE_OUT, viewportOnce } from '../animations/motionVariants'
import { cn } from '../../../lib/cn'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  once?: boolean
  amount?: number
}

export default function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  once = true,
  amount = 0.2,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={once ? viewportOnce : { ...viewportOnce, once: false, amount }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  )
}

interface SplitLinesProps {
  lines: ReactNode[]
  className?: string
  lineClassName?: string
  delay?: number
  as?: 'h1' | 'h2' | 'p' | 'div'
}

export function SplitLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  as = 'div',
}: SplitLinesProps) {
  const Tag = motion[as]

  return (
    <Tag
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.1, delayChildren: delay } },
      }}
    >
      {lines.map((line, index) => (
        <span
          key={index}
          className={cn('block overflow-hidden pb-[0.08em]', lineClassName)}
        >
          <motion.span
            className="block"
            variants={{
              hidden: { y: '115%', opacity: 0 },
              visible: {
                y: '0%',
                opacity: 1,
                transition: { duration: 0.9, ease: EASE_OUT },
              },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
