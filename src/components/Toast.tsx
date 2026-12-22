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
      className={`pointer-events-none opacity-0 -translate-y-2 absolute top-[94px] left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-mono text-[10.5px] font-medium px-3.5 py-1.5 rounded-full shadow-lg transition-all duration-200 whitespace-nowrap ${
        visible ? 'toast-show' : ''
      }`}
    >
      {message}
    </div>
  )
}
