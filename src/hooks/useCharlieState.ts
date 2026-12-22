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
  NeedItem,
  RuleItem,
  TabId,
} from '../types/charlie'

export function useCharlieState() {
  const [activeTab, setActiveTab] = useState<TabId>('chat')
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all')
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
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

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => !prev)
  }, [])

  const resolveNeed = useCallback(
    (needId: string, resultText: string, chip = 'DONE', reconnectGoogle = false) => {
      setNeedsYou((prev) => prev.filter((n) => n.id !== needId))

      if (reconnectGoogle) {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === 'gcal'
              ? { ...a, connected: true, detail: 'Synced · Active' }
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
        },
        ...prev,
      ])

      showToast(resultText)
    },
    [showToast],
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
          meta: target.rule.meta,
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

  const updateRuleSpendCap = useCallback((ruleId: string, spendCap: number) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, spendCap, meta: `CAP $${spendCap} · ASK DAD` }
          : r,
      ),
    )
  }, [])

  const notifySpendCapSaved = useCallback(() => {
    showToast('Spend cap updated')
  }, [showToast])

  const updateRuleDigestTime = useCallback(
    (ruleId: string, deliveryTime: string) => {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
            ? { ...r, deliveryTime, meta: `${deliveryTime} DAILY · MAX 4` }
            : r,
        ),
      )
      showToast(`Digest set to ${deliveryTime}`)
    },
    [showToast],
  )

  const toggleRuleReminders = useCallback(
    (ruleId: string) => {
      const rule = rules.find((r) => r.id === ruleId)
      if (!rule) return
      const nextEnabled = !rule.remindersEnabled
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
            ? {
                ...r,
                remindersEnabled: nextEnabled,
                meta: `FEE GATE · REMINDERS ${nextEnabled ? 'ON' : 'OFF'}`,
              }
            : r,
        ),
      )
      showToast(`Reminders ${nextEnabled ? 'enabled' : 'muted'}`)
    },
    [rules, showToast],
  )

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
                    ? 'Synced · Active'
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
              meta: 'Updated via Account & Access',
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
    settingsOpen,
    setSettingsOpen,
    darkMode,
    toggleTheme,
    messages,
    needsYou,
    completed,
    rules,
    accounts,
    hasDisconnectedAccount,
    toastMessage,
    toastVisible,
    resolveNeed,
    sendUserMessage,
    saveProposedRule,
    toggleRuleActive,
    toggleRuleExpanded,
    updateRuleSpendCap,
    notifySpendCapSaved,
    updateRuleDigestTime,
    toggleRuleReminders,
    deleteRule,
    toggleAccount,
  }
}
