import { useEffect, useRef } from 'react'
import { AccountSheet } from './components/AccountSheet'
import { BottomNav } from './components/BottomNav'
import { ChatComposer } from './components/ChatComposer'
import { Header } from './components/Header'
import { PhoneFrame } from './components/PhoneFrame'
import { Toast } from './components/Toast'
import { ActivityTab } from './components/tabs/ActivityTab'
import { ChatTab } from './components/tabs/ChatTab'
import { RulesTab } from './components/tabs/RulesTab'
import { useCharlieState } from './hooks/useCharlieState'

export function App() {
  const charlie = useCharlieState()
  const screenRef = useRef<HTMLElement | null>(null)
  const chatInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (charlie.activeTab === 'chat' && screenRef.current) {
      screenRef.current.scrollTop = screenRef.current.scrollHeight
    }
  }, [charlie.activeTab, charlie.messages.length])

  const handleNewRule = () => {
    charlie.setActiveTab('chat')
    window.requestAnimationFrame(() => {
      chatInputRef.current?.focus()
    })
  }

  return (
    <PhoneFrame>
      <Header
        hasDisconnectedAccount={charlie.hasDisconnectedAccount}
        onToggleTheme={charlie.toggleTheme}
        onOpenSettings={() => charlie.setSettingsOpen(true)}
      />

      <Toast message={charlie.toastMessage} visible={charlie.toastVisible} />

      <main
        ref={screenRef}
        id="screen-container"
        className={`relative z-10 flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1 ${
          charlie.activeTab === 'chat' ? 'pb-44' : 'pb-24'
        }`}
      >
        {charlie.activeTab === 'chat' && (
          <ChatTab
            messages={charlie.messages}
            openNeedsCount={charlie.needsYou.length}
            onResolveNeed={charlie.resolveNeed}
            onSaveRule={charlie.saveProposedRule}
          />
        )}

        {charlie.activeTab === 'activity' && (
          <ActivityTab
            filter={charlie.activityFilter}
            needsYou={charlie.needsYou}
            completed={charlie.completed}
            onChangeFilter={charlie.setActivityFilter}
            onResolveNeed={charlie.resolveNeed}
          />
        )}

        {charlie.activeTab === 'rules' && (
          <RulesTab
            rules={charlie.rules}
            expandedRuleId={charlie.expandedRuleId}
            onNewRule={handleNewRule}
            onToggleRuleActive={charlie.toggleRuleActive}
            onToggleRuleExpanded={charlie.toggleRuleExpanded}
            onUpdateSpendCap={charlie.updateRuleSpendCap}
            onSpendCapCommit={charlie.notifySpendCapSaved}
            onUpdateDigestTime={charlie.updateRuleDigestTime}
            onToggleReminders={charlie.toggleRuleReminders}
            onDeleteRule={charlie.deleteRule}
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
          onSelectTab={charlie.setActiveTab}
        />
      </div>

      <AccountSheet
        open={charlie.settingsOpen}
        accounts={charlie.accounts}
        onClose={() => charlie.setSettingsOpen(false)}
        onToggleAccount={charlie.toggleAccount}
      />
    </PhoneFrame>
  )
}

export default App
