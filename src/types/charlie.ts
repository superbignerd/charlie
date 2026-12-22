export type TabId = 'feed' | 'chat' | 'care' | 'settings'
export type FeedFilter = 'all' | 'needs'
export type FeedActor =
  | 'Mom'
  | 'Dad'
  | 'Dr. Lin'
  | 'CVS'
  | 'Card ••4821'
  | 'Charlie'
export type FeedDayGroup = 'Today' | 'Yesterday' | 'Sunday'

export type CareCategory = 'safety' | 'health' | 'connection'

export interface ParentProfile {
  id: string
  label: string
  avatar?: string
  channel: string
}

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

export interface ProposedCarePayload {
  title: string
  summary: string
  category: CareCategory
  parentIds: string[]
  chips: string[]
}

export interface CareProposalMessage {
  id: string
  sender: 'charlie'
  type: 'care-proposal'
  saved: boolean
  care: ProposedCarePayload
  time: string
}

export type ChatMessage = TextMessage | EscalationMessage | CareProposalMessage

export interface NeedAction {
  label: string
  primary: boolean
  result: string
  chip: string
  reconnectGoogle?: boolean
  suggestCare?: ProposedCarePayload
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
  suggestedCare?: ProposedCarePayload
  suggestedCareSaved?: boolean
}

export type CareItemType =
  | 'shield'
  | 'pharmacy'
  | 'group'
  | 'wellness'
  | 'booking'
  | 'digest'
  | 'custom'

export type GroupFactCheckMode = 'High-risk only' | 'Health + Scams' | 'Muted'
export type FulfillmentMode = 'Delivery' | 'Pickup'

export interface CareItem {
  id: string
  type: CareItemType
  category: CareCategory
  parentIds: string[]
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
