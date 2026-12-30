import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { askChatbot, type ChatTurn } from '@/lib/api'
import { Glass, IconChip } from './ui'

const SUGGESTIONS = ['Which rides still have seats?', 'Show my bookings', 'How do I choose a safe driver?']

/** The model sometimes adds Markdown bold and narrow spaces that the font shows as no space. */
const clean = (answer: string) => answer.replaceAll('**', '').replace(/[\u00a0\u202f]/g, ' ')

/** Floating carpooling assistant, on every page. The conversation lives here and is lost on reload. */
export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [turns, loading, error, open])

  async function send(text: string) {
    const message = text.trim()
    if (!message || loading) return
    setInput('')
    setError(null)
    setLoading(true)
    setTurns([...turns, { role: 'user', content: message }])
    try {
      // The service accepts at most 6 previous messages of 4000 characters.
      const history = turns.slice(-6).map((t) => ({ ...t, content: t.content.slice(0, 4000) }))
      const { answer } = await askChatbot(message, history)
      setTurns([...turns, { role: 'user', content: message }, { role: 'assistant', content: clean(answer) }])
    } catch (e) {
      setTurns(turns) // the question goes back in the input, ready to be sent again
      setInput(message)
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void send(input)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open the carpooling assistant"
        className="fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/40 transition hover:scale-105"
      >
        <MessageCircle className="size-6" />
      </button>
    )
  }

  return (
    <div role="dialog" aria-label="Carpooling assistant" className="fixed right-4 bottom-4 z-40 w-[min(24rem,calc(100vw-2rem))]">
      <Glass strong className="flex h-[min(34rem,calc(100dvh-2rem))] flex-col gap-3 rounded-[28px] p-4">
        <div className="flex items-center gap-3">
          <IconChip color="indigo">
            <Sparkles />
          </IconChip>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">Carpooling assistant</p>
            <p className="text-xs text-ink/60">AI answers can be wrong: check the ride page</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 text-ink/70 hover:bg-ink/10">
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1" aria-live="polite">
          <div className="flex flex-col gap-2">
            {turns.length === 0 && !loading && (
              <>
                <p className="py-2 text-sm text-ink/70">Ask me about rides, bookings or carpooling, in any language.</p>
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => void send(s)} className="rounded-2xl bg-ink/5 px-3 py-2 text-left text-sm text-ink ring-1 ring-ink/10 hover:bg-ink/10">
                    {s}
                  </button>
                ))}
              </>
            )}
            {turns.map((t, i) => (
              <p
                key={i}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap ${
                  t.role === 'user' ? 'self-end bg-indigo-600 text-white' : 'self-start bg-ink/10 text-ink'
                }`}
              >
                {t.content}
              </p>
            ))}
            {loading && <p className="animate-pulse self-start rounded-2xl bg-ink/10 px-3 py-2 text-sm text-ink/70">Thinking…</p>}
            {error && <p className="rounded-2xl bg-rose-400/20 px-3 py-2 text-sm text-rose-800 dark:text-rose-100">{error}</p>}
            <div ref={bottom} />
          </div>
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask about a ride…"
            aria-label="Your question"
            className="h-11 min-w-0 flex-1 rounded-full bg-ink/5 px-4 text-sm text-ink ring-1 ring-ink/15 outline-none placeholder:text-ink/50 focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white disabled:opacity-40">
            <Send className="size-4" />
          </button>
        </form>
      </Glass>
    </div>
  )
}
