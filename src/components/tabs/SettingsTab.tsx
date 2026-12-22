import { FAMILY_CIRCLE } from '../../data/initialState'
import type { ConnectedAccount } from '../../types/charlie'
import { MoonIcon, SunIcon } from '../Icons'

interface SettingsTabProps {
  darkMode: boolean
  accounts: ConnectedAccount[]
  onSetDarkMode: (dark: boolean) => void
  onToggleAccount: (accountId: string) => void
}

export function SettingsTab({
  darkMode,
  accounts,
  onSetDarkMode,
  onToggleAccount,
}: SettingsTabProps) {
  return (
    <div className="anim-enter space-y-5">
      <h1 className="type-title text-slate-900 dark:text-white px-0.5">
        Settings
      </h1>

      {/* Appearance */}
      <section className="space-y-2">
        <p className="type-eyebrow text-slate-500 dark:text-slate-400 px-0.5">
          Appearance
        </p>
        <div className="surface-card rounded-2xl p-2 flex items-center justify-between gap-2">
          <span className="type-heading text-slate-900 dark:text-white pl-1.5">
            Theme
          </span>
          <div className="flex items-center gap-1 bg-slate-500/10 p-0.5 rounded-xl">
            <button
              id="theme-light-btn"
              type="button"
              onClick={() => onSetDarkMode(false)}
              className={`btn-tap flex items-center gap-1.5 type-control font-medium px-2.5 py-1.5 rounded-lg cursor-pointer ${
                !darkMode
                  ? 'accent-solid'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <SunIcon className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              id="theme-dark-btn"
              type="button"
              onClick={() => onSetDarkMode(true)}
              className={`btn-tap flex items-center gap-1.5 type-control font-medium px-2.5 py-1.5 rounded-lg cursor-pointer ${
                darkMode
                  ? 'accent-solid'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <MoonIcon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Family Circle */}
      <section className="space-y-2">
        <p className="type-eyebrow text-slate-500 dark:text-slate-400 px-0.5">
          Family Circle
        </p>
        <div className="surface-card rounded-2xl divide-y divide-slate-200/70 dark:divide-white/[0.07]">
          {FAMILY_CIRCLE.map((member) => (
            <div
              key={member.id}
              className="px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <span className="type-heading text-slate-900 dark:text-white">
                {member.name}
              </span>
              <span className="type-meta text-slate-500 dark:text-slate-400">
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Connections */}
      <section className="space-y-2">
        <p className="type-eyebrow text-slate-500 dark:text-slate-400 px-0.5">
          Connections
        </p>
        <div id="connections-list" className="space-y-2">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="surface-card rounded-2xl p-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      account.connected ? 'status-ok-bg' : 'status-gate-bg'
                    }`}
                  />
                  <p className="type-heading text-slate-900 dark:text-white truncate">
                    {account.name}
                  </p>
                </div>
                <p
                  className={`type-meta mt-0.5 pl-4 ${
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
                className={`btn-tap shrink-0 type-control font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer ${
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
      </section>
    </div>
  )
}
