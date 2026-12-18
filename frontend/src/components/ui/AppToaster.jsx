import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react'
import { Toaster } from 'sonner'

export default function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      theme="light"
      closeButton
      offset={20}
      mobileOffset={16}
      gap={10}
      icons={{
        success: (
          <CheckCircle2
            size={16}
            strokeWidth={1.9}
            className="text-sage-700"
          />
        ),
        error: (
          <AlertCircle size={16} strokeWidth={1.9} className="text-danger" />
        ),
        info: <Info size={16} strokeWidth={1.9} className="text-primary-500" />,
        warning: (
          <AlertTriangle
            size={16}
            strokeWidth={1.9}
            className="text-warning"
          />
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            '!rounded-xl !border !border-line !bg-white !font-sans !shadow-soft',
          title:
            '!text-[13px] !font-semibold !tracking-[-0.005em] !text-ink-900',
          description: '!text-[12.5px] !leading-relaxed !text-ink-500',
          icon: '!m-0',
          closeButton:
            '!border-line !bg-white !text-ink-400 hover:!text-ink-700',
        },
        style: {
          padding: '12px 14px',
          color: '#252B3B',
        },
      }}
    />
  )
}
