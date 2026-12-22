import bakingPhoto from '../assets/photos/baking.jpg?inline'
import bikePhoto from '../assets/photos/bike.jpg?inline'
import soccerPhoto from '../assets/photos/soccer.jpg?inline'
import type {
  ChatMessage,
  ConnectedAccount,
  FamilyMember,
  FeedEntry,
  GroupFactCheckMode,
  NeedItem,
  ProposedRulePayload,
  QuickChip,
  RuleItem,
} from '../types/charlie'

export const QUICK_CHIPS: QuickChip[] = [
  {
    label: "Watch Mom's CVS refills",
    prompt:
      "Watch Mom's CVS refill emails, ask her in WeChat first, and auto-pay up to $25",
  },
  {
    label: 'Flag Dad if quiet 2 days',
    prompt: "Flag me if Dad doesn't react to digests or reminders for 2 days",
  },
  {
    label: 'Backup rides to May',
    prompt:
      "If Dad asks for a ride and I don't reply in 2 hours, offer handoff to May",
  },
]

export const DIGEST_TIMES = ['4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'] as const
export const GROUP_MODES: GroupFactCheckMode[] = [
  'High-risk only',
  'Health + Scams',
  'Muted',
]
export const SILENCE_DAYS = [2, 3, 5] as const
export const NO_ACK_HOURS = [4, 6, 12] as const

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
    dayGroup: 'Today',
    sortOrder: 926,
    actor: 'Charlie',
    source: 'Dr. Lin Clinic · For Dad',
    title: 'Dr. Lin · $50 cancellation fee',
    chip: 'Fee Gate',
    time: '9:26 AM',
    body: 'Clinic requires a $50 cancellation fee agreement for Wed Dec 30 at 10:30 AM.',
    actions: [
      {
        label: 'Approve',
        primary: true,
        result: 'Approved $50 fee · Dr. Lin Dec 30',
        chip: 'Confirmed',
      },
      {
        label: 'Ask Me to Call',
        primary: false,
        result: 'Queued manual call to Dr. Lin',
        chip: 'Calling',
      },
      {
        label: 'Skip',
        primary: false,
        result: 'Skipped Dr. Lin booking',
        chip: 'Skipped',
      },
    ],
  },
  {
    id: 'cvs-copay',
    dayGroup: 'Yesterday',
    sortOrder: 1818,
    actor: 'Mom',
    source: 'CVS Email · WeChat',
    title: 'CVS refill copay rose $10 → $18',
    chip: 'Pharmacy',
    time: '6:18 PM',
    body: 'Translated the CVS notice in Chinese for Mom in WeChat. Above your usual copay—waiting on your OK.',
    parentQuote: 'Mom replied: "Yes, Thursday delivery"',
    actions: [
      {
        label: 'Approve $18',
        primary: true,
        result: 'Approved $18 CVS delivery · Arriving Thu',
        chip: 'Refill',
        suggestRule: {
          title: 'Auto-approve CVS up to $25',
          summary:
            'Ask Mom in WeChat to confirm delivery; auto-pay CVS refills up to $25 on Virtual Card.',
          chips: ['CVS email', 'Ask Mom', 'Cap $25'],
        },
      },
      {
        label: 'Check Insurance',
        primary: false,
        result: 'Flagged CVS copay change to review',
        chip: 'Reviewing',
      },
      {
        label: 'Skip',
        primary: false,
        result: 'Skipped CVS refill confirmation',
        chip: 'Skipped',
      },
    ],
  },
  {
    id: 'dad-unacked',
    dayGroup: 'Yesterday',
    sortOrder: 1440,
    actor: 'Charlie',
    source: 'WeChat Reminder · For Dad',
    title: 'No reply on T-1 reminder (6h)',
    chip: 'Backup',
    time: '2:40 PM',
    body: 'WeChat reminder for Wed 10:30 AM went unanswered past 6 hours.',
    actions: [
      {
        label: 'Call Dad',
        primary: true,
        result: 'Queued call to Dad',
        chip: 'Calling',
      },
      {
        label: 'Hand Off to May',
        primary: false,
        result: 'Handed off to May · Waiting on reply',
        chip: 'Handoff',
      },
      {
        label: 'Dismiss',
        primary: false,
        result: 'Dismissed T-1 reminder alert',
        chip: 'Dismissed',
      },
    ],
  },
  {
    id: 'scam-charge',
    dayGroup: 'Sunday',
    sortOrder: 1415,
    actor: 'Dad',
    source: 'Card Alert · WeChat',
    title: 'Unfamiliar $180 charge',
    chip: 'Scam Shield',
    time: '2:15 PM',
    body: 'Card alert from "TechSupport LLC" ($180). Charlie paused the card after checking in.',
    parentQuote: 'Dad replied: "No, not me"',
    actions: [
      {
        label: 'Lock Card & Call Dad',
        primary: true,
        result: 'Locked card & queued call to Dad',
        chip: 'Protected',
      },
      {
        label: 'Mark Resolved',
        primary: false,
        result: 'Dismissed $180 card alert',
        chip: 'Resolved',
      },
    ],
  },
]

export const INITIAL_FEED_ENTRIES: FeedEntry[] = [
  {
    id: 'f-lin-slot',
    dayGroup: 'Today',
    sortOrder: 914,
    actor: 'Dad',
    source: 'Calendar · WeChat',
    chip: 'Scheduled',
    title: 'Dad picked Wed Dec 30 at 10:30 AM',
    meta: 'Sent 2 open slots from family calendar · Dr. Lin follow-up',
    parentQuote: 'Dad replied: "Wednesday morning works"',
    time: '9:14 AM',
  },
  {
    id: 'f-group',
    dayGroup: 'Yesterday',
    sortOrder: 2014,
    actor: 'Charlie',
    source: 'Mahjong Group Chat · Dad',
    chip: 'Fact-Check',
    title: 'Clarified viral bitter melon rumor',
    meta: 'Replied gently in Chinese · No group transcripts stored',
    time: '8:14 PM',
  },
  {
    id: 'f-digest',
    dayGroup: 'Yesterday',
    sortOrder: 1700,
    kind: 'photo-digest',
    actor: 'Mom',
    source: 'Shared Album · WeChat',
    chip: 'Photo Digest',
    title: 'Sent 3 grandkids photos to Parents WeChat',
    meta: 'Daily 5:00 PM digest · Skipped 2 school flyers',
    photos: [soccerPhoto, bakingPhoto, bikePhoto],
    parentQuote: 'Mom reacted ❤️ · "Look how big he got!"',
    time: '5:00 PM',
  },
  {
    id: 'f-scam',
    dayGroup: 'Yesterday',
    sortOrder: 1605,
    actor: 'Charlie',
    source: 'Email Filter · For Mom',
    chip: 'Scam Blocked',
    title: 'Warned Mom on fake USPS customs email',
    meta: 'Caught via auto-forward filter · Mom didn’t click',
    time: '4:05 PM',
  },
  {
    id: 'f-wellness',
    dayGroup: 'Sunday',
    sortOrder: 1800,
    kind: 'wellness-digest',
    actor: 'Charlie',
    source: 'Weekly Wellness Pulse · Mom & Dad',
    chip: 'Weekly Digest',
    title: 'Mom & Dad were upbeat and active this week',
    meta: '4 photo digests · 1 scam link blocked · 100% med check-ins',
    callStarter:
      'Call idea: Ask Mom about the scallion pancake recipe she tried Thursday.',
    time: '6:00 PM',
  },
]

export const INITIAL_RULES: RuleItem[] = [
  {
    id: 'r-shield',
    type: 'shield',
    title: 'Scam & Spend Shield',
    summary:
      'Watch email alerts, card charges over $50, and group chats for scams. Warn Mom & Dad in WeChat first; alert me if money is requested.',
    chips: ['Email + Card + Groups', 'Alert > $50', 'Warn Parent'],
    alertThreshold: 50,
    warnParent: true,
    active: true,
  },
  {
    id: 'r-pharmacy',
    type: 'pharmacy',
    title: "Mom's Pharmacy & Clinic Mail",
    summary:
      'Watch CVS & clinic emails. Translate summaries for Mom in WeChat and ask before confirming refills. Auto-pay up to $25; escalate price jumps.',
    chips: ['CVS + Clinic Email', 'Ask Mom', 'Cap $25 · Delivery'],
    copayCap: 25,
    fulfillment: 'Delivery',
    active: true,
  },
  {
    id: 'r-group',
    type: 'group',
    title: 'Group Chat Fact-Check',
    summary:
      'Stay quiet in Mahjong & Family chats unless high-risk health or scam rumors appear. Clarify gently in Chinese; alert me only if meds change.',
    chips: ['2 Group Chats', 'Health + Scams', 'No Transcripts'],
    groupMode: 'Health + Scams',
    active: true,
  },
  {
    id: 'r-wellness',
    type: 'wellness',
    title: 'Weekly Wellness Pulse',
    summary:
      'Track passive reactions to photo digests & reminders plus 2 light check-ins/week. Send Sunday 6 PM digest; flag early if quiet for 3 days.',
    chips: ['Sun 6:00 PM', 'Silence > 3d', 'Summary Only'],
    silenceDays: 3,
    active: true,
  },
  {
    id: 'r-lin',
    type: 'booking',
    title: 'Dr. Lin & Ride Backup',
    summary:
      'Propose slots in WeChat, ask me before fees, and remind Dad before visits. Escalate if unanswered after 6h, with backup handoff to May.',
    chips: ['Fee Gate', 'No Ack > 6h', 'Backup: May'],
    noAckHours: 6,
    siblingBackup: true,
    active: true,
  },
  {
    id: 'r-digest',
    type: 'digest',
    title: 'Daily Grandkids Digest',
    summary:
      'Share up to 4 sharp family photos from the shared album at 5:00 PM. Skip school forms and screenshots.',
    chips: ['Shared Album', '5:00 PM Daily', 'Max 4 Photos'],
    deliveryTime: '5:00 PM',
    active: true,
  },
]

export const INITIAL_ACCOUNTS: ConnectedAccount[] = [
  {
    id: 'wechat',
    name: "Parents' WeChat",
    detail: '1:1 contact + 2 group chats · Active',
    connected: true,
  },
  {
    id: 'email',
    name: 'Clinic & Pharmacy Email',
    detail: 'Auto-forward filter (CVS, MyChart) · Active',
    connected: true,
  },
  {
    id: 'alerts',
    name: 'Card & Spend Alerts',
    detail: 'Read-only webhook · Alert > $50',
    connected: true,
  },
  {
    id: 'gcal',
    name: 'Google Calendar',
    detail: 'Family schedule · Synced',
    connected: true,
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
    detail: '$25 pharmacy cap · ••4821',
    connected: true,
  },
]

export const FAMILY_CIRCLE: FamilyMember[] = [
  { id: 'you', name: 'David (You)', role: 'Primary operator' },
  { id: 'may', name: 'May', role: 'Backup sibling · 2h handoff' },
]

export function buildRuleProposal(input: string): ProposedRulePayload {
  const lower = input.toLowerCase()

  if (
    lower.includes('cvs') ||
    lower.includes('refill') ||
    lower.includes('pharmacy')
  ) {
    return {
      title: "Mom's Pharmacy Refills",
      summary: input,
      chips: ['CVS email', 'Ask Mom', 'Cap $25'],
    }
  }

  if (
    lower.includes('quiet') ||
    lower.includes('wellness') ||
    lower.includes('digest')
  ) {
    return {
      title: 'Wellness Drift Check-In',
      summary: input,
      chips: ['Passive signals', 'Silence > 2d', 'Notify You'],
    }
  }

  if (
    lower.includes('may') ||
    lower.includes('ride') ||
    lower.includes('backup')
  ) {
    return {
      title: 'Ride & Sibling Backup',
      summary: input,
      chips: ['WeChat reply', 'You → May (2h)', 'Shared'],
    }
  }

  if (
    lower.includes('scam') ||
    lower.includes('charge') ||
    lower.includes('bank')
  ) {
    return {
      title: 'Scam & Spend Guardrail',
      summary: input,
      chips: ['Email + Card', 'Warn Parent', 'Escalate > $50'],
    }
  }

  return {
    title: 'New Standing Rule',
    summary: input,
    chips: ['Watch source', 'Prompt Parent', 'Ask if unsure'],
  }
}
