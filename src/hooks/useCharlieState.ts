import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildCareProposal,
  INITIAL_ACCOUNTS,
  INITIAL_CARE_ITEMS,
  INITIAL_FEED_ENTRIES,
  INITIAL_MESSAGES,
  INITIAL_NEEDS_YOU,
  INITIAL_PARENTS,
} from '../data/initialState'
import type {
  CareCategory,
  CareItem,
  ChatMessage,
  ConnectedAccount,
  FeedEntry,
  FeedFilter,
  FulfillmentMode,
  GroupFactCheckMode,
  NeedItem,
  ParentProfile,
  ProposedCarePayload,
  TabId,
} from '../types/charlie'

export function useCharlieState() {
  const [activeTab, setActiveTab] = useState<TabId>('feed')
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all')
  const [careCategoryFilter, setCareCategoryFilter] = useState<
    'all' | CareCategory
  >('all')
  const [expandedCareId, setExpandedCareId] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(true)

  const [parents] = useState<ParentProfile[]>(INITIAL_PARENTS)
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [needsYou, setNeedsYou] = useState<NeedItem[]>(INITIAL_NEEDS_YOU)
  const [feedEntries, setFeedEntries] =
    useState<FeedEntry[]>(INITIAL_FEED_ENTRIES)
  const [careItems, setCareItems] = useState<CareItem[]>(INITIAL_CARE_ITEMS)
  const [accounts, setAccounts] = useState<ConnectedAccount[]>(INITIAL_ACCOUNTS)

  const [toastMessage, setToastMessage] = useState('Saved')
  const [toastVisible, setToastVisible] = useState(false)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    setToastVisible(true)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false)
    }, 2200)
  }, [])

  const resolveNeed = useCallback(
    (
      needId: string,
      resultText: string,
      chip = 'Done',
      reconnectGoogle = false,
      suggestCare?: ProposedCarePayload,
    ) => {
      const existingNeed = needsYou.find((n) => n.id === needId)
      setNeedsYou((prev) => prev.filter((n) => n.id !== needId))

      if (reconnectGoogle) {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === 'gcal'
              ? { ...a, connected: true, detail: 'Family schedule · Synced' }
              : a,
          ),
        )
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.type === 'escalation' && m.linkedNeedId === needId
            ? { ...m, resolved: true, resolutionNote: resultText }
            : m,
        ),
      )

      setFeedEntries((prev) => [
        {
          id: `f-${Date.now()}`,
          dayGroup: 'Today',
          sortOrder: Date.now(),
          actor: existingNeed?.actor ?? 'Charlie',
          source: existingNeed?.source ?? 'Control Room',
          chip,
          title: resultText,
          meta: 'Resolved via Charlie',
          time: 'Just now',
          suggestedCare: suggestCare,
          suggestedCareSaved: false,
        },
        ...prev,
      ])

      showToast(resultText)
    },
    [needsYou, showToast],
  )

  const saveFeedSuggestedCare = useCallback(
    (entryId: string) => {
      const target = feedEntries.find((e) => e.id === entryId)
      if (!target?.suggestedCare || target.suggestedCareSaved) return

      setFeedEntries((prev) =>
        prev.map((e) =>
          e.id === entryId ? { ...e, suggestedCareSaved: true } : e,
        ),
      )

      setCareItems((prev) => [
        {
          id: `c-${Date.now()}`,
          type: 'custom',
          category: target.suggestedCare!.category,
          parentIds: target.suggestedCare!.parentIds,
          title: target.suggestedCare!.title,
          summary: target.suggestedCare!.summary,
          chips: target.suggestedCare!.chips,
          active: true,
        },
        ...prev,
      ])

      showToast(`Added "${target.suggestedCare.title}" to Care`)
    },
    [feedEntries, showToast],
  )

  const sendUserMessage = useCallback(
    (rawText: string) => {
      const clean = rawText.trim()
      if (!clean) return

      const now = Date.now()
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${now}`,
          sender: 'user',
          text: clean,
          time: 'NOW',
        },
      ])

      window.setTimeout(() => {
        const care = buildCareProposal(clean, parents)
        setMessages((prev) => [
          ...prev,
          {
            id: `m-prop-${Date.now()}`,
            sender: 'charlie',
            type: 'care-proposal',
            saved: false,
            care,
            time: 'NOW',
          },
        ])
      }, 260)
    },
    [parents],
  )

  const updateProposedCareSummary = useCallback(
    (messageId: string, nextSummary: string) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.type === 'care-proposal'
            ? { ...m, care: { ...m.care, summary: nextSummary } }
            : m,
        ),
      )
    },
    [],
  )

  const saveProposedCare = useCallback(
    (messageId: string) => {
      const target = messages.find(
        (m) => m.id === messageId && m.type === 'care-proposal',
      )
      if (!target || target.type !== 'care-proposal' || target.saved) return

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.type === 'care-proposal'
            ? { ...m, saved: true }
            : m,
        ),
      )

      setCareItems((prev) => [
        {
          id: `c-${Date.now()}`,
          type: 'custom',
          category: target.care.category,
          parentIds: target.care.parentIds,
          title: target.care.title,
          summary: target.care.summary,
          chips: target.care.chips,
          active: true,
        },
        ...prev,
      ])

      showToast(`Added "${target.care.title}" to Care`)
    },
    [messages, showToast],
  )

  const toggleCareActive = useCallback(
    (careId: string) => {
      const item = careItems.find((r) => r.id === careId)
      if (!item) return
      const nextActive = !item.active
      setCareItems((prev) =>
        prev.map((r) => (r.id === careId ? { ...r, active: nextActive } : r)),
      )
      showToast(`${item.title} ${nextActive ? 'active' : 'paused'}`)
    },
    [careItems, showToast],
  )

  const toggleCareExpanded = useCallback((careId: string) => {
    setExpandedCareId((prev) => (prev === careId ? null : careId))
  }, [])

  const toggleCareParent = useCallback(
    (careId: string, parentId: string) => {
      const item = careItems.find((r) => r.id === careId)
      if (!item) return
      const hasParent = item.parentIds.includes(parentId)
      if (hasParent && item.parentIds.length === 1) {
        showToast('At least one person must stay selected')
        return
      }
      const nextParentIds = hasParent
        ? item.parentIds.filter((id) => id !== parentId)
        : [...item.parentIds, parentId]

      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId ? { ...r, parentIds: nextParentIds } : r,
        ),
      )
      const parentLabel =
        parents.find((p) => p.id === parentId)?.label ?? 'Parent'
      showToast(
        `${hasParent ? 'Removed' : 'Added'} ${parentLabel} · ${item.title}`,
      )
    },
    [careItems, parents, showToast],
  )

  const updateShieldThreshold = useCallback((careId: string, amount: number) => {
    setCareItems((prev) =>
      prev.map((r) =>
        r.id === careId
          ? {
              ...r,
              alertThreshold: amount,
              chips: [
                'Email + Card + Groups',
                `Alert > $${amount}`,
                r.warnParent ? 'Warn Parent' : 'Alert Me Only',
              ],
            }
          : r,
      ),
    )
  }, [])

  const toggleShieldWarnParent = useCallback(
    (careId: string) => {
      const item = careItems.find((r) => r.id === careId)
      if (!item) return
      const nextWarn = !item.warnParent
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                warnParent: nextWarn,
                chips: [
                  'Email + Card + Groups',
                  `Alert > $${r.alertThreshold ?? 50}`,
                  nextWarn ? 'Warn Parent' : 'Alert Me Only',
                ],
              }
            : r,
        ),
      )
      showToast(nextWarn ? 'Parent warnings on' : 'Alerting you only')
    },
    [careItems, showToast],
  )

  const updatePharmacyCap = useCallback((careId: string, cap: number) => {
    setCareItems((prev) =>
      prev.map((r) =>
        r.id === careId
          ? {
              ...r,
              copayCap: cap,
              chips: [
                'CVS + Clinic Email',
                'Ask First',
                `Cap $${cap} · ${r.fulfillment ?? 'Delivery'}`,
              ],
            }
          : r,
      ),
    )
  }, [])

  const updatePharmacyFulfillment = useCallback(
    (careId: string, fulfillment: FulfillmentMode) => {
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                fulfillment,
                chips: [
                  'CVS + Clinic Email',
                  'Ask First',
                  `Cap $${r.copayCap ?? 25} · ${fulfillment}`,
                ],
              }
            : r,
        ),
      )
      showToast(`Refill mode: ${fulfillment}`)
    },
    [showToast],
  )

  const updateGroupMode = useCallback(
    (careId: string, groupMode: GroupFactCheckMode) => {
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                groupMode,
                chips: ['2 Group Chats', groupMode, 'No Transcripts'],
              }
            : r,
        ),
      )
      showToast(`Fact-check: ${groupMode}`)
    },
    [showToast],
  )

  const updateWellnessSilenceDays = useCallback(
    (careId: string, silenceDays: number) => {
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                silenceDays,
                chips: [
                  'Sun 6:00 PM',
                  `Silence > ${silenceDays}d`,
                  'Summary Only',
                ],
              }
            : r,
        ),
      )
      showToast(`Drift alert set to ${silenceDays} days`)
    },
    [showToast],
  )

  const updateBookingNoAck = useCallback(
    (careId: string, noAckHours: number) => {
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                noAckHours,
                chips: [
                  'Fee Gate',
                  `No Ack > ${noAckHours}h`,
                  r.siblingBackup ? 'Backup: May' : 'You Only',
                ],
              }
            : r,
        ),
      )
      showToast(`Escalation timeout: ${noAckHours}h`)
    },
    [showToast],
  )

  const toggleBookingSiblingBackup = useCallback(
    (careId: string) => {
      const item = careItems.find((r) => r.id === careId)
      if (!item) return
      const nextBackup = !item.siblingBackup
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                siblingBackup: nextBackup,
                chips: [
                  'Fee Gate',
                  `No Ack > ${r.noAckHours ?? 6}h`,
                  nextBackup ? 'Backup: May' : 'You Only',
                ],
              }
            : r,
        ),
      )
      showToast(nextBackup ? 'May backup enabled' : 'Escalating to you only')
    },
    [careItems, showToast],
  )

  const updateCareDigestTime = useCallback(
    (careId: string, deliveryTime: string) => {
      setCareItems((prev) =>
        prev.map((r) =>
          r.id === careId
            ? {
                ...r,
                deliveryTime,
                chips: ['Shared Album', `${deliveryTime} Daily`, 'Max 4 Photos'],
              }
            : r,
        ),
      )
      showToast(`Digest set to ${deliveryTime}`)
    },
    [showToast],
  )

  const notifyThresholdSaved = useCallback(() => {
    showToast('Care guardrail updated')
  }, [showToast])

  const deleteCareItem = useCallback(
    (careId: string) => {
      setCareItems((prev) => prev.filter((r) => r.id !== careId))
      setExpandedCareId((prev) => (prev === careId ? null : prev))
      showToast('Removed from Care')
    },
    [showToast],
  )

  const toggleAccount = useCallback(
    (accountId: string) => {
      const target = accounts.find((a) => a.id === accountId)
      if (!target) return
      const nextConnected = !target.connected

      if (accountId === 'gcal') {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === 'gcal'
              ? {
                  ...a,
                  connected: nextConnected,
                  detail: nextConnected
                    ? 'Family schedule · Synced'
                    : 'Token expired · Action needed',
                }
              : a,
          ),
        )

        if (nextConnected) {
          setNeedsYou((prev) => prev.filter((n) => n.id !== 'gcal-reconnect'))
          setFeedEntries((prev) => [
            {
              id: `f-${Date.now()}`,
              dayGroup: 'Today',
              sortOrder: Date.now(),
              actor: 'Charlie',
              source: 'Settings',
              chip: 'Synced',
              title: 'Reconnected Google Calendar',
              meta: 'Conflict checks and morning reminders resumed',
              time: 'Just now',
            },
            ...prev,
          ])
          showToast('Google Calendar reconnected')
        } else {
          setNeedsYou((prev) => {
            if (prev.some((n) => n.id === 'gcal-reconnect')) return prev
            return [
              {
                id: 'gcal-reconnect',
                dayGroup: 'Today',
                sortOrder: Date.now(),
                actor: 'Charlie',
                source: 'Google Calendar',
                title: 'Google Calendar token expired',
                chip: 'OAuth',
                time: 'Now',
                body: 'Refresh grant expired. Conflict checks and morning reminders are paused.',
                actions: [
                  {
                    label: 'Reconnect',
                    primary: true,
                    result: 'Reconnected Google Calendar',
                    chip: 'Synced',
                    reconnectGoogle: true,
                  },
                ],
              },
              ...prev,
            ]
          })
          showToast('Google Calendar disconnected')
        }
        return
      }

      setAccounts((prev) =>
        prev.map((a) =>
          a.id === accountId
            ? {
                ...a,
                connected: nextConnected,
                detail: nextConnected ? 'Active · Synced' : 'Disconnected',
              }
            : a,
        ),
      )
      showToast(`${target.name} ${nextConnected ? 'connected' : 'disconnected'}`)
    },
    [accounts, showToast],
  )

  const hasDisconnectedAccount = accounts.some((a) => !a.connected)

  return {
    activeTab,
    setActiveTab,
    feedFilter,
    setFeedFilter,
    careCategoryFilter,
    setCareCategoryFilter,
    expandedCareId,
    darkMode,
    setDarkMode,
    parents,
    messages,
    needsYou,
    feedEntries,
    careItems,
    accounts,
    hasDisconnectedAccount,
    toastMessage,
    toastVisible,
    resolveNeed,
    saveFeedSuggestedCare,
    sendUserMessage,
    updateProposedCareSummary,
    saveProposedCare,
    toggleCareActive,
    toggleCareExpanded,
    toggleCareParent,
    updateShieldThreshold,
    toggleShieldWarnParent,
    updatePharmacyCap,
    updatePharmacyFulfillment,
    updateGroupMode,
    updateWellnessSilenceDays,
    updateBookingNoAck,
    toggleBookingSiblingBackup,
    updateCareDigestTime,
    notifyThresholdSaved,
    deleteCareItem,
    toggleAccount,
  }
}
