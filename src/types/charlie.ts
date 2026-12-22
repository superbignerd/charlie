export type TabId = 'chat' | 'rules' | 'activity' | 'settings'
export type ActivityFilter = 'all' | 'needs'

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
  meta: string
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
}

export interface NeedItem {
  id: string
  title: string
  chip: string
  time: string
  body: string
  actions: NeedAction[]
}

export interface CompletedItem {
  id: string
  chip: string
  title: string
  meta: string
  time: string
}

export type RuleType = 'booking' | 'digest' | 'refill' | 'custom'

export interface RuleItem {
  id: string
  type: RuleType
  title: string
  summary: string
  meta: string
  active: boolean
  remindersEnabled?: boolean
  deliveryTime?: string
  spendCap?: number
}

export interface ConnectedAccount {
  id: string
  name: string
  detail: string
  connected: boolean
}

export interface QuickChip {
  label: string
  prompt: string
}
