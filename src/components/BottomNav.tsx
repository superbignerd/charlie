import type { TabId } from '../types/charlie'
import { ChatIcon, ClockIcon, SlidersIcon } from './Icons'

interface BottomNavProps {
  activeTab: TabId
  openNeedsCount: number
  onSelectTab: (tab: TabId) => void
}

export function BottomNav({
  activeTab,
  openNeedsCount,
  onSelectTab,
}: BottomNavProps) {
  const tabClass = (tab: TabId) =>
    activeTab === tab
      ? 'tab-btn btn-tap accent-solid flex items-center justify-center gap-1.5 py-2.5 rounded-[19px] type-control font-semibold transition-colors cursor-pointer'
      : 'tab-btn btn-tap flex items-center justify-center gap-1.5 py-2.5 rounded-[19px] type-control font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer'

  return (
    <>
      <nav
        aria-label="Primary Tabs"
        className="pointer-events-auto liquid-glass rounded-[24px] p-1 mx-2"
      >
        <div className="grid grid-cols-3 gap-1">
          <button
            id="tab-chat"
            type="button"
            onClick={() => onSelectTab('chat')}
            className={tabClass('chat')}
          >
            <ChatIcon />
            <span>Chat</span>
          </button>

          <button
            id="tab-activity"
            type="button"
            onClick={() => onSelectTab('activity')}
            className={tabClass('activity')}
          >
            <div className="relative flex items-center">
              <ClockIcon />
              {openNeedsCount > 0 && (
                <span
                  id="activity-badge"
                  className="tabular-nums absolute -top-2 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full status-gate-bg text-slate-950 text-[10px] font-bold flex items-center justify-center leading-none"
                >
                  {openNeedsCount}
                </span>
              )}
            </div>
            <span>Activity</span>
          </button>

          <button
            id="tab-rules"
            type="button"
            onClick={() => onSelectTab('rules')}
            className={tabClass('rules')}
          >
            <SlidersIcon />
            <span>Rules</span>
          </button>
        </div>
      </nav>

      {/* Home Indicator */}
      <div className="w-28 h-1 bg-slate-900/15 dark:bg-white/25 rounded-full mx-auto mt-0.5" />
    </>
  )
}
