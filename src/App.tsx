import { useEffect, useRef } from 'react'
import { AppShell } from './components/AppShell'
import { BottomNav } from './components/BottomNav'
import { ChatComposer } from './components/ChatComposer'
import { Toast } from './components/Toast'
import { CareTab } from './components/tabs/CareTab'
import { ChatTab } from './components/tabs/ChatTab'
import { FeedTab } from './components/tabs/FeedTab'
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

  const handleNewCare = () => {
    charlie.setActiveTab('chat')
    window.requestAnimationFrame(() => {
      chatInputRef.current?.focus()
    })
  }

  const isFullBleed =
    charlie.activeTab === 'feed' || charlie.activeTab === 'care'

  return (
    <AppShell>
      <Toast message={charlie.toastMessage} visible={charlie.toastVisible} />

      <main
        ref={screenRef}
        id="screen-container"
        className={`relative z-10 flex-1 overflow-y-auto no-scrollbar pt-3.5 ${
          isFullBleed ? 'px-0' : 'px-3.5'
        } ${charlie.activeTab === 'chat' ? 'pb-36' : 'pb-28'}`}
      >
        {charlie.activeTab === 'feed' && (
          <FeedTab
            filter={charlie.feedFilter}
            needsYou={charlie.needsYou}
            entries={charlie.feedEntries}
            onChangeFilter={charlie.setFeedFilter}
            onResolveNeed={charlie.resolveNeed}
            onSaveSuggestedCare={charlie.saveFeedSuggestedCare}
          />
        )}

        {charlie.activeTab === 'chat' && (
          <ChatTab
            messages={charlie.messages}
            onResolveNeed={charlie.resolveNeed}
            onUpdateProposedCareSummary={charlie.updateProposedCareSummary}
            onSaveCare={charlie.saveProposedCare}
          />
        )}

        {charlie.activeTab === 'care' && (
          <CareTab
            parents={charlie.parents}
            categoryFilter={charlie.careCategoryFilter}
            items={charlie.careItems}
            expandedCareId={charlie.expandedCareId}
            onChangeCategoryFilter={charlie.setCareCategoryFilter}
            onNewCare={handleNewCare}
            onToggleCareActive={charlie.toggleCareActive}
            onToggleCareExpanded={charlie.toggleCareExpanded}
            onToggleCareParent={charlie.toggleCareParent}
            onUpdateShieldThreshold={charlie.updateShieldThreshold}
            onToggleShieldWarnParent={charlie.toggleShieldWarnParent}
            onUpdatePharmacyCap={charlie.updatePharmacyCap}
            onUpdatePharmacyFulfillment={charlie.updatePharmacyFulfillment}
            onUpdateGroupMode={charlie.updateGroupMode}
            onUpdateWellnessSilenceDays={charlie.updateWellnessSilenceDays}
            onUpdateBookingNoAck={charlie.updateBookingNoAck}
            onToggleBookingSiblingBackup={charlie.toggleBookingSiblingBackup}
            onUpdateDigestTime={charlie.updateCareDigestTime}
            onThresholdCommit={charlie.notifyThresholdSaved}
            onDeleteCareItem={charlie.deleteCareItem}
          />
        )}

        {charlie.activeTab === 'settings' && (
          <SettingsTab
            darkMode={charlie.darkMode}
            parents={charlie.parents}
            accounts={charlie.accounts}
            onSetDarkMode={charlie.setDarkMode}
            onToggleAccount={charlie.toggleAccount}
          />
        )}
      </main>

      {/* Floating Bottom Chrome */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] flex flex-col gap-2">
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
    </AppShell>
  )
}

export default App
