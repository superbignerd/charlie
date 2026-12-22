interface ToastProps {
  message: string
  visible: boolean
}

export function Toast({ message, visible }: ToastProps) {
  return (
    <div
      id="toast"
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute top-[54px] left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-28px)] truncate bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 type-control font-medium px-3.5 py-1.5 rounded-full shadow-lg transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
    >
      {message}
    </div>
  )
}
