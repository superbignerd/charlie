import { type FormEvent, type RefObject, useState } from 'react'
import { QUICK_CHIPS } from '../data/initialState'
import { ArrowUpIcon } from './Icons'

interface ChatComposerProps {
  inputRef: RefObject<HTMLInputElement | null>
  onSend: (text: string) => void
  onFocus?: () => void
}

export function ChatComposer({ inputRef, onSend, onFocus }: ChatComposerProps) {
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)

  const showSuggestions = focused && draft.trim().length === 0

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!draft.trim()) return
    onSend(draft)
    setDraft('')
  }

  const handleChipSelect = (prompt: string) => {
    onSend(prompt)
    setFocused(false)
    inputRef.current?.blur()
  }

  return (
    <div id="chat-composer-dock" className="pointer-events-auto flex flex-col gap-2">
      <form
        id="chat-form"
        onSubmit={handleSubmit}
        className="liquid-glass flex items-center gap-2 rounded-2xl p-1.5 pl-3.5"
      >
        <input
          ref={inputRef}
          id="chat-input"
          type="text"
          value={draft}
          onFocus={() => {
            setFocused(true)
            onFocus?.()
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message Charlie or drop a note..."
          className="flex-1 bg-transparent type-body text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none py-1.5"
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn-tap accent-solid shrink-0 w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
          aria-label="Send"
        >
          <ArrowUpIcon />
        </button>
      </form>

      {showSuggestions && (
        <div
          id="chat-suggestions"
          className="anim-enter flex items-center gap-1.5 overflow-x-auto no-scrollbar px-0.5"
        >
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.prompt}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleChipSelect(chip.prompt)}
              className="quick-chip btn-tap liquid-glass-btn shrink-0 type-control font-medium text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-full cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
