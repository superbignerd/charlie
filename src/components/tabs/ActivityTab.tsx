import { useState } from 'react'
import type {
  ActivityFilter,
  CompletedItem,
  NeedAction,
  NeedItem,
  ProposedRulePayload,
} from '../../types/charlie'

interface ActivityTabProps {
  filter: ActivityFilter
  needsYou: NeedItem[]
  completed: CompletedItem[]
  onChangeFilter: (filter: ActivityFilter) => void
  onResolveNeed: (
    needId: string,
    resultText: string,
    chip?: string,
    reconnectGoogle?: boolean,
    suggestRule?: ProposedRulePayload,
  ) => void
  onSaveSuggestedRule: (completedId: string) => void
}

export function ActivityTab({
  filter,
  needsYou,
  completed,
  onChangeFilter,
  onResolveNeed,
  onSaveSuggestedRule,
}: ActivityTabProps) {
  const [resolvingIds, setResolvingIds] = useState<Record<string, boolean>>({})
  const openCount = needsYou.length

  const filters: { id: ActivityFilter; label: string }[] = [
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

  return (
    <div className="anim-enter space-y-4">
      {/* Compact single-row header */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h1 className="type-title text-slate-900 dark:text-white">Activity</h1>
        <div className="liquid-glass rounded-full p-0.5 flex items-center gap-0.5">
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

      {/* Pinned Needs You or Inbox Zero */}
      {openCount > 0 ? (
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 px-0.5">
            <span className="w-1.5 h-1.5 rounded-full status-gate-bg" />
            <span className="type-eyebrow status-gate-text">
              Needs You · {openCount}
            </span>
          </div>

          {needsYou.map((item) => (
            <article
              key={item.id}
              id={`need-${item.id}`}
              className={`needs-card rounded-2xl p-3.5 ${
                resolvingIds[item.id] ? 'resolving-card' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="type-eyebrow status-gate-text">
                  {item.chip}
                </span>
                <span className="type-meta text-slate-400">{item.time}</span>
              </div>
              <h3 className="type-heading text-slate-900 dark:text-white mb-1">
                {item.title}
              </h3>
              <p className="type-body text-slate-600 dark:text-slate-300 mb-3">
                {item.body}
              </p>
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
          ))}
        </section>
      ) : (
        <div className="anim-enter surface-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full status-ok-bg" />
          <span className="type-control font-medium status-ok-text">
            Inbox zero · All caught up
          </span>
        </div>
      )}

      {/* Settled Feed */}
      {filter === 'all' && (
        <section className="space-y-2">
          <p className="type-eyebrow text-slate-500 dark:text-slate-400 px-0.5">
            Settled
          </p>
          {completed.map((item) => (
            <article key={item.id} className="surface-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`type-eyebrow ${
                    item.kind === 'wellness-digest'
                      ? 'accent-text'
                      : 'status-ok-text'
                  }`}
                >
                  {item.chip}
                </span>
                <span className="type-meta text-slate-400">{item.time}</span>
              </div>

              <p className="type-heading text-slate-900 dark:text-white">
                {item.title}
              </p>
              <p className="type-meta text-slate-500 dark:text-slate-400 mt-0.5">
                {item.meta}
              </p>

              {item.callStarter && (
                <p className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.07] type-body text-slate-700 dark:text-slate-200">
                  {item.callStarter}
                </p>
              )}

              {item.suggestedRule && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between gap-2">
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
          ))}
        </section>
      )}
    </div>
  )
}
