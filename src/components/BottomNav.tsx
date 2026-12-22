import type { TabId } from '../types/charlie'
import { ChatIcon, ClockIcon, GearIcon, SlidersIcon } from './Icons'

interface BottomNavProps {
  activeTab: TabId
  openNeedsCount: number
  hasDisconnectedAccount: boolean
  onSelectTab: (tab: TabId) => void
}

export function BottomNav({
  activeTab,
  openNeedsCount,
  hasDisconnectedAccount,
  onSelectTab,
}: BottomNavProps) {
  const tabClass = (tab: TabId) =>
    activeTab === tab
      ? 'tab-btn btn-tap accent-solid flex flex-col items-center justify-center gap-0.5 py-2 rounded-[18px] type-meta font-semibold transition-colors cursor-pointer'
      : 'tab-btn btn-tap flex flex-col items-center justify-center gap-0.5 py-2 rounded-[18px] type-meta font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer'

  return (
    <>
      <nav
        aria-label="Primary Tabs"
        className="pointer-events-auto liquid-glass rounded-[24px] p-1"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            id="tab-chat"
            type="button"
            onClick={() => onSelectTab('chat')}
            className={tabClass('chat')}
          >
            <ChatIcon className="w-[17px] h-[17px]" />
            <span>Chat</span>
          </button>

          <button
            id="tab-rules"
            type="button"
            onClick={() => onSelectTab('rules')}
            className={tabClass('rules')}
          >
            <SlidersIcon className="w-[17px] h-[17px]" />
            <span>Rules</span>
          </button>

          <button
            id="tab-activity"
            type="button"
            onClick={() => onSelectTab('activity')}
            className={tabClass('activity')}
          >
            <span className="relative inline-flex">
              <ClockIcon className="w-[17px] h-[17px]" />
              {openNeedsCount > 0 && (
                <span
                  id="activity-badge"
                  className="tabular-nums absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full status-gate-bg text-slate-950 text-[10px] font-bold flex items-center justify-center leading-none"
                >
                  {openNeedsCount}
                </span>
              )}
            </span>
            <span>Activity</span>
          </button>

          <button
            id="tab-settings"
            type="button"
            onClick={() => onSelectTab('settings')}
            className={tabClass('settings')}
          >
            <span className="relative inline-flex">
              <GearIcon className="w-[17px] h-[17px]" />
              {hasDisconnectedAccount && (
                <span
                  id="settings-dot"
                  className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full status-gate-bg ring-2 ring-[#F3F4F6] dark:ring-[#0B0D12]"
                />
              )}
            </span>
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* Home Indicator */}
      <div className="w-28 h-1 bg-slate-900/15 dark:bg-white/25 rounded-full mx-auto mt-0.5" />
    </>
  )
}
