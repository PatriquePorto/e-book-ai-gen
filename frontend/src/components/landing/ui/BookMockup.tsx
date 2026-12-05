import { cn } from '../../../lib/cn'
import type { Ebook } from '../../../data/ebooks'
import EbookCover from './EbookCover'

interface BookMockupProps {
  book: Ebook
  className?: string
  coverClassName?: string
  tilt?: boolean
}

export default function BookMockup({
  book,
  className,
  coverClassName,
  tilt = true,
}: BookMockupProps) {
  return (
    <div className={cn('book-scene relative', className)}>
      <div
        className={cn(
          'relative',
          tilt ? 'book-3d' : 'preserve-3d',
        )}
        style={
          tilt
            ? undefined
            : { transform: 'rotateY(-12deg) rotateX(4deg) rotateZ(-0.6deg)' }
        }
      >
        <div className="book-3d__pages" aria-hidden="true" />
        <div className="relative aspect-[3/4.2] w-full overflow-hidden rounded-[4px] shadow-cover-deep">
          <EbookCover ebook={book} className={cn('h-full w-full', coverClassName)} />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[3.5%] bg-gradient-to-r from-black/55 via-black/10 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-[3.5%] w-px bg-white/10" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/[0.06]" />
        </div>
        <div className="book-3d__spine" aria-hidden="true" />
      </div>
      <div
        aria-hidden="true"
        className="absolute -bottom-6 left-1/2 h-8 w-[78%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-2xl"
      />
    </div>
  )
}
