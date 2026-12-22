import type { ConnectedAccount } from '../types/charlie'
import { CloseIcon } from './Icons'

interface AccountSheetProps {
  open: boolean
  accounts: ConnectedAccount[]
  onClose: () => void
  onToggleAccount: (accountId: string) => void
}

export function AccountSheet({
  open,
  accounts,
  onClose,
  onToggleAccount,
}: AccountSheetProps) {
  if (!open) return null

  return (
    <div
      id="settings-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex flex-col justify-end"
    >
      <div className="sheet-enter liquid-sheet rounded-t-[28px] px-4 pt-3 pb-7 max-h-[82%] flex flex-col">
        <div className="w-9 h-1 bg-slate-400/40 rounded-full mx-auto mb-3.5" />

        <div className="flex items-start justify-between mb-3.5">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white">
              Account &amp; Access
            </h2>
            <p className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Connected sources &amp; spend limits
            </p>
          </div>
          <button
            id="close-settings-btn"
            type="button"
            onClick={onClose}
            className="btn-tap liquid-glass-btn w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        <div id="settings-list" className="space-y-2 overflow-y-auto no-scrollbar">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="surface-card rounded-2xl p-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      account.connected ? 'status-ok-bg' : 'status-gate-bg'
                    }`}
                  />
                  <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                    {account.name}
                  </p>
                </div>
                <p
                  className={`font-mono text-[10px] mt-0.5 pl-4 ${
                    account.connected
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'status-gate-text'
                  }`}
                >
                  {account.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleAccount(account.id)}
                className={`btn-tap shrink-0 font-mono text-[10px] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer ${
                  account.connected
                    ? 'surface-card text-slate-600 dark:text-slate-300'
                    : 'accent-solid'
                }`}
              >
                {account.connected ? 'Disconnect' : 'Reconnect'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
