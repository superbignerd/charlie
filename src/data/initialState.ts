import type {
  ChatMessage,
  CompletedItem,
  ConnectedAccount,
  NeedItem,
  ProposedRulePayload,
  QuickChip,
  RuleItem,
} from '../types/charlie'

export const QUICK_CHIPS: QuickChip[] = [
  { label: 'Remind Mom on refills', prompt: 'Remind Mom on refills' },
  { label: 'Add soccer to digest', prompt: 'Add soccer schedule to digest' },
  { label: 'Digest to 6 PM', prompt: 'Change digest to 6 PM' },
]

export const DIGEST_TIMES = ['4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'] as const

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'user',
    text: "Book Dad's follow-up with Dr. Lin next week. Late morning works best.",
    time: '09:12',
  },
  {
    id: 'm2',
    sender: 'charlie',
    text: 'Checked the family calendar and sent two slots to WeChat. Dad chose Wed Dec 30 at 10:30 AM.',
    time: '09:14',
  },
  {
    id: 'm3',
    sender: 'charlie',
    type: 'escalation',
    linkedNeedId: 'dr-lin-fee',
    resolved: false,
    resolutionNote: '',
    title: 'Dr. Lin · Cancellation fee',
    body: "Dr. Lin says there's a $50 cancellation fee for Wed 10:30 AM.",
    time: '09:26',
  },
]

export const INITIAL_NEEDS_YOU: NeedItem[] = [
  {
    id: 'dr-lin-fee',
    title: 'Dr. Lin · Cancellation fee',
    chip: 'FEE GATE',
    time: '09:26',
    body: "Dr. Lin says there's a $50 cancellation fee for Wed 10:30 AM.",
    actions: [
      {
        label: 'Approve',
        primary: true,
        result: 'Approved $50 fee · Dr. Lin Dec 30',
        chip: 'CONFIRMED',
      },
      {
        label: 'Ask Me to Call',
        primary: false,
        result: 'Queued manual call to Dr. Lin',
        chip: 'CALLING',
      },
      {
        label: 'Skip',
        primary: false,
        result: 'Skipped Dr. Lin booking',
        chip: 'SKIPPED',
      },
    ],
  },
  {
    id: 'gcal-reconnect',
    title: 'Google Calendar token expired',
    chip: 'OAUTH',
    time: '08:15',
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
  {
    id: 'dad-unacked',
    title: "Dad hasn't acked T-1 reminder",
    chip: 'NO ACK · 6H',
    time: '03:40',
    body: 'Yesterday’s WeChat reminder for 10:30 AM went unacknowledged past 6 hours.',
    actions: [
      {
        label: 'Call Dad',
        primary: true,
        result: 'Queued call to Dad',
        chip: 'CALLING',
      },
      {
        label: 'Dismiss',
        primary: false,
        result: 'Dismissed T-1 reminder alert',
        chip: 'DISMISSED',
      },
    ],
  },
]

export const INITIAL_COMPLETED: CompletedItem[] = [
  {
    id: 'c1',
    chip: 'CONFIRMED',
    title: 'Confirmed Dr. Lin · Dec 30',
    meta: 'Wed 10:30 AM · Taipei timezone',
    time: '09:15',
  },
  {
    id: 'c2',
    chip: 'DIGEST',
    title: 'Sent 3 grandkids photos · 5:00 PM',
    meta: 'Daily Grandkids Digest · Parents WeChat',
    time: 'YEST 17:00',
  },
  {
    id: 'c3',
    chip: 'REFILL',
    title: 'Ordered oolong tea · $24',
    meta: 'Arriving Thu · Virtual Card ••4821',
    time: 'YEST 14:14',
  },
]

export const INITIAL_RULES: RuleItem[] = [
  {
    id: 'r-lin',
    type: 'booking',
    title: 'Dr. Lin Dentist',
    summary:
      'Propose 2–3 slots in WeChat, ask me before fees, remind Dad before the visit.',
    remindersEnabled: true,
    meta: 'FEE GATE · REMINDERS ON',
    active: true,
  },
  {
    id: 'r-digest',
    type: 'digest',
    title: 'Daily Grandkids Digest',
    summary:
      'Share up to 4 sharp family photos from the album. Skip school forms.',
    deliveryTime: '5:00 PM',
    meta: '5:00 PM DAILY · MAX 4',
    active: true,
  },
  {
    id: 'r-tea',
    type: 'refill',
    title: 'Tea Refill',
    summary:
      'Ask Dad in WeChat before reordering from the usual shop. Auto-ok within cap.',
    spendCap: 35,
    meta: 'CAP $35 · ASK DAD',
    active: true,
  },
]

export const INITIAL_ACCOUNTS: ConnectedAccount[] = [
  {
    id: 'wechat',
    name: "Parents' WeChat",
    detail: 'Managed bot · Active',
    connected: true,
  },
  {
    id: 'gcal',
    name: 'Google Calendar',
    detail: 'Token expired · Action needed',
    connected: false,
  },
  {
    id: 'photos',
    name: 'Shared Photos Album',
    detail: 'Read-only · Synced',
    connected: true,
  },
  {
    id: 'card',
    name: 'Virtual Card',
    detail: '$35 cap · ••4821',
    connected: true,
  },
]

export function buildRuleProposal(input: string): ProposedRulePayload {
  const lower = input.toLowerCase()
  let title = 'New Standing Rule'
  let meta = 'WECHAT · ASK_IF_UNSURE'

  if (lower.includes('refill') || lower.includes('mom')) {
    title = "Mom's Refill Reminder"
    meta = 'WECHAT · WEEKLY CHECK'
  } else if (lower.includes('soccer') || lower.includes('digest')) {
    title = 'Digest Update'
    meta = lower.includes('6 pm') ? '6:00 PM DAILY' : 'INCLUDE SOCCER SCHEDULE'
  }

  return { title, summary: input, meta }
}
