import type { ReactNode } from 'react'
import { SignalBarsIcon } from './Icons'

interface PhoneFrameProps {
  children: ReactNode
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="stage-aurora" aria-hidden="true" />

      {/* Quiet Desktop Label */}
      <div className="relative z-10 hidden sm:flex items-center gap-2 mb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
        <span className="w-1.5 h-1.5 rounded-full bg-[#3A4B6E] dark:bg-[#6E85B2]" />
        <span>Charlie · Aurora Control Room</span>
      </div>

      {/* Realistic iPhone 16 Pro Frame */}
      <div className="phone-bezel relative z-10 w-full max-w-[396px] h-[min(852px,94vh)] rounded-[50px] p-[10px] flex flex-col select-none">
        {/* Hardware side buttons */}
        <div className="hidden sm:block absolute -left-[2.5px] top-[122px] w-[2.5px] h-7 bg-[#32353D] rounded-l-sm" />
        <div className="hidden sm:block absolute -left-[2.5px] top-[170px] w-[2.5px] h-11 bg-[#32353D] rounded-l-sm" />
        <div className="hidden sm:block absolute -left-[2.5px] top-[226px] w-[2.5px] h-11 bg-[#32353D] rounded-l-sm" />
        <div className="hidden sm:block absolute -right-[2.5px] top-[188px] w-[2.5px] h-16 bg-[#32353D] rounded-r-sm" />

        {/* App Viewport */}
        <div className="relative w-full h-full bg-[#F3F4F6] dark:bg-[#0B0D12] rounded-[40px] overflow-hidden flex flex-col select-text transition-colors duration-300">
          {/* Drifting Aurora Mesh Orbs */}
          <div className="aurora-layer" aria-hidden="true">
            <div className="aurora-orb orb-cobalt" />
            <div className="aurora-orb orb-violet" />
            <div className="aurora-orb orb-magenta" />
          </div>

          {/* iOS Status Bar + Dynamic Island */}
          <div className="relative z-20 shrink-0 h-11 px-7 pt-2 flex items-center justify-between select-none">
            <span className="font-mono text-[12px] font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              9:41
            </span>
            <div className="w-[104px] h-[26px] bg-black rounded-full flex items-center justify-end pr-2.5 ring-1 ring-white/10">
              <div className="w-2.5 h-2.5 rounded-full bg-[#15171D] ring-1 ring-white/10" />
            </div>
            <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100">
              <SignalBarsIcon />
              <div className="w-[20px] h-[10px] rounded-[2.5px] border border-current/50 p-[1.5px] flex items-center">
                <div className="w-full h-full bg-current rounded-[1px]" />
              </div>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
