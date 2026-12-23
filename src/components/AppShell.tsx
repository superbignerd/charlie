import type { ReactNode } from 'react'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="fixed inset-0 w-full flex justify-center overflow-hidden">
      <div className="stage-aurora" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-[440px] h-full bg-[#F3F4F6] dark:bg-[#0B0D12] sm:border-x sm:border-slate-900/[0.08] dark:sm:border-white/[0.08] overflow-hidden flex flex-col transition-colors duration-300 pt-[env(safe-area-inset-top)]">
        {/* Drifting Aurora Mesh Orbs */}
        <div className="aurora-layer" aria-hidden="true">
          <div className="aurora-orb orb-cobalt" />
          <div className="aurora-orb orb-violet" />
          <div className="aurora-orb orb-magenta" />
        </div>

        {children}
      </div>
    </div>
  )
}
