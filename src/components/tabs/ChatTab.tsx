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
  onSaveRule: (messageId: string) => void
}

export function ChatTab({
  messages,
  openNeedsCount,
  onResolveNeed,
  onSaveRule,
}: ChatTabProps) {
  return (
    <div>
      {/* Daily Brief */}
      <div className="surface-card rounded-2xl p-3.5 mb-3.5 anim-enter">
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] accent-text">
            Daily Brief
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            TUE DEC 22
          </span>
        </div>
        <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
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
      </div>

      {/* Message Thread */}
      {messages.map((message) => {
        if (message.sender === 'user') {
          return (
            <div key={message.id} className="flex flex-col items-end mb-3 anim-enter">
              <div className="max-w-[84%] accent-solid text-[13px] font-medium leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-br-sm">
                {message.text}
              </div>
              <span className="font-mono text-[10px] text-slate-400 mt-1 pr-1 tabular-nums">
                {message.time}
              </span>
            </div>
          )
        }

        if (message.type === 'escalation') {
          return (
            <div key={message.id} className="mb-3 anim-enter">
              <div
                className={`${
                  message.resolved ? 'surface-card' : 'needs-card'
                } rounded-2xl p-3.5`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-[0.05em] ${
                      message.resolved ? 'status-ok-text' : 'status-gate-text'
                    }`}
                  >
                    {message.resolved ? 'RESOLVED' : 'NEEDS YOU · FEE GATE'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    {message.time}
                  </span>
                </div>
                <h3 className="text-[13.5px] font-semibold text-slate-900 dark:text-white mb-1">
                  {message.title}
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  {message.body}
                </p>

                {message.resolved ? (
                  <div className="inline-flex items-center gap-1.5 bg-[#4E9A81]/12 status-ok-text font-mono text-[10.5px] font-medium px-2.5 py-1 rounded-lg">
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
                      className="btn-tap accent-solid text-[11.5px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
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
                      className="btn-tap surface-card text-slate-700 dark:text-slate-200 text-[11.5px] font-medium px-3 py-1.5 rounded-lg cursor-pointer"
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
                      className="btn-tap surface-card text-slate-600 dark:text-slate-300 text-[11.5px] font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        }

        if (message.type === 'rule-proposal') {
          return (
            <div key={message.id} className="mb-3 anim-enter">
              <div className="surface-card rounded-2xl p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.05em] accent-text">
                    Proposed Rule
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    {message.time}
                  </span>
                </div>
                <h3 className="text-[13.5px] font-semibold text-slate-900 dark:text-white mb-1">
                  {message.rule.title}
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  {message.rule.summary}
                </p>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.07]">
                  <span className="font-mono text-[10px] text-slate-400 uppercase">
                    {message.rule.meta}
                  </span>
                  {message.saved ? (
                    <span className="font-mono text-[10.5px] font-semibold status-ok-text">
                      SAVED
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSaveRule(message.id)}
                      className="btn-tap accent-solid text-[11.5px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      Save to Rules
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        }

        return (
          <div key={message.id} className="flex flex-col items-start mb-3 anim-enter">
            <div className="max-w-[88%] surface-card text-slate-800 dark:text-slate-100 text-[13px] leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-bl-sm">
              {message.text}
            </div>
            <span className="font-mono text-[10px] text-slate-400 mt-1 pl-1 tabular-nums">
              {message.time}
            </span>
          </div>
        )
      })}
    </div>
  )
}
