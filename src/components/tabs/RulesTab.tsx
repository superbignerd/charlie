import {
  DIGEST_TIMES,
  GROUP_MODES,
  NO_ACK_HOURS,
  SILENCE_DAYS,
} from '../../data/initialState'
import type {
  FulfillmentMode,
  GroupFactCheckMode,
  RuleItem,
} from '../../types/charlie'

interface RulesTabProps {
  rules: RuleItem[]
  expandedRuleId: string | null
  onNewRule: () => void
  onToggleRuleActive: (ruleId: string) => void
  onToggleRuleExpanded: (ruleId: string) => void
  onUpdateShieldThreshold: (ruleId: string, amount: number) => void
  onToggleShieldWarnParent: (ruleId: string) => void
  onUpdatePharmacyCap: (ruleId: string, cap: number) => void
  onUpdatePharmacyFulfillment: (
    ruleId: string,
    fulfillment: FulfillmentMode,
  ) => void
  onUpdateGroupMode: (ruleId: string, mode: GroupFactCheckMode) => void
  onUpdateWellnessSilenceDays: (ruleId: string, days: number) => void
  onUpdateBookingNoAck: (ruleId: string, hours: number) => void
  onToggleBookingSiblingBackup: (ruleId: string) => void
  onUpdateDigestTime: (ruleId: string, deliveryTime: string) => void
  onThresholdCommit: () => void
  onDeleteRule: (ruleId: string) => void
}

export function RulesTab({
  rules,
  expandedRuleId,
  onNewRule,
  onToggleRuleActive,
  onToggleRuleExpanded,
  onUpdateShieldThreshold,
  onToggleShieldWarnParent,
  onUpdatePharmacyCap,
  onUpdatePharmacyFulfillment,
  onUpdateGroupMode,
  onUpdateWellnessSilenceDays,
  onUpdateBookingNoAck,
  onToggleBookingSiblingBackup,
  onUpdateDigestTime,
  onThresholdCommit,
  onDeleteRule,
}: RulesTabProps) {
  return (
    <div className="anim-enter space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5 pb-1">
        <h1 className="type-title text-slate-900 dark:text-white">Rules</h1>
        <button
          id="new-rule-btn"
          type="button"
          onClick={onNewRule}
          className="btn-tap accent-solid type-control font-semibold px-3 py-1.5 rounded-full cursor-pointer"
        >
          + New
        </button>
      </div>

      {rules.map((rule) => {
        const isOpen = expandedRuleId === rule.id

        return (
          <article key={rule.id} className="surface-card rounded-2xl p-3.5">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleRuleExpanded(rule.id)}
                className="text-left flex-1 min-w-0 cursor-pointer"
              >
                <h3 className="type-heading text-slate-900 dark:text-white">
                  {rule.title}
                </h3>
                <p className="type-body text-slate-600 dark:text-slate-300 mt-1">
                  {rule.summary}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {rule.chips.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center type-meta font-medium text-slate-600 dark:text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-md"
                    >
                      {chip}
                    </span>
                  ))}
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

            {isOpen && rule.type === 'shield' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="type-meta text-slate-500 dark:text-slate-400">
                      Card alert threshold
                    </span>
                    <span className="type-control font-semibold accent-text tabular-nums">
                      ${rule.alertThreshold ?? 50}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={200}
                    step={25}
                    value={rule.alertThreshold ?? 50}
                    onChange={(e) =>
                      onUpdateShieldThreshold(rule.id, Number(e.target.value))
                    }
                    onMouseUp={onThresholdCommit}
                    onTouchEnd={onThresholdCommit}
                    onKeyUp={onThresholdCommit}
                    className="calm-slider w-full"
                  />
                  <div className="flex justify-between type-meta text-slate-400 mt-1">
                    <span>$25</span>
                    <span>$200</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="type-meta text-slate-500 dark:text-slate-400">
                    Warn parent in WeChat first
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleShieldWarnParent(rule.id)}
                    className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                      rule.warnParent
                        ? 'bg-[#4E9A81]/15 status-ok-text'
                        : 'surface-card text-slate-500'
                    }`}
                  >
                    {rule.warnParent ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {isOpen && rule.type === 'pharmacy' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="type-meta text-slate-500 dark:text-slate-400">
                      Auto-approve copay cap
                    </span>
                    <span className="type-control font-semibold accent-text tabular-nums">
                      ${rule.copayCap ?? 25}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={75}
                    step={5}
                    value={rule.copayCap ?? 25}
                    onChange={(e) =>
                      onUpdatePharmacyCap(rule.id, Number(e.target.value))
                    }
                    onMouseUp={onThresholdCommit}
                    onTouchEnd={onThresholdCommit}
                    onKeyUp={onThresholdCommit}
                    className="calm-slider w-full"
                  />
                  <div className="flex justify-between type-meta text-slate-400 mt-1">
                    <span>$10</span>
                    <span>$75</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="type-meta text-slate-500 dark:text-slate-400">
                    Preferred fulfillment
                  </span>
                  <div className="flex gap-1.5">
                    {(['Delivery', 'Pickup'] as FulfillmentMode[]).map(
                      (mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            onUpdatePharmacyFulfillment(rule.id, mode)
                          }
                          className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                            rule.fulfillment === mode
                              ? 'accent-solid'
                              : 'surface-card text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {mode}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
            )}

            {isOpen && rule.type === 'group' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter">
                <p className="type-meta text-slate-500 dark:text-slate-400 mb-2">
                  Fact-check sensitivity
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {GROUP_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateGroupMode(rule.id, mode)}
                      className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                        rule.groupMode === mode
                          ? 'accent-solid'
                          : 'surface-card text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isOpen && rule.type === 'wellness' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter flex items-center justify-between">
                <span className="type-meta text-slate-500 dark:text-slate-400">
                  Flag early if quiet for
                </span>
                <div className="flex gap-1.5">
                  {SILENCE_DAYS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => onUpdateWellnessSilenceDays(rule.id, days)}
                      className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                        rule.silenceDays === days
                          ? 'accent-solid'
                          : 'surface-card text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isOpen && rule.type === 'booking' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter space-y-3">
                <div className="flex items-center justify-between">
                  <span className="type-meta text-slate-500 dark:text-slate-400">
                    Escalate if no reply after
                  </span>
                  <div className="flex gap-1.5">
                    {NO_ACK_HOURS.map((hours) => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => onUpdateBookingNoAck(rule.id, hours)}
                        className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                          rule.noAckHours === hours
                            ? 'accent-solid'
                            : 'surface-card text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {hours}h
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="type-meta text-slate-500 dark:text-slate-400">
                    Offer handoff to May after 2h
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleBookingSiblingBackup(rule.id)}
                    className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                      rule.siblingBackup
                        ? 'bg-[#4E9A81]/15 status-ok-text'
                        : 'surface-card text-slate-500'
                    }`}
                  >
                    {rule.siblingBackup ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {isOpen && rule.type === 'digest' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter">
                <p className="type-meta text-slate-500 dark:text-slate-400 mb-2">
                  Daily delivery time
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DIGEST_TIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => onUpdateDigestTime(rule.id, time)}
                      className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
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

            {isOpen && rule.type === 'custom' && (
              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter flex justify-end">
                <button
                  type="button"
                  onClick={() => onDeleteRule(rule.id)}
                  className="btn-tap type-control font-semibold text-rose-500 cursor-pointer"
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
