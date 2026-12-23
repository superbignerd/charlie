import { useEffect, useRef, useState } from 'react'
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
  const lastScrollTopRef = useRef(0)
  const [navDimmed, setNavDimmed] = useState(false)

  useEffect(() => {
    if (!screenRef.current) return
    const nextScrollTop =
      charlie.activeTab === 'chat' ? screenRef.current.scrollHeight : 0
    screenRef.current.scrollTop = nextScrollTop
    lastScrollTopRef.current = nextScrollTop
  }, [charlie.activeTab, charlie.messages.length])

  const handleSelectTab = (tab: typeof charlie.activeTab) => {
    setNavDimmed(false)
    charlie.setActiveTab(tab)
  }

  const handleScroll = () => {
    const el = screenRef.current
    if (!el) return

    const current = el.scrollTop
    const delta = current - lastScrollTopRef.current
    const nearBottom = current + el.clientHeight >= el.scrollHeight - 12

    if (current <= 16) {
      setNavDimmed(false)
      lastScrollTopRef.current = current
      return
    }

    if (delta > 8 && current > 24) {
      setNavDimmed(true)
      lastScrollTopRef.current = current
    } else if (delta < -6 && !nearBottom) {
      setNavDimmed(false)
      lastScrollTopRef.current = current
    }
  }

  const handleNewCare = () => {
    setNavDimmed(false)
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
        onScroll={handleScroll}
        className={`relative z-10 flex-1 overflow-y-auto overscroll-y-contain no-scrollbar pt-3.5 ${
          isFullBleed ? 'px-0' : 'px-3.5'
        } ${charlie.activeTab === 'chat' ? 'pb-36' : 'pb-20'}`}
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

      {/* Bottom-Anchored Chrome */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col">
        {charlie.activeTab === 'chat' && (
          <div className="px-3.5 pb-2.5">
            <ChatComposer
              inputRef={chatInputRef}
              onSend={charlie.sendUserMessage}
              onFocus={() => setNavDimmed(false)}
            />
          </div>
        )}

        <BottomNav
          activeTab={charlie.activeTab}
          openNeedsCount={charlie.needsYou.length}
          hasDisconnectedAccount={charlie.hasDisconnectedAccount}
          dimmed={navDimmed}
          onSelectTab={handleSelectTab}
          onWake={() => setNavDimmed(false)}
        />
      </div>
    </AppShell>
  )
}

export default App
