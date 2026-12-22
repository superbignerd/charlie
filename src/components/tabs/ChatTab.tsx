import type { ChatMessage } from '../../types/charlie'

interface ChatTabProps {
  messages: ChatMessage[]
  openNeedsCount: number
  onResolveNeed: (
    needId: string,
    resultText: string,
    chip?: string,
    reconnectGoogle?: boolean,
  ) => void
  onUpdateProposedRuleSummary: (messageId: string, nextSummary: string) => void
  onSaveRule: (messageId: string) => void
}

export function ChatTab({
  messages,
  openNeedsCount,
  onResolveNeed,
  onUpdateProposedRuleSummary,
  onSaveRule,
}: ChatTabProps) {
  return (
    <div className="space-y-3">
      {/* Daily Brief */}
      <article className="surface-card rounded-2xl p-3.5 anim-enter">
        <div className="flex items-center justify-between mb-1">
          <span className="type-eyebrow accent-text">Daily Brief</span>
          <span className="type-meta text-slate-400">Tue Dec 22</span>
        </div>
        <p className="type-body text-slate-600 dark:text-slate-300">
          {openNeedsCount > 0 ? (
            <>
              <span className="font-semibold status-gate-text">
                {openNeedsCount} item{openNeedsCount > 1 ? 's' : ''}
              </span>{' '}
              waiting on you. Everything else for Mom &amp; Dad is running on
              schedule.
            </>
          ) : (
            'All clear. Mom & Dad’s schedule, photo digest, and refills are on track.'
          )}
        </p>
      </article>

      {/* Message Thread */}
      {messages.map((message) => {
        if (message.sender === 'user') {
          return (
            <div key={message.id} className="flex flex-col items-end anim-enter">
              <div className="max-w-[84%] accent-solid type-body font-medium px-3.5 py-2.5 rounded-2xl rounded-br-sm">
                {message.text}
              </div>
              <span className="type-meta text-slate-400 mt-1 pr-1">
                {message.time}
              </span>
            </div>
          )
        }

        if (message.type === 'escalation') {
          return (
            <article
              key={message.id}
              className={`${
                message.resolved ? 'surface-card' : 'needs-card'
              } rounded-2xl p-3.5 anim-enter`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`type-eyebrow ${
                    message.resolved ? 'status-ok-text' : 'status-gate-text'
                  }`}
                >
                  {message.resolved ? 'Resolved' : 'Needs You · Fee Gate'}
                </span>
                <span className="type-meta text-slate-400">{message.time}</span>
              </div>
              <h3 className="type-heading text-slate-900 dark:text-white mb-1">
                {message.title}
              </h3>
              <p className="type-body text-slate-600 dark:text-slate-300 mb-3">
                {message.body}
              </p>

              {message.resolved ? (
                <div className="inline-flex items-center gap-1.5 bg-[#4E9A81]/12 status-ok-text type-meta font-medium px-2.5 py-1 rounded-lg">
                  {message.resolutionNote}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onResolveNeed(
                        message.linkedNeedId,
                        'Approved $50 fee · Dr. Lin Dec 30',
                        'CONFIRMED',
                      )
                    }
                    className="btn-tap accent-solid type-control font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onResolveNeed(
                        message.linkedNeedId,
                        'Queued manual call to Dr. Lin',
                        'CALLING',
                      )
                    }
                    className="btn-tap surface-card text-slate-700 dark:text-slate-200 type-control font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Ask Me to Call
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onResolveNeed(
                        message.linkedNeedId,
                        'Skipped Dr. Lin booking',
                        'SKIPPED',
                      )
                    }
                    className="btn-tap surface-card text-slate-600 dark:text-slate-300 type-control font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Skip
                  </button>
                </div>
              )}
            </article>
          )
        }

        if (message.type === 'rule-proposal') {
          return (
            <article
              key={message.id}
              className="surface-card rounded-2xl p-3.5 anim-enter"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="type-eyebrow accent-text">Proposed Rule</span>
                <span className="type-meta text-slate-400">{message.time}</span>
              </div>
              <h3 className="type-heading text-slate-900 dark:text-white mb-1.5">
                {message.rule.title}
              </h3>

              {message.saved ? (
                <p className="type-body text-slate-600 dark:text-slate-300 mb-3">
                  {message.rule.summary}
                </p>
              ) : (
                <textarea
                  rows={2}
                  aria-label="Edit rule summary"
                  value={message.rule.summary}
                  onChange={(e) =>
                    onUpdateProposedRuleSummary(message.id, e.target.value)
                  }
                  className="w-full resize-none bg-slate-500/8 rounded-xl px-2.5 py-2 type-body text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#6E85B2] mb-2.5"
                />
              )}

              <div className="flex flex-wrap gap-1.5 mb-3">
                {message.rule.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center type-meta font-medium text-slate-600 dark:text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-md"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.07]">
                <span className="type-meta text-slate-400">
                  {message.saved ? 'Active in Rules' : 'Tap text to edit'}
                </span>
                {message.saved ? (
                  <span className="type-eyebrow status-ok-text">Saved</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSaveRule(message.id)}
                    className="btn-tap accent-solid type-control font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Save to Rules
                  </button>
                )}
              </div>
            </article>
          )
        }

        return (
          <div key={message.id} className="flex flex-col items-start anim-enter">
            <div className="max-w-[88%] surface-card text-slate-800 dark:text-slate-100 type-body px-3.5 py-2.5 rounded-2xl rounded-bl-sm">
              {message.text}
            </div>
            <span className="type-meta text-slate-400 mt-1 pl-1">
              {message.time}
            </span>
          </div>
        )
      })}
    </div>
  )
}
