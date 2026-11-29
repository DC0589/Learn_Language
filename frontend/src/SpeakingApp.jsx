import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { BookOpen, Check, ChevronRight, Flame, Home, LockKeyhole, Mic, Square, Trophy, Volume2, X, Zap } from 'lucide-react'

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' })
api.interceptors.request.use(config => {
  const token = localStorage.getItem('linguapath_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = mode === 'login' ? { email, password } : { name, email, password }
      const { data } = await api.post(mode === 'login' ? '/login' : '/register', body)
      localStorage.setItem('linguapath_token', data.token)
      onAuth()
    } catch (e) {
      setError(e.response?.data?.detail || 'Unable to connect. Check that the backend is running.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="lp-auth">
    <section className="lp-auth-hero">
      <div className="lp-logo light"><span>K</span> KoeTalk</div>
      <div className="lp-auth-copy"><small>LANGUAGES FOR REAL LIFE</small><h1>Listen. Speak.<br/><em>Connect.</em></h1><p>Find your voice in a new language, one useful conversation at a time.</p></div>
      <div className="lp-auth-dots"><span>Konnichiwa</span><span>Hola</span><span>Bonjour</span><span>Nǐ hǎo</span></div>
    </section>
    <main className="lp-auth-form"><div className="lp-logo mobile"><span>K</span> KoeTalk</div><div className="lp-form-box">
      <small>YOUR SPEAKING JOURNEY</small><h2>{mode === 'login' ? 'Welcome back' : 'Start speaking today'}</h2><p>{mode === 'login' ? 'Sign in to continue practicing.' : 'Create an account to save your progress.'}</p>
      <form onSubmit={submit}>
        {mode === 'register' && <label>Name<input value={name} onChange={e => setName(e.target.value)} minLength="2" required /></label>}
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength="6" required /></label>
        {error && <div className="lp-error" role="alert">{error}</div>}
        <button className="lp-primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<ChevronRight size={18}/></button>
      </form>
      <p className="lp-switch">{mode === 'login' ? 'New to KoeTalk?' : 'Already learning?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
    </div></main>
  </div>
}

function SpeakingLesson({ lesson, onExit, onComplete, saving }) {
  const [index, setIndex] = useState(0)
  const [recordingState, setRecordingState] = useState('idle')
  const [recordingUrl, setRecordingUrl] = useState('')
  const [message, setMessage] = useState('')
  const [verification, setVerification] = useState(null)
  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const urlRef = useRef('')
  const mountedRef = useRef(true)
  const verificationRef = useRef(null)
  const phrase = lesson.tasks[index]

  function clearRecording() {
    verificationRef.current?.abort()
    verificationRef.current = null
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null
      recorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    recorderRef.current = null
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = ''
  }

  async function verifyRecording(blob) {
    const controller = new AbortController()
    verificationRef.current = controller
    setVerification({ status: 'checking' })
    const form = new FormData()
    form.append('lesson_id', lesson.id)
    form.append('phrase_id', phrase.id)
    form.append('audio', blob, 'recording')
    try {
      const { data } = await api.post('/speaking/verify', form, { signal: controller.signal })
      if (verificationRef.current === controller) {
        setVerification({ status: data.matched ? 'matched' : 'retry', personalized: data.personalized })
      }
    } catch (e) {
      if (verificationRef.current === controller && !controller.signal.aborted) {
        const detail = e.response?.data?.detail
        setVerification({ status: 'error', detail: typeof detail === 'string' ? detail : 'Could not check the recording. Check that the backend is running and try again.' })
      }
    } finally {
      if (verificationRef.current === controller) verificationRef.current = null
    }
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      clearRecording()
      window.speechSynthesis?.cancel()
    }
  }, [])

  function listen() {
    setMessage('')
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setMessage('This browser does not support speech playback.')
      return
    }
    const voices = window.speechSynthesis.getVoices()
    const locale = lesson.voice_locale.toLowerCase()
    const voice = voices.find(item => item.lang?.toLowerCase() === locale)
      || voices.find(item => item.lang?.toLowerCase().split('-')[0] === lesson.language)
    if (!voice) {
      setMessage(`No ${lesson.language_name} voice is available yet. Install or enable one in your system settings and try again.`)
      return
    }
    const utterance = new SpeechSynthesisUtterance(phrase.audio)
    utterance.lang = lesson.voice_locale
    utterance.voice = voice
    utterance.rate = 0.85
    utterance.onerror = event => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') setMessage(`Could not play audio. Check your ${lesson.language_name} system voice.`)
    }
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  async function startRecording() {
    setMessage('')
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage('This browser does not support recording. You can still listen and repeat aloud.')
      return
    }
    try {
      setRecordingState('requesting')
      clearRecording()
      setRecordingUrl('')
      setVerification(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder
      const chunks = []
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
      recorder.onerror = () => {
        setMessage('Could not record audio. Please try again.')
        clearRecording()
        setRecordingState('idle')
      }
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop())
        streamRef.current = null
        setRecordingState('idle')
        if (!chunks.length) {
          setMessage('The recording was empty. Try again.')
          return
        }
        const blob = new Blob(chunks, { type: recorder.mimeType || 'application/octet-stream' })
        urlRef.current = URL.createObjectURL(blob)
        setRecordingUrl(urlRef.current)
        verifyRecording(blob)
      }
      recorder.start()
      setRecordingState('recording')
    } catch (e) {
      clearRecording()
      if (!mountedRef.current) return
      setRecordingState('idle')
      setMessage(e.name === 'NotAllowedError' ? 'Allow microphone access in your browser to record.' : 'Could not access your microphone. You can still practice aloud.')
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    setRecordingState('stopping')
  }

  function next() {
    clearRecording()
    setRecordingState('idle')
    setRecordingUrl('')
    setVerification(null)
    setMessage('')
    if (index + 1 < lesson.tasks.length) setIndex(index + 1)
    else onComplete()
  }

  return <section className="lp-lesson">
    <div className="lp-lesson-head"><button aria-label="Exit lesson" onClick={onExit}><X/></button><div><i style={{ width: `${index / lesson.tasks.length * 100}%` }}/></div><span>{index + 1}/{lesson.tasks.length}</span></div>
    <div className="lp-speaking-question">
      <small>LISTEN AND SAY IT OUT LOUD</small>
      <h2>{phrase.prompt}</h2>
      <div className="lp-phrase-card"><span>IN ENGLISH</span><p>{phrase.meaning}</p><span>SAY IT IN {lesson.language_name.toUpperCase()}</span><strong>{phrase.romaji}</strong><button className="lp-sound" onClick={listen}><Volume2/> Listen to the phrase</button></div>
      <p className="lp-speaking-tip">Listen, then repeat at your own pace.{['ja', 'ko', 'zh'].includes(lesson.language) ? ' The spelling above is a pronunciation guide.' : ''}</p>
      <div className="lp-recording">
        <b>Optional: check your speaking</b>
        <p>Record yourself for a local speech recognition check. You can also play back your recording.</p>
        {recordingState === 'recording' ? <button className="lp-sound" onClick={stopRecording}><Square/> Stop recording</button> : <button className="lp-sound" disabled={recordingState !== 'idle'} onClick={startRecording}><Mic/> {recordingState === 'requesting' ? 'Waiting for microphone…' : recordingState === 'stopping' ? 'Preparing recording…' : recordingUrl ? 'Record again' : 'Record my voice'}</button>}
        {recordingUrl && <audio controls src={recordingUrl} aria-label="Your recording"/>}
        {verification && <div className={`lp-verification ${verification.status}`} role={verification.status === 'error' ? 'alert' : 'status'}>
          {verification.status === 'checking' && 'Checking your recording… The first check may take longer while the speech model downloads.'}
          {verification.status === 'matched' && (verification.personalized ? 'Your sentence pattern matched! Your name or country is not checked.' : 'The speech check recognized the practice phrase. Nice work!')}
          {verification.status === 'retry' && 'The speech check could not match the phrase. Listen again and try speaking clearly.'}
          {verification.status === 'error' && verification.detail}
        </div>}
        {verification?.status !== 'checking' && <p>Speech recognition can make mistakes; this is not a pronunciation score.</p>}
      </div>
      {message && <div className="lp-error" role="alert">{message}</div>}
      <button className="lp-primary lp-next-phrase" disabled={recordingState !== 'idle' || saving} onClick={next}>{saving ? 'Saving…' : index === lesson.tasks.length - 1 ? 'Finish practice' : "I've practiced · Next"} <ChevronRight/></button>
    </div>
  </section>
}

export default function SpeakingApp() {
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState(() => localStorage.getItem('koetalk_course') || 'ja-speak')
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('learn')
  const [lesson, setLesson] = useState(null)
  const [stage, setStage] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [earnedXp, setEarnedXp] = useState(0)

  async function refresh() {
    const [me, courses, statsResponse] = await Promise.all([api.get('/me'), api.get('/courses'), api.get('/stats')])
    const speakingCourses = courses.data.filter(item => item.language && item.id.endsWith('-speak'))
    if (!speakingCourses.length) throw new Error('The speaking courses are unavailable. Restart the backend to load them.')
    setUser(me.data.user)
    setCourses(speakingCourses)
    setStats(statsResponse.data)
  }

  async function load() {
    setLoading(true)
    setError('')
    try { await refresh() }
    catch (e) {
      if (e.response?.status === 401) { localStorage.removeItem('linguapath_token'); setUser(null) }
      else setError(e.response?.data?.detail || e.message || 'Could not load your learning path.')
    } finally { setLoading(false) }
  }

  useEffect(() => { if (localStorage.getItem('linguapath_token')) load(); else setLoading(false) }, [])

  async function openLesson(id, stageId) {
    setError('')
    try {
      const { data } = await api.get(`/lessons/${id}`)
      setStage(stageId)
      setLesson(data)
      setView('lesson')
    } catch (e) { setError(e.response?.data?.detail || 'Could not open this lesson.') }
  }

  async function completeLesson() {
    setSaving(true)
    setError('')
    try {
      const { data } = await api.post('/activity/complete', {
        lesson_id: lesson.id,
        answers: lesson.tasks.map(task => task.id),
        xp: lesson.tasks.length * 10
      })
      setStats(current => ({ ...current, ...data }))
      setEarnedXp(data.earned_xp)
      setLesson(null)
      setView('complete')
      try { await refresh() } catch { setError('Practice was saved, but progress could not be refreshed. Reload the page.') }
    } catch (e) { setError(e.response?.data?.detail || 'Could not save your practice. Please try again.') }
    finally { setSaving(false) }
  }

  function logout() {
    localStorage.removeItem('linguapath_token')
    setUser(null); setCourses([]); setLesson(null); setStage(null); setView('learn')
  }

  function chooseCourse(id) {
    localStorage.setItem('koetalk_course', id)
    setCourseId(id)
    setStage(null)
    setLesson(null)
    setError('')
    setView('learn')
  }

  const course = courses.find(item => item.id === courseId) || courses.find(item => item.id === 'ja-speak') || courses[0]
  if (loading) return <div className="lp-loading"><div className="lp-loader">K</div><span>Preparing your speaking practice…</span></div>
  if (!user && !error) return <Auth onAuth={load}/>
  if (!user || !course) return <div className="lp-loading"><div className="lp-error" role="alert">{error}</div><button className="lp-primary" onClick={load}>Try again</button></div>

  const allLessons = course.units.flatMap(unit => unit.lessons)
  const completed = allLessons.filter(item => item.completed)
  const currentStage = course.units.find(unit => unit.id === stage) || course.units[0]
  const stageIndex = course.units.findIndex(unit => unit.id === currentStage?.id)
  const previousLessons = stageIndex > 0 ? course.units[stageIndex - 1].lessons : []
  const selectedStageUnlocked = stageIndex === 0 || (previousLessons.length > 0 && previousLessons.every(item => item.completed))

  return <div className="lp-app">
    <aside className="lp-sidebar"><div className="lp-logo"><span>K</span> KoeTalk</div><nav>
      <button className={view === 'learn' ? 'active' : ''} onClick={() => { setLesson(null); setView('learn') }}><Home/>Learn</button>
      <button className={view === 'practice' ? 'active' : ''} onClick={() => { setLesson(null); setView('practice') }}><Mic/>Review</button>
      <button className={view === 'profile' ? 'active' : ''} onClick={() => { setLesson(null); setView('profile') }}><Trophy/>Profile</button>
    </nav><button className="lp-logout" onClick={logout}>Sign out</button></aside>
    <main className="lp-main">
      <header className="lp-topbar"><div><small>{course.language_name.toUpperCase()} CONVERSATION</small><h1>{view === 'lesson' ? lesson?.title : view === 'practice' ? 'Review phrases' : view === 'profile' ? 'Your progress' : 'Your speaking journey'}</h1></div><div className="lp-stats"><span className="streak"><Flame/> {stats.streak || 0}</span><span className="xp"><Zap/> {stats.xp || 0} XP</span></div></header>
      {error && <div className="lp-error banner" role="alert"><span>{error}</span><button aria-label="Dismiss error" onClick={() => setError('')}><X size={16}/></button></div>}
      {view === 'learn' && <>
        <section className="lp-welcome"><div><small>YOUR VOICE, YOUR JOURNEY</small><h2>Start speaking,<br/>one phrase at a time.</h2><p>Listen, repeat, and build confidence for real conversations.</p><div className="lp-daily"><span><b>{stats.daily_xp || 0}</b> / 20 XP today</span><div><i style={{ width: `${Math.min(100, (stats.daily_xp || 0) * 5)}%` }}/></div></div></div><div className="lp-globe"><span><Mic/></span><i>{course.flag} {course.language_name}</i><b>Let's talk</b></div></section>
        <div className="lp-language-heading"><div><small>EXPLORE A NEW VOICE</small><h3>Choose your language</h3></div><p>Your progress is saved separately for each path.</p></div>
        <div className="lp-languages" aria-label="Speaking languages">{courses.map(item => {
          const lessons = item.units.flatMap(unit => unit.lessons)
          const count = lessons.filter(row => row.completed).length
          return <button key={item.id} className={`lp-language ${course.id === item.id ? 'selected' : ''}`} aria-pressed={course.id === item.id} onClick={() => chooseCourse(item.id)}>
            <span className="lp-language-flag" aria-hidden="true">{item.flag}</span><span className="lp-language-copy"><b>{item.language_name}</b><small>{count}/{lessons.length} lessons</small></span><ChevronRight size={16}/>
          </button>
        })}</div>
        <div className="lp-stage-intro"><div><small>YOUR SPEAKING PATH</small><h3>Learn conversation step by step</h3></div><p>Complete a stage to unlock the next. Progress tracks practice, not fluency.</p></div>
        <div className="lp-stages">{course.units.map((unit, index) => {
          const previous = course.units[index - 1]?.lessons || []
          const unlocked = index === 0 || previous.every(item => item.completed)
          const count = unit.lessons.filter(item => item.completed).length
          return <button key={unit.id} disabled={!unlocked} className={`lp-stage ${unlocked ? 'unlocked' : 'locked'} ${currentStage?.id === unit.id ? 'selected' : ''}`} onClick={() => setStage(unit.id)}>
            <span className="lp-stage-number">{unlocked ? index + 1 : <LockKeyhole/>}</span><span className="lp-stage-copy"><small>STAGE {index + 1}</small><b>{unit.title}</b><span>{count} of {unit.lessons.length} lessons</span><i><em style={{ width: `${count / unit.lessons.length * 100}%` }}/></i></span>
          </button>
        })}</div>
        {currentStage && selectedStageUnlocked && <div className="lp-stage-content"><div className="lp-stage-heading"><div><small>STAGE {stageIndex + 1}</small><h3>{currentStage.title}</h3><p>{currentStage.description}</p></div></div><div className="lp-practice-grid">{currentStage.lessons.map((row, index) => {
          const unlocked = index === 0 || currentStage.lessons[index - 1].completed || row.completed
          return <button key={row.id} disabled={!unlocked} onClick={() => openLesson(row.id, currentStage.id)}><span className="lp-lesson-icon">{row.completed ? <Check/> : unlocked ? <Volume2/> : <LockKeyhole/>}</span><div><h3>{row.title}</h3><p>{row.task_count} phrases · {row.completed ? 'Practiced' : unlocked ? 'Ready to practice' : 'Complete the previous lesson'}</p></div><ChevronRight/></button>
        })}</div></div>}
      </>}
      {view === 'practice' && <section className="lp-practice"><div className="lp-practice-hero"><div><small>KEEP SPEAKING</small><h2>Practice makes progress.</h2><p>Listen and repeat phrases you've already practiced.</p></div><Mic/></div>{completed.length ? <div className="lp-practice-grid">{course.units.flatMap(unit => unit.lessons.filter(item => item.completed).map(row => <button key={row.id} onClick={() => openLesson(row.id, unit.id)}><span className="lp-lesson-icon"><Volume2/></span><div><h3>{row.title}</h3><p>{unit.title} · {row.task_count} phrases</p></div><ChevronRight/></button>))}</div> : <div className="lp-review-empty"><BookOpen/><h3>Your review list is ready to grow</h3><p>Complete your first speaking lesson, then come back to practice.</p><button className="lp-primary" onClick={() => { setStage(course.units[0].id); setView('learn') }}>Start speaking <ChevronRight/></button></div>}</section>}
      {view === 'profile' && <section className="lp-profile"><div className="lp-avatar">{user.name[0]?.toUpperCase()}</div><h2>{user.name}</h2><p>{course.language_name} speaking practice</p><div className="lp-profile-grid"><div><Flame/><strong>{stats.streak || 0}</strong><span>day streak</span></div><div><Zap/><strong>{stats.xp || 0}</strong><span>total XP</span></div><div><Mic/><strong>{completed.length}</strong><span>lessons practiced</span></div><div><Trophy/><strong>{Math.round(completed.length / allLessons.length * 100)}%</strong><span>speaking path</span></div></div><button className="lp-sound" onClick={logout}>Sign out</button></section>}
      {view === 'lesson' && lesson && <SpeakingLesson key={lesson.id} lesson={lesson} saving={saving} onExit={() => { setLesson(null); setView('learn') }} onComplete={completeLesson}/>}
      {view === 'complete' && <section className="lp-complete"><div className="lp-complete-badge"><Trophy/></div><small>PRACTICE COMPLETE</small><h2>Nice speaking, {user.name}!</h2><p>You've practiced these phrases. Keep revisiting them to build confidence.</p><div className="lp-results"><span><Zap/><b>+{earnedXp} XP</b><small>Practice reward</small></span><span><Flame/><b>{stats.streak || 0}</b><small>day streak</small></span><span><Mic/><b>{completed.length}</b><small>lessons practiced</small></span></div><button className="lp-primary" onClick={() => setView('learn')}>Continue <ChevronRight/></button></section>}
    </main>
  </div>
}
