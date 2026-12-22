import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildRuleProposal,
  INITIAL_ACCOUNTS,
  INITIAL_COMPLETED,
  INITIAL_MESSAGES,
  INITIAL_NEEDS_YOU,
  INITIAL_RULES,
} from '../data/initialState'
import type {
  ActivityFilter,
  ChatMessage,
  CompletedItem,
  ConnectedAccount,
  FulfillmentMode,
  GroupFactCheckMode,
  NeedItem,
  ProposedRulePayload,
  RuleItem,
  TabId,
} from '../types/charlie'

export function useCharlieState() {
  const [activeTab, setActiveTab] = useState<TabId>('chat')
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all')
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(true)

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [needsYou, setNeedsYou] = useState<NeedItem[]>(INITIAL_NEEDS_YOU)
  const [completed, setCompleted] = useState<CompletedItem[]>(INITIAL_COMPLETED)
  const [rules, setRules] = useState<RuleItem[]>(INITIAL_RULES)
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
      chip = 'DONE',
      reconnectGoogle = false,
      suggestRule?: ProposedRulePayload,
    ) => {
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

      setCompleted((prev) => [
        {
          id: `c-${Date.now()}`,
          chip,
          title: resultText,
          meta: 'Resolved via Charlie',
          time: 'JUST NOW',
          suggestedRule: suggestRule,
          suggestedRuleSaved: false,
        },
        ...prev,
      ])

      showToast(resultText)
    },
    [showToast],
  )

  const saveCompletedSuggestedRule = useCallback(
    (completedId: string) => {
      const target = completed.find((c) => c.id === completedId)
      if (!target?.suggestedRule || target.suggestedRuleSaved) return

      setCompleted((prev) =>
        prev.map((c) =>
          c.id === completedId ? { ...c, suggestedRuleSaved: true } : c,
        ),
      )

      setRules((prev) => [
        {
          id: `r-${Date.now()}`,
          type: 'custom',
          title: target.suggestedRule!.title,
          summary: target.suggestedRule!.summary,
          chips: target.suggestedRule!.chips,
          active: true,
        },
        ...prev,
      ])

      showToast(`Saved "${target.suggestedRule.title}"`)
    },
    [completed, showToast],
  )

  const sendUserMessage = useCallback((rawText: string) => {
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
      const rule = buildRuleProposal(clean)
      setMessages((prev) => [
        ...prev,
        {
          id: `m-prop-${Date.now()}`,
          sender: 'charlie',
          type: 'rule-proposal',
          saved: false,
          rule,
          time: 'NOW',
        },
      ])
    }, 260)
  }, [])

  const updateProposedRuleSummary = useCallback(
    (messageId: string, nextSummary: string) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.type === 'rule-proposal'
            ? { ...m, rule: { ...m.rule, summary: nextSummary } }
            : m,
        ),
      )
    },
    [],
  )

  const saveProposedRule = useCallback(
    (messageId: string) => {
      const target = messages.find(
        (m) => m.id === messageId && m.type === 'rule-proposal',
      )
      if (!target || target.type !== 'rule-proposal' || target.saved) return

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.type === 'rule-proposal'
            ? { ...m, saved: true }
            : m,
        ),
      )

      setRules((prev) => [
        {
          id: `r-${Date.now()}`,
          type: 'custom',
          title: target.rule.title,
          summary: target.rule.summary,
          chips: target.rule.chips,
          active: true,
        },
        ...prev,
      ])

      showToast(`Saved "${target.rule.title}"`)
    },
    [messages, showToast],
  )

  const toggleRuleActive = useCallback(
    (ruleId: string) => {
      const rule = rules.find((r) => r.id === ruleId)
      if (!rule) return
      const nextActive = !rule.active
      setRules((prev) =>
        prev.map((r) => (r.id === ruleId ? { ...r, active: nextActive } : r)),
      )
      showToast(`${rule.title} ${nextActive ? 'active' : 'paused'}`)
    },
    [rules, showToast],
  )

  const toggleRuleExpanded = useCallback((ruleId: string) => {
    setExpandedRuleId((prev) => (prev === ruleId ? null : ruleId))
  }, [])

  const updateShieldThreshold = useCallback((ruleId: string, amount: number) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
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
    (ruleId: string) => {
      const rule = rules.find((r) => r.id === ruleId)
      if (!rule) return
      const nextWarn = !rule.warnParent
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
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
    [rules, showToast],
  )

  const updatePharmacyCap = useCallback((ruleId: string, cap: number) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? {
              ...r,
              copayCap: cap,
              chips: [
                'CVS + Clinic Email',
                'Ask Mom',
                `Cap $${cap} · ${r.fulfillment ?? 'Delivery'}`,
              ],
            }
          : r,
      ),
    )
  }, [])

  const updatePharmacyFulfillment = useCallback(
    (ruleId: string, fulfillment: FulfillmentMode) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
            ? {
                ...r,
                fulfillment,
                chips: [
                  'CVS + Clinic Email',
                  'Ask Mom',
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
    (ruleId: string, groupMode: GroupFactCheckMode) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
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
    (ruleId: string, silenceDays: number) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
            ? {
                ...r,
                silenceDays,
                chips: ['Sun 6:00 PM', `Silence > ${silenceDays}d`, 'Summary Only'],
              }
            : r,
        ),
      )
      showToast(`Drift alert set to ${silenceDays} days`)
    },
    [showToast],
  )

  const updateBookingNoAck = useCallback(
    (ruleId: string, noAckHours: number) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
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
    (ruleId: string) => {
      const rule = rules.find((r) => r.id === ruleId)
      if (!rule) return
      const nextBackup = !rule.siblingBackup
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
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
    [rules, showToast],
  )

  const updateRuleDigestTime = useCallback(
    (ruleId: string, deliveryTime: string) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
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
    showToast('Guardrail updated')
  }, [showToast])

  const deleteRule = useCallback(
    (ruleId: string) => {
      setRules((prev) => prev.filter((r) => r.id !== ruleId))
      setExpandedRuleId((prev) => (prev === ruleId ? null : prev))
      showToast('Rule removed')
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
          setCompleted((prev) => [
            {
              id: `c-${Date.now()}`,
              chip: 'SYNCED',
              title: 'Reconnected Google Calendar',
              meta: 'Updated via Settings',
              time: 'JUST NOW',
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
                title: 'Google Calendar token expired',
                chip: 'OAUTH',
                time: 'NOW',
                body: 'Refresh grant expired. Conflict checks and morning reminders are paused.',
                actions: [
                  {
                    label: 'Reconnect',
                    primary: true,
                    result: 'Reconnected Google Calendar',
                    chip: 'SYNCED',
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
    activityFilter,
    setActivityFilter,
    expandedRuleId,
    darkMode,
    setDarkMode,
    messages,
    needsYou,
    completed,
    rules,
    accounts,
    hasDisconnectedAccount,
    toastMessage,
    toastVisible,
    resolveNeed,
    saveCompletedSuggestedRule,
    sendUserMessage,
    updateProposedRuleSummary,
    saveProposedRule,
    toggleRuleActive,
    toggleRuleExpanded,
    updateShieldThreshold,
    toggleShieldWarnParent,
    updatePharmacyCap,
    updatePharmacyFulfillment,
    updateGroupMode,
    updateWellnessSilenceDays,
    updateBookingNoAck,
    toggleBookingSiblingBackup,
    updateRuleDigestTime,
    notifyThresholdSaved,
    deleteRule,
    toggleAccount,
  }
}
