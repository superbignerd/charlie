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
  kind?: 'receipt' | 'wellness-digest'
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
  // Per-rule inline guardrail controls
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
