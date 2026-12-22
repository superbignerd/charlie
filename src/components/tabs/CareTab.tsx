import {
  CARE_CATEGORIES,
  DIGEST_TIMES,
  GROUP_MODES,
  NO_ACK_HOURS,
  SILENCE_DAYS,
} from '../../data/initialState'
import type {
  CareItem,
  FulfillmentMode,
  GroupFactCheckMode,
  ParentProfile,
} from '../../types/charlie'

interface CareTabProps {
  parents: ParentProfile[]
  parentFilter: string
  items: CareItem[]
  expandedCareId: string | null
  onChangeParentFilter: (parentId: string) => void
  onNewCare: () => void
  onToggleCareActive: (careId: string) => void
  onToggleCareExpanded: (careId: string) => void
  onToggleCareParent: (careId: string, parentId: string) => void
  onUpdateShieldThreshold: (careId: string, amount: number) => void
  onToggleShieldWarnParent: (careId: string) => void
  onUpdatePharmacyCap: (careId: string, cap: number) => void
  onUpdatePharmacyFulfillment: (
    careId: string,
    fulfillment: FulfillmentMode,
  ) => void
  onUpdateGroupMode: (careId: string, mode: GroupFactCheckMode) => void
  onUpdateWellnessSilenceDays: (careId: string, days: number) => void
  onUpdateBookingNoAck: (careId: string, hours: number) => void
  onToggleBookingSiblingBackup: (careId: string) => void
  onUpdateDigestTime: (careId: string, deliveryTime: string) => void
  onThresholdCommit: () => void
  onDeleteCareItem: (careId: string) => void
}

function ParentAvatarStack({
  parentIds,
  parents,
}: {
  parentIds: string[]
  parents: ParentProfile[]
}) {
  const matched = parents.filter((p) => parentIds.includes(p.id))
  if (matched.length === 0) return null

  return (
    <span className="inline-flex items-center -space-x-1.5 shrink-0">
      {matched.map((p) =>
        p.avatar ? (
          <img
            key={p.id}
            src={p.avatar}
            alt={p.label}
            title={p.label}
            className="w-5 h-5 rounded-full object-cover ring-2 ring-[#F3F4F6] dark:ring-[#11141C]"
          />
        ) : (
          <span
            key={p.id}
            title={p.label}
            className="w-5 h-5 rounded-full bg-slate-500/20 text-slate-700 dark:text-slate-200 ring-2 ring-[#F3F4F6] dark:ring-[#11141C] text-[10px] font-semibold flex items-center justify-center"
          >
            {p.label[0]}
          </span>
        ),
      )}
    </span>
  )
}

export function CareTab({
  parents,
  parentFilter,
  items,
  expandedCareId,
  onChangeParentFilter,
  onNewCare,
  onToggleCareActive,
  onToggleCareExpanded,
  onToggleCareParent,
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
  onDeleteCareItem,
}: CareTabProps) {
  const showParentFilters = parents.length > 1

  const filteredItems =
    parentFilter === 'all'
      ? items
      : items.filter((item) => item.parentIds.includes(parentFilter))

  return (
    <div className="anim-enter">
      {/* Header + Dynamic Person Filters */}
      <div className="px-4 pb-2.5 border-b border-slate-900/[0.07] dark:border-white/[0.08] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="type-title text-slate-900 dark:text-white">Care</h1>
          <button
            id="new-care-btn"
            type="button"
            onClick={onNewCare}
            className="btn-tap accent-solid type-control font-semibold px-3 py-1.5 rounded-full cursor-pointer"
          >
            + New
          </button>
        </div>

        {showParentFilters && (
          <div
            role="tablist"
            aria-label="Filter care by person"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={parentFilter === 'all'}
              onClick={() => onChangeParentFilter('all')}
              className={`btn-tap shrink-0 type-control font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
                parentFilter === 'all'
                  ? 'accent-solid'
                  : 'surface-card text-slate-600 dark:text-slate-300'
              }`}
            >
              All
            </button>

            {parents.map((parent) => {
              const active = parentFilter === parent.id
              return (
                <button
                  key={parent.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeParentFilter(parent.id)}
                  className={`btn-tap shrink-0 inline-flex items-center gap-1.5 type-control font-medium pl-1.5 pr-3 py-1 rounded-full transition-colors cursor-pointer ${
                    active
                      ? 'accent-solid'
                      : 'surface-card text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {parent.avatar ? (
                    <img
                      src={parent.avatar}
                      alt=""
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-current/15 text-[10px] font-semibold flex items-center justify-center">
                      {parent.label[0]}
                    </span>
                  )}
                  <span>{parent.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Categorized Full-Bleed Care Sections */}
      {CARE_CATEGORIES.map((category) => {
        const categoryItems = filteredItems.filter(
          (item) => item.category === category.id,
        )
        if (categoryItems.length === 0) return null

        return (
          <section key={category.id}>
            <div className="px-4 pt-3 pb-1.5 bg-slate-900/[0.025] dark:bg-white/[0.02] border-b border-slate-900/[0.06] dark:border-white/[0.06]">
              <p className="type-eyebrow text-slate-500 dark:text-slate-400">
                {category.label}
              </p>
            </div>

            {categoryItems.map((item) => {
              const isOpen = expandedCareId === item.id

              return (
                <article
                  key={item.id}
                  className={`px-4 py-3.5 bg-white/60 dark:bg-[#11141C]/55 border-b border-slate-900/[0.07] dark:border-white/[0.08] transition-opacity ${
                    item.active ? '' : 'opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleCareExpanded(item.id)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <h2 className="type-heading text-slate-900 dark:text-white truncate">
                          {item.title}
                        </h2>
                        {showParentFilters && (
                          <ParentAvatarStack
                            parentIds={item.parentIds}
                            parents={parents}
                          />
                        )}
                      </div>

                      <p className="type-body text-slate-600 dark:text-slate-300 mt-1">
                        {item.summary}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.chips.map((chip) => (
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
                      aria-checked={item.active}
                      aria-label={`Toggle ${item.title}`}
                      onClick={() => onToggleCareActive(item.id)}
                      className={`btn-tap shrink-0 mt-0.5 w-10 h-6 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                        item.active
                          ? 'status-ok-bg justify-end'
                          : 'bg-slate-400/35 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] anim-enter space-y-3">
                      {showParentFilters && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="type-meta text-slate-500 dark:text-slate-400">
                            Applies to
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {parents.map((parent) => {
                              const selected = item.parentIds.includes(
                                parent.id,
                              )
                              return (
                                <button
                                  key={parent.id}
                                  type="button"
                                  onClick={() =>
                                    onToggleCareParent(item.id, parent.id)
                                  }
                                  className={`btn-tap inline-flex items-center gap-1.5 type-control font-semibold pl-1.5 pr-2.5 py-1 rounded-lg cursor-pointer ${
                                    selected
                                      ? 'accent-solid'
                                      : 'surface-card text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {parent.avatar && (
                                    <img
                                      src={parent.avatar}
                                      alt=""
                                      className="w-3.5 h-3.5 rounded-full object-cover"
                                    />
                                  )}
                                  <span>{parent.label}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {item.type === 'shield' && (
                        <>
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="type-meta text-slate-500 dark:text-slate-400">
                                Card alert threshold
                              </span>
                              <span className="type-control font-semibold accent-text tabular-nums">
                                ${item.alertThreshold ?? 50}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={25}
                              max={200}
                              step={25}
                              value={item.alertThreshold ?? 50}
                              onChange={(e) =>
                                onUpdateShieldThreshold(
                                  item.id,
                                  Number(e.target.value),
                                )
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
                              Warn in WeChat first
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleShieldWarnParent(item.id)}
                              className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                item.warnParent
                                  ? 'bg-[#4E9A81]/15 status-ok-text'
                                  : 'surface-card text-slate-500'
                              }`}
                            >
                              {item.warnParent ? 'On' : 'Off'}
                            </button>
                          </div>
                        </>
                      )}

                      {item.type === 'pharmacy' && (
                        <>
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="type-meta text-slate-500 dark:text-slate-400">
                                Auto-approve copay cap
                              </span>
                              <span className="type-control font-semibold accent-text tabular-nums">
                                ${item.copayCap ?? 25}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={10}
                              max={75}
                              step={5}
                              value={item.copayCap ?? 25}
                              onChange={(e) =>
                                onUpdatePharmacyCap(
                                  item.id,
                                  Number(e.target.value),
                                )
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
                                      onUpdatePharmacyFulfillment(item.id, mode)
                                    }
                                    className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                      item.fulfillment === mode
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
                        </>
                      )}

                      {item.type === 'group' && (
                        <div>
                          <p className="type-meta text-slate-500 dark:text-slate-400 mb-2">
                            Fact-check sensitivity
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {GROUP_MODES.map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => onUpdateGroupMode(item.id, mode)}
                                className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                  item.groupMode === mode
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

                      {item.type === 'wellness' && (
                        <div className="flex items-center justify-between">
                          <span className="type-meta text-slate-500 dark:text-slate-400">
                            Flag early if quiet for
                          </span>
                          <div className="flex gap-1.5">
                            {SILENCE_DAYS.map((days) => (
                              <button
                                key={days}
                                type="button"
                                onClick={() =>
                                  onUpdateWellnessSilenceDays(item.id, days)
                                }
                                className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                                  item.silenceDays === days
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

                      {item.type === 'booking' && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="type-meta text-slate-500 dark:text-slate-400">
                              Escalate if no reply after
                            </span>
                            <div className="flex gap-1.5">
                              {NO_ACK_HOURS.map((hours) => (
                                <button
                                  key={hours}
                                  type="button"
                                  onClick={() =>
                                    onUpdateBookingNoAck(item.id, hours)
                                  }
                                  className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                                    item.noAckHours === hours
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
                              onClick={() =>
                                onToggleBookingSiblingBackup(item.id)
                              }
                              className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                item.siblingBackup
                                  ? 'bg-[#4E9A81]/15 status-ok-text'
                                  : 'surface-card text-slate-500'
                              }`}
                            >
                              {item.siblingBackup ? 'On' : 'Off'}
                            </button>
                          </div>
                        </>
                      )}

                      {item.type === 'digest' && (
                        <div>
                          <p className="type-meta text-slate-500 dark:text-slate-400 mb-2">
                            Daily delivery time
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {DIGEST_TIMES.map((time) => (
                              <button
                                key={time}
                                type="button"
                                onClick={() =>
                                  onUpdateDigestTime(item.id, time)
                                }
                                className={`btn-tap type-control font-semibold px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                                  item.deliveryTime === time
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

                      {item.type === 'custom' && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => onDeleteCareItem(item.id)}
                            className="btn-tap type-control font-semibold text-rose-500 cursor-pointer"
                          >
                            Remove from Care
                          </button>
                        </div>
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
