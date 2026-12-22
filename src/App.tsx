import { useEffect, useRef } from 'react'
import { BottomNav } from './components/BottomNav'
import { ChatComposer } from './components/ChatComposer'
import { PhoneFrame } from './components/PhoneFrame'
import { Toast } from './components/Toast'
import { ActivityTab } from './components/tabs/ActivityTab'
import { ChatTab } from './components/tabs/ChatTab'
import { RulesTab } from './components/tabs/RulesTab'
import { SettingsTab } from './components/tabs/SettingsTab'
import { useCharlieState } from './hooks/useCharlieState'

export function App() {
  const charlie = useCharlieState()
  const screenRef = useRef<HTMLElement | null>(null)
  const chatInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!screenRef.current) return
    screenRef.current.scrollTop =
      charlie.activeTab === 'chat' ? screenRef.current.scrollHeight : 0
  }, [charlie.activeTab, charlie.messages.length])

  const handleNewRule = () => {
    charlie.setActiveTab('chat')
    window.requestAnimationFrame(() => {
      chatInputRef.current?.focus()
    })
  }

  return (
    <PhoneFrame>
      <Toast message={charlie.toastMessage} visible={charlie.toastVisible} />

      <main
        ref={screenRef}
        id="screen-container"
        className={`relative z-10 flex-1 overflow-y-auto no-scrollbar px-3.5 pt-2 ${
          charlie.activeTab === 'chat' ? 'pb-36' : 'pb-28'
        }`}
      >
        {charlie.activeTab === 'chat' && (
          <ChatTab
            messages={charlie.messages}
            openNeedsCount={charlie.needsYou.length}
            onResolveNeed={charlie.resolveNeed}
            onUpdateProposedRuleSummary={charlie.updateProposedRuleSummary}
            onSaveRule={charlie.saveProposedRule}
          />
        )}

        {charlie.activeTab === 'rules' && (
          <RulesTab
            rules={charlie.rules}
            expandedRuleId={charlie.expandedRuleId}
            onNewRule={handleNewRule}
            onToggleRuleActive={charlie.toggleRuleActive}
            onToggleRuleExpanded={charlie.toggleRuleExpanded}
            onUpdateShieldThreshold={charlie.updateShieldThreshold}
            onToggleShieldWarnParent={charlie.toggleShieldWarnParent}
            onUpdatePharmacyCap={charlie.updatePharmacyCap}
            onUpdatePharmacyFulfillment={charlie.updatePharmacyFulfillment}
            onUpdateGroupMode={charlie.updateGroupMode}
            onUpdateWellnessSilenceDays={charlie.updateWellnessSilenceDays}
            onUpdateBookingNoAck={charlie.updateBookingNoAck}
            onToggleBookingSiblingBackup={charlie.toggleBookingSiblingBackup}
            onUpdateDigestTime={charlie.updateRuleDigestTime}
            onThresholdCommit={charlie.notifyThresholdSaved}
            onDeleteRule={charlie.deleteRule}
          />
        )}

        {charlie.activeTab === 'activity' && (
          <ActivityTab
            filter={charlie.activityFilter}
            needsYou={charlie.needsYou}
            completed={charlie.completed}
            onChangeFilter={charlie.setActivityFilter}
            onResolveNeed={charlie.resolveNeed}
            onSaveSuggestedRule={charlie.saveCompletedSuggestedRule}
          />
        )}

        {charlie.activeTab === 'settings' && (
          <SettingsTab
            darkMode={charlie.darkMode}
            accounts={charlie.accounts}
            onSetDarkMode={charlie.setDarkMode}
            onToggleAccount={charlie.toggleAccount}
          />
        )}
      </main>

      {/* Floating Bottom Chrome */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-3.5 pb-3.5 flex flex-col gap-2">
        {charlie.activeTab === 'chat' && (
          <ChatComposer
            inputRef={chatInputRef}
            onSend={charlie.sendUserMessage}
          />
        )}

        <BottomNav
          activeTab={charlie.activeTab}
          openNeedsCount={charlie.needsYou.length}
          hasDisconnectedAccount={charlie.hasDisconnectedAccount}
          onSelectTab={charlie.setActiveTab}
        />
      </div>
    </PhoneFrame>
  )
}

export default App
