import type { TabId } from '../types/charlie'
import { ChatIcon, FeedIcon, GearIcon, HeartIcon } from './Icons'

interface BottomNavProps {
  activeTab: TabId
  openNeedsCount: number
  hasDisconnectedAccount: boolean
  dimmed?: boolean
  onSelectTab: (tab: TabId) => void
  onWake?: () => void
}

export function BottomNav({
  activeTab,
  openNeedsCount,
  hasDisconnectedAccount,
  dimmed = false,
  onSelectTab,
  onWake,
}: BottomNavProps) {
  const tabClass = (tab: TabId) =>
    activeTab === tab
      ? 'tab-btn btn-tap flex flex-col items-center justify-center gap-0.5 py-2 type-meta font-semibold accent-text transition-colors cursor-pointer'
      : 'tab-btn btn-tap flex flex-col items-center justify-center gap-0.5 py-2 type-meta font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer'

  return (
    <nav
      aria-label="Primary Tabs"
      onPointerDown={onWake}
      className={`pointer-events-auto liquid-glass border-x-0 border-b-0 px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-opacity duration-200 ${
        dimmed ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <div className="grid grid-cols-4 gap-1">
        <button
          id="tab-feed"
          type="button"
          onClick={() => onSelectTab('feed')}
          className={tabClass('feed')}
        >
          <span className="relative inline-flex">
            <FeedIcon className="w-[18px] h-[18px]" />
            {openNeedsCount > 0 && (
              <span
                id="feed-badge"
                className="tabular-nums absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full status-gate-bg text-slate-950 text-[10px] font-bold flex items-center justify-center leading-none"
              >
                {openNeedsCount}
              </span>
            )}
          </span>
          <span>Feed</span>
        </button>

        <button
          id="tab-care"
          type="button"
          onClick={() => onSelectTab('care')}
          className={tabClass('care')}
        >
          <HeartIcon className="w-[18px] h-[18px]" />
          <span>Care</span>
        </button>

        <button
          id="tab-chat"
          type="button"
          onClick={() => onSelectTab('chat')}
          className={tabClass('chat')}
        >
          <ChatIcon className="w-[18px] h-[18px]" />
          <span>Chat</span>
        </button>

        <button
          id="tab-settings"
          type="button"
          onClick={() => onSelectTab('settings')}
          className={tabClass('settings')}
        >
          <span className="relative inline-flex">
            <GearIcon className="w-[18px] h-[18px]" />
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
  )
}
