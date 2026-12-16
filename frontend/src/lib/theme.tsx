import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { GlassTabs } from '@/components/liquid-glass'
import { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'

export type ThemeChoice = 'light' | 'dark' | 'system'
const KEY = 'uniride-theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function read(): ThemeChoice {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'system'
}

/** Puts `dark` on <html> (the Liquid Glass engine watches that class and repaints every pane). */
export function applyTheme(choice: ThemeChoice = read()) {
  const dark = choice === 'dark' || (choice === 'system' && media.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export function setTheme(choice: ThemeChoice) {
  if (choice === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, choice)
  applyTheme(choice)
  listeners.forEach((l) => l())
}

export function useTheme(): ThemeChoice {
  const choice = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    read,
  )
  // Follow the OS while on "system".
  useEffect(() => {
    const onChange = () => read() === 'system' && applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return choice
}

const LABEL: Record<ThemeChoice, string> = { light: 'Light mode', system: 'Match system', dark: 'Dark mode' }

function isDark(choice: ThemeChoice) {
  return choice === 'dark' || (choice === 'system' && media.matches)
}

/**
 * Switches theme behind Liquid Glass's sweep: the page leans in towards the button that was
 * pressed and a ring of light opens from it, turning the page from light to dark (or back) as it
 * crosses. Falls back to an instant switch where the sweep cannot play (reduced motion, no WebGL2,
 * no View Transitions).
 */
export function switchTheme(choice: ThemeChoice, from?: Element | null) {
  if (!from || isDark(choice) === document.documentElement.classList.contains('dark')) return setTheme(choice)
  const played = sweepPage({ ...sweepFrom(from, 'center'), under: null, tune: { look: 'band', gather: 350 }, work: Promise.resolve(), change: () => setTheme(choice) })
  if (!played) setTheme(choice)
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const choice = useTheme()
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="contents">
    <GlassTabs<ThemeChoice>
      aria-label="Theme"
      size="md"
      value={choice}
      onValueChange={(next) => switchTheme(next, box.current?.querySelector(`[aria-label="${LABEL[next]}"]`))}
      highlightClassName="bg-white dark:bg-white/20"
      className={className}
      options={[
        { value: 'light', label: '', icon: <Sun className="size-4" />, 'aria-label': LABEL.light },
        { value: 'system', label: '', icon: <Monitor className="size-4" />, 'aria-label': LABEL.system },
        { value: 'dark', label: '', icon: <Moon className="size-4" />, 'aria-label': LABEL.dark },
      ]}
    />
    </div>
  )
}
