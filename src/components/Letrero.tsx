import type { ReactNode } from 'react'

export default function Letrero({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <span className="absolute -top-4 left-8 w-2 h-6 rounded bg-[#8A5A2B]" />
      <span className="absolute -top-4 right-8 w-2 h-6 rounded bg-[#8A5A2B]" />
      <div
        className="rounded-2xl border-4 border-[#B9772F] px-6 py-4"
        style={{
          background: 'linear-gradient(180deg,#F3C47F,#E0A253)',
          boxShadow: 'inset 0 2px 0 rgba(255,255,255,.35), 0 8px 18px rgba(107,58,30,.25)',
        }}
      >
        {children}
      </div>
    </div>
  )
}