import { useState } from 'react'
import dadAvatar from '../../assets/avatars/dad.jpg?inline'
import momAvatar from '../../assets/avatars/mom.jpg?inline'
import type {
  FeedActor,
  FeedDayGroup,
  FeedEntry,
  FeedFilter,
  NeedAction,
  NeedItem,
  ProposedRulePayload,
} from '../../types/charlie'
import { CardIcon } from '../Icons'

interface FeedTabProps {
  filter: FeedFilter
  needsYou: NeedItem[]
  entries: FeedEntry[]
  onChangeFilter: (filter: FeedFilter) => void
  onResolveNeed: (
    needId: string,
    resultText: string,
    chip?: string,
    reconnectGoogle?: boolean,
    suggestRule?: ProposedRulePayload,
  ) => void
  onSaveSuggestedRule: (entryId: string) => void
}

type UnifiedFeedItem =
  | { type: 'need'; data: NeedItem }
  | { type: 'entry'; data: FeedEntry }

const DAY_GROUPS: FeedDayGroup[] = ['Today', 'Yesterday', 'Sunday']

function ActorBadge({
  actor,
  tone = 'neutral',
}: {
  actor: FeedActor
  tone?: 'gate' | 'neutral' | 'accent'
}) {
  if (actor === 'Mom' || actor === 'Dad') {
    const src = actor === 'Mom' ? momAvatar : dadAvatar
    return (
      <img
        src={src}
        alt={actor}
        className={`shrink-0 w-8 h-8 rounded-full object-cover ${
          tone === 'gate'
            ? 'ring-2 ring-[#C9924A]/60'
            : 'ring-1 ring-slate-900/10 dark:ring-white/15'
        }`}
      />
    )
  }

  if (actor === 'Card ••4821') {
    return (
      <span
        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-[#C9924A]/18 status-gate-text ring-1 ring-[#C9924A]/30"
        aria-hidden="true"
      >
        <CardIcon className="w-4 h-4" />
      </span>
    )
  }

  if (actor === 'CVS') {
    return (
      <span
        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30 text-[10px] font-bold tracking-tight"
        aria-hidden="true"
      >
        CVS
      </span>
    )
  }

  const monogram = actor === 'Dr. Lin' ? 'DL' : 'C'

  const toneClass =
    tone === 'gate'
      ? 'bg-[#C9924A]/18 status-gate-text ring-1 ring-[#C9924A]/30'
      : 'bg-[#6E85B2]/18 accent-text ring-1 ring-[#6E85B2]/25'

  return (
    <span
      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center type-meta font-semibold tracking-tight ${toneClass}`}
      aria-hidden="true"
    >
      {monogram}
    </span>
  )
}

export function FeedTab({
  filter,
  needsYou,
  entries,
  onChangeFilter,
  onResolveNeed,
  onSaveSuggestedRule,
}: FeedTabProps) {
  const [resolvingIds, setResolvingIds] = useState<Record<string, boolean>>({})
  const openCount = needsYou.length

  const filters: { id: FeedFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'needs', label: `Needs You (${openCount})` },
  ]

  const handleActionClick = (needId: string, action: NeedAction) => {
    if (resolvingIds[needId]) return
    setResolvingIds((prev) => ({ ...prev, [needId]: true }))
    window.setTimeout(() => {
      onResolveNeed(
        needId,
        action.result,
        action.chip,
        action.reconnectGoogle,
        action.suggestRule,
      )
      setResolvingIds((prev) => {
        const next = { ...prev }
        delete next[needId]
        return next
      })
    }, 220)
  }

  const unified: UnifiedFeedItem[] =
    filter === 'needs'
      ? needsYou.map((item) => ({ type: 'need', data: item }))
      : [
          ...needsYou.map((item): UnifiedFeedItem => ({ type: 'need', data: item })),
          ...entries.map((item): UnifiedFeedItem => ({ type: 'entry', data: item })),
        ]

  return (
    <div className="anim-enter">
      {/* Stream Header */}
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          <h1 className="type-title text-slate-900 dark:text-white">Feed</h1>
          <span className="w-1.5 h-1.5 rounded-full status-ok-bg" />
        </div>

        <div className="liquid-glass rounded-full p-0.5 flex items-center gap-0.5 shrink-0">
          {filters.map((f) => {
            const active = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeFilter(f.id)}
                className={`btn-tap shrink-0 type-control font-medium px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  active ? 'accent-solid' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Empty state when filtered to Needs You with 0 open */}
      {filter === 'needs' && openCount === 0 && (
        <div className="anim-enter px-4 py-4 border-b border-slate-900/[0.07] dark:border-white/[0.08] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full status-ok-bg" />
          <span className="type-control font-medium status-ok-text">
            Inbox zero · Nothing waiting on you
          </span>
        </div>
      )}

      {/* Full-Bleed Chronological Feed Grouped by Day */}
      {DAY_GROUPS.map((day) => {
        const dayItems = unified
          .filter((item) => item.data.dayGroup === day)
          .sort((a, b) => b.data.sortOrder - a.data.sortOrder)

        if (dayItems.length === 0) return null

        return (
          <section key={day}>
            <div className="px-4 pt-3 pb-1.5 bg-slate-900/[0.025] dark:bg-white/[0.02] border-b border-slate-900/[0.06] dark:border-white/[0.06]">
              <p className="type-eyebrow text-slate-500 dark:text-slate-400">
                {day}
              </p>
            </div>

            {dayItems.map((wrapped) => {
              if (wrapped.type === 'need') {
                const item = wrapped.data
                return (
                  <article
                    key={item.id}
                    id={`need-${item.id}`}
                    className={`pl-[13px] pr-4 py-3.5 bg-[#FDF1DE] dark:bg-[#2B2114]/95 border-l-[3px] border-l-[#C9924A] border-b border-b-[#C9924A]/30 ${
                      resolvingIds[item.id] ? 'resolving-card' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <ActorBadge actor={item.actor} tone="gate" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="type-meta font-semibold text-slate-900 dark:text-white truncate">
                            {item.actor}{' '}
                            <span className="status-gate-text">
                              · {item.chip}
                            </span>
                          </span>
                          <span className="type-meta text-slate-500 dark:text-slate-400 shrink-0">
                            {item.time}
                          </span>
                        </div>
                        <p className="type-meta text-slate-500 dark:text-slate-400 truncate">
                          {item.source}
                        </p>
                      </div>
                    </div>

                    <h2 className="type-heading text-slate-900 dark:text-white mb-1">
                      {item.title}
                    </h2>
                    <p className="type-body text-slate-600 dark:text-slate-300 mb-2.5">
                      {item.body}
                    </p>

                    {item.parentQuote && (
                      <p className="type-meta font-medium text-slate-700 dark:text-slate-200 border-l-2 border-[#C9924A]/50 pl-2.5 py-0.5 mb-3">
                        {item.parentQuote}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {item.actions.map((action) => (
                        <button
                          key={action.label}
                          type="button"
                          onClick={() => handleActionClick(item.id, action)}
                          className={`need-btn btn-tap type-control font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                            action.primary
                              ? 'accent-solid'
                              : 'surface-card text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </article>
                )
              }

              const item = wrapped.data
              return (
                <article
                  key={item.id}
                  className="py-3.5 bg-white/60 dark:bg-[#11141C]/55 border-b border-slate-900/[0.07] dark:border-white/[0.08]"
                >
                  <div className="px-4 flex items-center gap-2.5 mb-2">
                    <ActorBadge
                      actor={item.actor}
                      tone={
                        item.kind === 'wellness-digest' ? 'accent' : 'neutral'
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="type-meta font-semibold text-slate-900 dark:text-white truncate">
                          {item.actor}{' '}
                          <span
                            className={
                              item.kind === 'wellness-digest'
                                ? 'accent-text'
                                : 'status-ok-text'
                            }
                          >
                            · {item.chip}
                          </span>
                        </span>
                        <span className="type-meta text-slate-400 shrink-0">
                          {item.time}
                        </span>
                      </div>
                      <p className="type-meta text-slate-500 dark:text-slate-400 truncate">
                        {item.source}
                      </p>
                    </div>
                  </div>

                  <div className="px-4">
                    <p className="type-heading text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="type-meta text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.meta}
                    </p>
                  </div>

                  {item.photos && item.photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-[2px] mt-2.5">
                      {item.photos.map((src, idx) => (
                        <img
                          key={idx}
                          src={src}
                          alt={`Shared family photo ${idx + 1}`}
                          className="w-full aspect-square object-cover bg-slate-200 dark:bg-slate-800"
                        />
                      ))}
                    </div>
                  )}

                  {item.parentQuote && (
                    <p className="mx-4 mt-2.5 type-meta font-medium text-slate-700 dark:text-slate-200 border-l-2 border-slate-400/40 pl-2.5 py-0.5">
                      {item.parentQuote}
                    </p>
                  )}

                  {item.callStarter && (
                    <p className="mx-4 mt-2.5 pt-2.5 border-t border-slate-900/[0.06] dark:border-white/[0.07] type-body text-slate-700 dark:text-slate-200">
                      {item.callStarter}
                    </p>
                  )}

                  {item.suggestedRule && (
                    <div className="mx-4 mt-2.5 pt-2.5 border-t border-slate-900/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2">
                      <span className="type-meta text-slate-500 dark:text-slate-400 truncate">
                        {item.suggestedRule.title}
                      </span>
                      {item.suggestedRuleSaved ? (
                        <span className="type-eyebrow status-ok-text shrink-0">
                          Saved
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSaveSuggestedRule(item.id)}
                          className="btn-tap accent-solid type-control font-semibold px-2.5 py-1 rounded-lg shrink-0 cursor-pointer"
                        >
                          Save as Rule
                        </button>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
