import { DIGEST_TIMES } from '../../data/initialState'
import type { RuleItem } from '../../types/charlie'

interface RulesTabProps {
  rules: RuleItem[]
  expandedRuleId: string | null
  onNewRule: () => void
  onToggleRuleActive: (ruleId: string) => void
  onToggleRuleExpanded: (ruleId: string) => void
  onUpdateSpendCap: (ruleId: string, spendCap: number) => void
  onSpendCapCommit: () => void
  onUpdateDigestTime: (ruleId: string, deliveryTime: string) => void
  onToggleReminders: (ruleId: string) => void
  onDeleteRule: (ruleId: string) => void
}

export function RulesTab({
  rules,
  expandedRuleId,
  onNewRule,
  onToggleRuleActive,
  onToggleRuleExpanded,
  onUpdateSpendCap,
  onSpendCapCommit,
  onUpdateDigestTime,
  onToggleReminders,
  onDeleteRule,
}: RulesTabProps) {
  return (
    <div className="anim-enter">
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-slate-900 dark:text-white">
            Rules
          </h2>
          <p className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
            Tap a rule to edit cap or timing
          </p>
        </div>
        <button
          id="new-rule-btn"
          type="button"
          onClick={onNewRule}
          className="btn-tap accent-solid font-mono text-[10px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
        >
          + NEW
        </button>
      </div>

      {/* Rule Cards */}
      {rules.map((rule) => {
        const isOpen = expandedRuleId === rule.id

        return (
          <article key={rule.id} className="surface-card rounded-2xl p-3.5 mb-2">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleRuleExpanded(rule.id)}
                className="text-left flex-1 min-w-0 cursor-pointer"
              >
                <h3 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                  {rule.title}
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                  {rule.summary}
                </p>
                <div className="mt-2 inline-flex items-center font-mono text-[9.5px] font-medium text-slate-500 dark:text-slate-400 bg-slate-500/10 px-2 py-0.5 rounded-md">
                  {rule.meta}
                </div>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={rule.active}
                aria-label={`Toggle ${rule.title}`}
                onClick={() => onToggleRuleActive(rule.id)}
                className={`btn-tap shrink-0 mt-0.5 w-10 h-6 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                  rule.active
                    ? 'status-ok-bg justify-end'
                    : 'bg-slate-400/35 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>

            {isOpen && rule.type === 'refill' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    Auto-approve cap
                  </span>
                  <span className="font-mono text-[11.5px] font-semibold accent-text tabular-nums">
                    ${rule.spendCap ?? 35}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={rule.spendCap ?? 35}
                  onChange={(e) =>
                    onUpdateSpendCap(rule.id, Number(e.target.value))
                  }
                  onMouseUp={onSpendCapCommit}
                  onTouchEnd={onSpendCapCommit}
                  onKeyUp={onSpendCapCommit}
                  className="calm-slider w-full"
                />
                <div className="flex justify-between font-mono text-[9.5px] text-slate-400 mt-1">
                  <span>$15</span>
                  <span>$100</span>
                </div>
              </div>
            )}

            {isOpen && rule.type === 'digest' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter">
                <p className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mb-2">
                  Daily delivery time
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DIGEST_TIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => onUpdateDigestTime(rule.id, time)}
                      className={`btn-tap font-mono text-[10px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                        rule.deliveryTime === time
                          ? 'accent-solid'
                          : 'surface-card text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isOpen && rule.type === 'booking' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter flex items-center justify-between">
                <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                  7d &amp; 1d WeChat reminders
                </span>
                <button
                  type="button"
                  onClick={() => onToggleReminders(rule.id)}
                  className={`btn-tap font-mono text-[10px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                    rule.remindersEnabled
                      ? 'bg-[#4E9A81]/15 status-ok-text'
                      : 'surface-card text-slate-500'
                  }`}
                >
                  {rule.remindersEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            )}

            {isOpen && rule.type === 'custom' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter flex justify-end">
                <button
                  type="button"
                  onClick={() => onDeleteRule(rule.id)}
                  className="btn-tap font-mono text-[10px] font-semibold text-rose-500 cursor-pointer"
                >
                  Remove Rule
                </button>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
