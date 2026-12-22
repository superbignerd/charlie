export type TabId = 'feed' | 'chat' | 'rules' | 'settings'
export type FeedFilter = 'all' | 'needs'
export type FeedActor =
  | 'Mom'
  | 'Dad'
  | 'Dr. Lin'
  | 'CVS'
  | 'Card ••4821'
  | 'Charlie'
export type FeedDayGroup = 'Today' | 'Yesterday' | 'Sunday'

export interface TextMessage {
  id: string
  sender: 'user' | 'charlie'
  type?: 'text'
  text: string
  time: string
}

export interface EscalationMessage {
  id: string
  sender: 'charlie'
  type: 'escalation'
  linkedNeedId: string
  resolved: boolean
  resolutionNote: string
  title: string
  body: string
  time: string
}

export interface ProposedRulePayload {
  title: string
  summary: string
  chips: string[]
}

export interface RuleProposalMessage {
  id: string
  sender: 'charlie'
  type: 'rule-proposal'
  saved: boolean
  rule: ProposedRulePayload
  time: string
}

export type ChatMessage = TextMessage | EscalationMessage | RuleProposalMessage

export interface NeedAction {
  label: string
  primary: boolean
  result: string
  chip: string
  reconnectGoogle?: boolean
  suggestRule?: ProposedRulePayload
}

export interface NeedItem {
  id: string
  dayGroup: FeedDayGroup
  sortOrder: number
  actor: FeedActor
  source: string
  title: string
  chip: string
  time: string
  body: string
  parentQuote?: string
  actions: NeedAction[]
}

export interface FeedEntry {
  id: string
  dayGroup: FeedDayGroup
  sortOrder: number
  actor: FeedActor
  source: string
  chip: string
  title: string
  meta: string
  time: string
  kind?: 'update' | 'wellness-digest' | 'photo-digest'
  parentQuote?: string
  photos?: string[]
  callStarter?: string
  suggestedRule?: ProposedRulePayload
  suggestedRuleSaved?: boolean
}

export type RuleType =
  | 'shield'
  | 'pharmacy'
  | 'group'
  | 'wellness'
  | 'booking'
  | 'digest'
  | 'custom'

export type GroupFactCheckMode = 'High-risk only' | 'Health + Scams' | 'Muted'
export type FulfillmentMode = 'Delivery' | 'Pickup'

export interface RuleItem {
  id: string
  type: RuleType
  title: string
  summary: string
  chips: string[]
  active: boolean
  alertThreshold?: number
  warnParent?: boolean
  copayCap?: number
  fulfillment?: FulfillmentMode
  groupMode?: GroupFactCheckMode
  silenceDays?: number
  noAckHours?: number
  siblingBackup?: boolean
  deliveryTime?: string
}

export interface ConnectedAccount {
  id: string
  name: string
  detail: string
  connected: boolean
}

export interface FamilyMember {
  id: string
  name: string
  role: string
}

export interface QuickChip {
  label: string
  prompt: string
}
