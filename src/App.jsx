import { useState, useEffect } from 'react'
import { topics } from './data'

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,"]/g, '').replace(/\s+/g, ' ').trim()
const load = () => { try { return JSON.parse(localStorage.getItem('grammarquest') || '') } catch { return { xp: 0, best: {} } } }
const TYPE_LABEL = { mc: 'Choose the answer', fill: 'Fill in the blank', fix: 'Correct the mistake', ord: 'Put the words in order', tf: 'True or false' }
const TYPE_ICON = { mc: '🎯', fill: '✏️', fix: '🔧', ord: '🧱', tf: '⚖️' }
const allItems = topics.flatMap((t) => t.items)

export default function App() {
  const [view, setView] = useState({ page: 'home' })
  const [store, setStore] = useState(load)
  useEffect(() => { try { localStorage.setItem('grammarquest', JSON.stringify(store)) } catch {} }, [store])

  const go = (v) => { setView(v); window.scrollTo(0, 0) }
  const save = (id, pct, xp) =>
    setStore((s) => ({ xp: s.xp + xp, best: { ...s.best, [id]: Math.max(s.best[id] || 0, pct) } }))

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0f0a2a] text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 animate-drift rounded-full bg-fuchsia-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[28rem] w-[28rem] animate-drift rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 h-96 w-96 animate-drift rounded-full bg-amber-500/20 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <button onClick={() => go({ page: 'home' })} className="flex items-center gap-3 font-display text-2xl font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-linear-to-br from-fuchsia-500 to-amber-400 text-2xl shadow-lg shadow-fuchsia-500/30">📚</span>
          GrammarQuest
        </button>
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="rounded-full bg-white/10 px-3 py-1.5">Level {Math.floor(store.xp / 200) + 1}</span>
          <span className="rounded-full bg-amber-400/20 px-3 py-1.5 text-amber-300">⚡ {store.xp} XP</span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24">
        {view.page === 'home' && <Home store={store} go={go} />}
        {view.page === 'topic' && <Topic key={view.id} view={view} store={store} go={go} />}
        {view.page === 'quiz' && <Quiz key={view.run} view={view} go={go} save={save} />}
      </main>
    </div>
  )
}

/* ---------------------------------- HOME ---------------------------------- */
function Home({ store, go }) {
  const mastered = topics.filter((t) => (store.best[t.id] || 0) >= 80).length
  const startMix = () => go({ page: 'quiz', id: 'mix', title: 'Mixed Challenge', items: shuffle(allItems).slice(0, 15), run: Date.now() })
  return (
    <>
      <section className="grid items-center gap-8 py-8 md:grid-cols-[1.3fr_1fr] md:py-14">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] sm:text-7xl">
            Master English grammar,{' '}
            <span className="bg-linear-to-r from-fuchsia-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent">one level at a time.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">
            Short, clear explanations. Hundreds of exercises. Earn XP, flip flashcards and watch your scores climb.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={startMix} className="rounded-2xl bg-linear-to-r from-fuchsia-500 to-amber-400 px-6 py-3.5 text-lg font-extrabold text-slate-900 shadow-xl shadow-fuchsia-500/30 transition hover:scale-105 active:scale-95">
              🎲 Start a 15-question mix
            </button>
            <button onClick={() => document.getElementById('topics').scrollIntoView({ behavior: 'smooth' })} className="rounded-2xl bg-white/10 px-6 py-3.5 text-lg font-bold backdrop-blur transition hover:bg-white/20">
              Browse topics
            </button>
          </div>
          <div className="mt-8 flex gap-3 text-center">
            {[[topics.length, 'topics'], [allItems.length, 'exercises'], [mastered, 'mastered']].map(([n, l]) => (
              <div key={l} className="min-w-24 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
                <div className="font-display text-3xl font-extrabold">{n}</div>
                <div className="text-sm text-white/60">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative mx-auto hidden h-80 w-80 md:block">
          {['🔤', '✏️', '🚀', '🎯', '🧩'].map((e, i) => (
            <span key={e} className="absolute animate-float text-6xl drop-shadow-2xl" style={{ left: `${[10, 60, 35, 5, 65][i]}%`, top: `${[5, 15, 40, 65, 68][i]}%`, animationDelay: `${i * 0.7}s` }}>{e}</span>
          ))}
        </div>
      </section>

      <h2 id="topics" className="mb-5 mt-6 font-display text-3xl font-extrabold">Pick a topic</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const best = store.best[t.id] || 0
          return (
            <button key={t.id} onClick={() => go({ page: 'topic', id: t.id })}
              className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${t.color} p-5 text-left text-slate-900 shadow-xl transition hover:-translate-y-1.5 hover:rotate-[-0.5deg] focus:outline-none focus-visible:ring-4 focus-visible:ring-white`}>
              <div className="text-5xl transition duration-300 group-hover:rotate-12 group-hover:scale-125">{t.emoji}</div>
              <span className="absolute right-4 top-4 rounded-full bg-black/20 px-3 py-1 text-xs font-bold text-white">{t.level}</span>
              <h3 className="mt-3 font-display text-2xl font-extrabold text-white drop-shadow">{t.title}</h3>
              <p className="mt-1 text-sm font-semibold text-white/90">{t.intro}</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-white">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${best}%` }} /></div>
                {best ? `${best}%` : `${t.items.length} exercises`}
              </div>
            </button>
          )
        })}
      </div>
    </>
  )
}

/* ---------------------------------- TOPIC --------------------------------- */
function Topic({ view, store, go }) {
  const t = topics.find((x) => x.id === view.id)
  const [tab, setTab] = useState('learn')
  const counts = t.items.reduce((m, i) => ({ ...m, [i.t]: (m[i.t] || 0) + 1 }), {})
  const start = () => go({ page: 'quiz', id: t.id, title: t.title, items: shuffle(t.items), run: Date.now() })
  return (
    <div className="animate-pop">
      <button onClick={() => go({ page: 'home' })} className="mb-4 rounded-xl bg-white/10 px-4 py-2 font-bold hover:bg-white/20">← All topics</button>
      <div className={`rounded-3xl bg-linear-to-br ${t.color} p-6 shadow-2xl sm:p-8`}>
        <div className="flex items-center gap-4">
          <span className="text-6xl">{t.emoji}</span>
          <div>
            <h1 className="font-display text-4xl font-extrabold text-white drop-shadow sm:text-5xl">{t.title}</h1>
            <p className="font-semibold text-white/90">{t.intro}</p>
          </div>
        </div>
      </div>

      <div className="my-6 flex gap-2 rounded-2xl bg-white/10 p-1.5 backdrop-blur">
        {[['learn', '📖 Learn'], ['practice', '🎮 Practice'], ['cards', '🃏 Flashcards']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-xl px-3 py-2.5 font-bold transition ${tab === k ? 'bg-white text-slate-900 shadow' : 'text-white/70 hover:bg-white/10'}`}>{l}</button>
        ))}
      </div>

      {tab === 'learn' && (
        <div className="grid gap-5 md:grid-cols-2">
          {t.rules.map(([h, p, ex]) => (
            <article key={h} className="animate-pop rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur">
              <h3 className="font-display text-2xl font-extrabold">{h}</h3>
              <p className="mt-2 text-white/80">{p}</p>
              <ul className="mt-4 space-y-2">
                {ex.map((e) => <li key={e} className="rounded-xl border-l-4 border-amber-300 bg-black/25 px-4 py-2 font-semibold italic">{e}</li>)}
              </ul>
            </article>
          ))}
          <article className="rounded-3xl bg-amber-300 p-6 text-slate-900 md:col-span-2">
            <h3 className="font-display text-2xl font-extrabold">💡 Remember</h3>
            <p className="mt-1 text-lg font-semibold">{t.tip}</p>
          </article>
          <button onClick={() => setTab('practice')} className="rounded-2xl bg-white px-6 py-3.5 text-lg font-extrabold text-slate-900 transition hover:scale-[1.02] md:col-span-2">Ready? Try the exercises 🎮</button>
        </div>
      )}

      {tab === 'practice' && (
        <div className="animate-pop rounded-3xl border border-white/10 bg-white/10 p-6 text-center backdrop-blur sm:p-10">
          <h3 className="font-display text-3xl font-extrabold">{t.items.length} exercises, 5 different types</h3>
          <div className="my-5 flex flex-wrap justify-center gap-2">
            {Object.entries(counts).map(([k, n]) => <span key={k} className="rounded-full bg-black/30 px-4 py-2 text-sm font-bold">{TYPE_ICON[k]} {TYPE_LABEL[k]} × {n}</span>)}
          </div>
          <p className="mb-6 text-white/70">Best score: <b className="text-amber-300">{store.best[t.id] || 0}%</b>. Every correct answer earns 10 XP.</p>
          <button onClick={start} className="rounded-2xl bg-linear-to-r from-fuchsia-500 to-amber-400 px-8 py-4 text-xl font-extrabold text-slate-900 shadow-xl transition hover:scale-105 active:scale-95">Start the quiz 🚀</button>
        </div>
      )}

      {tab === 'cards' && <Flashcards cards={t.cards} color={t.color} />}
    </div>
  )
}

/* -------------------------------- FLASHCARDS ------------------------------- */
function Flashcards({ cards, color }) {
  const [deck, setDeck] = useState(cards)
  const [i, setI] = useState(0)
  const [on, setOn] = useState(false)
  const [known, setKnown] = useState(0)
  const move = (d) => { setOn(false); setTimeout(() => setI((x) => (x + d + deck.length) % deck.length), 150) }
  return (
    <div className="animate-pop mx-auto max-w-xl text-center">
      <p className="mb-3 font-bold text-white/70">Card {i + 1} of {deck.length} · Known: {known}</p>
      <button onClick={() => setOn(!on)} className="flip block h-64 w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-white rounded-3xl" aria-label="Flip card">
        <div className={`flip-inner relative h-full w-full ${on ? 'on' : ''}`}>
          <div className={`face absolute inset-0 grid place-items-center rounded-3xl bg-linear-to-br ${color} p-6 shadow-2xl`}>
            <span className="font-display text-4xl font-extrabold text-white drop-shadow">{deck[i][0]}</span>
            <span className="text-sm font-bold text-white/80">Tap to flip</span>
          </div>
          <div className="face back absolute inset-0 grid place-items-center rounded-3xl bg-white p-6 shadow-2xl">
            <span className="text-2xl font-extrabold text-slate-900">{deck[i][1]}</span>
          </div>
        </div>
      </button>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button onClick={() => move(-1)} className="rounded-xl bg-white/10 px-5 py-3 font-bold hover:bg-white/20">← Back</button>
        <button onClick={() => { setKnown(known + 1); move(1) }} className="rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-900 hover:brightness-110">I know it ✓</button>
        <button onClick={() => move(1)} className="rounded-xl bg-white/10 px-5 py-3 font-bold hover:bg-white/20">Next →</button>
        <button onClick={() => { setDeck(shuffle(deck)); setI(0); setOn(false) }} className="rounded-xl bg-white/10 px-5 py-3 font-bold hover:bg-white/20">🔀 Shuffle</button>
      </div>
    </div>
  )
}

/* ---------------------------------- QUIZ ---------------------------------- */
function Quiz({ view, go, save }) {
  const { items, title, id } = view
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [res, setRes] = useState(null)
  const [end, setEnd] = useState(false)

  const onDone = (ok, ans) => {
    setRes({ ok, ans })
    setScore((s) => s + (ok ? 1 : 0))
    setStreak((s) => (ok ? s + 1 : 0))
  }
  const next = () => {
    if (i + 1 === items.length) { save(id, Math.round((score / items.length) * 100), score * 10); setEnd(true) }
    else { setI(i + 1); setRes(null) }
  }

  if (end) {
    const pct = Math.round((score / items.length) * 100)
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0
    const msg = pct >= 90 ? 'Outstanding! 🏆' : pct >= 70 ? 'Great work! 🎉' : pct >= 40 ? 'Good effort, keep going! 💪' : 'Review the lesson and try again 📖'
    return (
      <div className="animate-pop mx-auto mt-6 max-w-lg rounded-3xl border border-white/10 bg-white/10 p-8 text-center backdrop-blur">
        <div className="text-6xl">{[0, 1, 2].map((s) => <span key={s} className={s < stars ? '' : 'opacity-20 grayscale'}>⭐</span>)}</div>
        <h2 className="mt-3 font-display text-4xl font-extrabold">{msg}</h2>
        <p className="mt-2 text-6xl font-extrabold text-amber-300">{pct}%</p>
        <p className="mt-1 text-white/70">{score} of {items.length} correct · +{score * 10} XP</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => go({ ...view, items: shuffle(items), run: Date.now() })} className="rounded-xl bg-linear-to-r from-fuchsia-500 to-amber-400 px-6 py-3 font-extrabold text-slate-900 hover:scale-105">Try again 🔁</button>
          <button onClick={() => go(id === 'mix' ? { page: 'home' } : { page: 'topic', id })} className="rounded-xl bg-white/10 px-6 py-3 font-bold hover:bg-white/20">{id === 'mix' ? 'Home' : 'Back to topic'}</button>
        </div>
      </div>
    )
  }

  const q = items[i]
  return (
    <div className="mx-auto mt-4 max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3 text-sm font-bold">
        <button onClick={() => go(id === 'mix' ? { page: 'home' } : { page: 'topic', id })} className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">✕ Quit</button>
        <span className="truncate text-white/70">{title}</span>
        <span className="rounded-full bg-amber-400/20 px-3 py-1.5 text-amber-300">🔥 {streak} · ✔ {score}</span>
      </div>
      <div className="mb-6 h-3 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-linear-to-r from-fuchsia-500 to-amber-400 transition-all duration-500" style={{ width: `${((i + (res ? 1 : 0)) / items.length) * 100}%` }} />
      </div>

      <div className={`rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur sm:p-8 ${res && !res.ok ? 'animate-shake' : 'animate-pop'}`}>
        <p className="mb-4 font-bold text-fuchsia-300">{TYPE_ICON[q.t]} {TYPE_LABEL[q.t]} · {i + 1}/{items.length}</p>
        <Question key={i} q={q} onDone={onDone} />
        {res && (
          <div className={`animate-pop mt-6 rounded-2xl p-4 font-bold ${res.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200'}`}>
            {res.ok ? '✅ Correct! +10 XP' : <>❌ Not quite. Answer: <span className="text-white">{res.ans}</span></>}
          </div>
        )}
        {res && (
          <button onClick={next} autoFocus className="mt-4 w-full rounded-2xl bg-white py-3.5 text-lg font-extrabold text-slate-900 transition hover:scale-[1.02]">
            {i + 1 === items.length ? 'See my score 🏁' : 'Next →'}
          </button>
        )}
      </div>
    </div>
  )
}

/* -------------------------------- QUESTIONS -------------------------------- */
function Question({ q, onDone }) {
  const [done, setDone] = useState(false)
  const [sel, setSel] = useState(null)
  const [text, setText] = useState(q.t === 'fix' ? q.q : '')
  const [pool, setPool] = useState(() => (q.t === 'ord' ? shuffle(q.a.split(' ').map((w, k) => ({ w, k }))) : []))
  const [built, setBuilt] = useState([])

  const finish = (ok, ans) => { if (!done) { setDone(true); onDone(ok, ans) } }
  const checkText = () => finish(q.a.some((x) => norm(x) === norm(text)), q.a[0])
  const onEnter = (e) => e.key === 'Enter' && text.trim() && checkText()
  const opt = 'w-full rounded-2xl border-2 px-5 py-3.5 text-left text-lg font-bold transition '
  const state = (isRight, isPicked) => !done ? 'border-white/20 bg-white/5 hover:border-fuchsia-400 hover:bg-white/10' : isRight ? 'border-emerald-400 bg-emerald-500/20' : isPicked ? 'border-rose-400 bg-rose-500/20' : 'border-white/10 opacity-50'

  if (q.t === 'mc') return (
    <div>
      <h2 className="mb-5 text-2xl font-extrabold">{q.q}</h2>
      <div className="grid gap-3">
        {q.o.map((o, k) => (
          <button key={o} disabled={done} onClick={() => { setSel(k); finish(k === q.a, q.o[q.a]) }} className={opt + state(k === q.a, k === sel)}>
            <span className="mr-3 inline-grid h-8 w-8 place-items-center rounded-lg bg-white/15 text-sm">{'ABCD'[k]}</span>{o}
          </button>
        ))}
      </div>
    </div>
  )

  if (q.t === 'tf') return (
    <div>
      <h2 className="mb-5 text-2xl font-extrabold">{q.q}</h2>
      <div className="grid grid-cols-2 gap-3">
        {[[true, '👍 True'], [false, '👎 False']].map(([v, l]) => (
          <button key={l} disabled={done} onClick={() => { setSel(v); finish(v === q.a, q.a ? 'True' : 'False') }} className={opt + 'text-center ' + state(v === q.a, v === sel)}>{l}</button>
        ))}
      </div>
    </div>
  )

  if (q.t === 'fill') {
    const [a, b] = q.q.split('___')
    return (
      <div>
        <h2 className="mb-5 text-2xl font-extrabold leading-loose">
          {a}
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter} disabled={done} autoFocus placeholder="type here" autoComplete="off"
            className="mx-1 w-44 rounded-xl border-b-4 border-fuchsia-400 bg-black/30 px-3 py-1 text-center text-white outline-none focus:border-amber-300" />
          {b}
        </h2>
        {!done && <button disabled={!text.trim()} onClick={checkText} className="rounded-xl bg-fuchsia-500 px-6 py-3 font-extrabold disabled:opacity-40">Check</button>}
      </div>
    )
  }

  if (q.t === 'fix') return (
    <div>
      <p className="mb-2 text-white/70">This sentence has a mistake. Edit it so it is correct:</p>
      <h2 className="mb-4 rounded-2xl bg-rose-500/15 px-4 py-3 text-xl font-extrabold line-through decoration-rose-400">{q.q}</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter} disabled={done} autoFocus
        className="mb-4 w-full rounded-2xl border-2 border-white/20 bg-black/30 px-4 py-3 text-lg font-bold outline-none focus:border-amber-300" />
      {!done && <button disabled={!text.trim()} onClick={checkText} className="rounded-xl bg-fuchsia-500 px-6 py-3 font-extrabold disabled:opacity-40">Check</button>}
    </div>
  )

  // ord
  return (
    <div>
      <p className="mb-3 text-white/70">Tap the words to build the sentence:</p>
      <div className="mb-4 flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-white/25 bg-black/20 p-3">
        {built.map((x) => (
          <button key={x.k} disabled={done} onClick={() => { setBuilt(built.filter((b) => b.k !== x.k)); setPool([...pool, x]) }} className="animate-pop rounded-xl bg-amber-300 px-4 py-2 font-extrabold text-slate-900">{x.w}</button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {pool.map((x) => (
          <button key={x.k} onClick={() => { setPool(pool.filter((p) => p.k !== x.k)); setBuilt([...built, x]) }} className="rounded-xl bg-white/15 px-4 py-2 font-extrabold transition hover:bg-white/25">{x.w}</button>
        ))}
      </div>
      {!done && <button disabled={pool.length > 0} onClick={() => finish(norm(built.map((b) => b.w).join(' ')) === norm(q.a), q.a + '.')} className="rounded-xl bg-fuchsia-500 px-6 py-3 font-extrabold disabled:opacity-40">Check</button>}
    </div>
  )
}
