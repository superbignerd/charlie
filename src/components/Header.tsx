import { GearIcon, MoonIcon, SunIcon } from './Icons'

interface HeaderProps {
  hasDisconnectedAccount: boolean
  onToggleTheme: () => void
  onOpenSettings: () => void
}

export function Header({
  hasDisconnectedAccount,
  onToggleTheme,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="relative z-20 shrink-0 px-4 pt-1 pb-2.5 flex items-center justify-between">
      <div>
        <div className="flex items-center gap-1.5">
          <h1 className="text-[19px] font-semibold tracking-[-0.03em] leading-none text-slate-900 dark:text-white">
            Charlie
          </h1>
          <span className="w-1.5 h-1.5 rounded-full status-ok-bg" />
        </div>
        <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 tracking-[0.01em]">
          Parents · WeChat
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          id="theme-toggle"
          type="button"
          onClick={onToggleTheme}
          className="btn-tap liquid-glass-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          aria-label="Toggle Light and Dark Mode"
        >
          <SunIcon className="hidden dark:block w-4 h-4" />
          <MoonIcon className="block dark:hidden w-4 h-4" />
        </button>

        <button
          id="open-settings-btn"
          type="button"
          onClick={onOpenSettings}
          className="btn-tap liquid-glass-btn relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          aria-label="Account and Access"
        >
          <GearIcon />
          {hasDisconnectedAccount && (
            <span
              id="gear-dot"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full status-gate-bg ring-2 ring-[#F3F4F6] dark:ring-[#0B0D12]"
            />
          )}
        </button>
      </div>
    </header>
  )
}
