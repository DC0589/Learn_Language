import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { BookOpen, Check, ChevronRight, Flame, Heart, Home, LockKeyhole, Mic, Settings, Star, Trophy, Volume2, X, Zap } from 'lucide-react'
import VoiceTutor from './VoiceTutor'

const API = 'http://127.0.0.1:8000/api'
const api = axios.create({ baseURL: API })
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
    event.preventDefault(); setBusy(true); setError('')
    try {
      const body = mode === 'login' ? { email, password } : { name, email, password }
      const { data } = await api.post(mode === 'login' ? '/login' : '/register', body)
      localStorage.setItem('linguapath_token', data.token)
      onAuth(data.user)
    } catch (e) { setError(e.response?.data?.detail || 'Unable to connect to LinguaPath.') }
    finally { setBusy(false) }
  }
  return <div className="lp-auth"><section className="lp-auth-hero"><div className="lp-logo light"><span>L</span> LinguaPath</div><div className="lp-auth-copy"><small>YOUR DAILY LANGUAGE JOURNEY</small><h1>Learn a language.<br/><em>Open a world.</em></h1><p>Build real confidence with bite-sized lessons, guided speaking, and a learning path made for every level.</p></div><div className="lp-auth-dots"><span>Bonjour</span><span>こんにちは</span><span>Hola</span></div></section>
    <main className="lp-auth-form"><div className="lp-logo mobile"><span>L</span> LinguaPath</div><div className="lp-form-box"><small>WELCOME TO LINGUAPATH</small><h2>{mode === 'login' ? 'Ready for another lesson?' : 'Start your journey'}</h2><p>{mode === 'login' ? 'Sign in and keep your streak growing.' : 'Create an account to save your progress.'}</p>
      <form onSubmit={submit}>{mode === 'register' && <label>Name<input value={name} onChange={e => setName(e.target.value)} minLength="2" required placeholder="What should we call you?" /></label>}<label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength="6" required placeholder="At least 6 characters" /></label>{error && <div className="lp-error">{error}</div>}<button className="lp-primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<ChevronRight size={18}/></button></form>
      <p className="lp-switch">{mode === 'login' ? 'New to LinguaPath?' : 'Already learning?' } <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p></div></main></div>
}

export default function DuolingoApp() {
  const [user, setUser] = useState(null), [courses, setCourses] = useState([]), [progress, setProgress] = useState({}), [stats, setStats] = useState({ xp: 0, hearts: 5, streak: 0 })
  const [loading, setLoading] = useState(true), [view, setView] = useState('learn'), [selectedCourse, setSelectedCourse] = useState(null), [selectedStage, setSelectedStage] = useState(null)
  const [lesson, setLesson] = useState(null), [taskIndex, setTaskIndex] = useState(0), [answer, setAnswer] = useState(''), [lessonAnswers, setLessonAnswers] = useState([]), [checked, setChecked] = useState(false), [hearts, setHearts] = useState(5)
  const [dailyXp, setDailyXp] = useState(0), [earnedXp, setEarnedXp] = useState(0), [saving, setSaving] = useState(false), [error, setError] = useState('')

  async function load() {
    try {
      const [me, cs, pr, statsResponse] = await Promise.all([api.get('/me'), api.get('/courses'), api.get('/progress'), api.get('/stats')])
      setUser(me.data.user); setCourses(cs.data); setProgress(pr.data)
      setStats(statsResponse.data); setHearts(statsResponse.data.hearts); setDailyXp(statsResponse.data.daily_xp)
    } catch (_) { localStorage.removeItem('linguapath_token'); setUser(null) }
    finally { setLoading(false) }
  }
  useEffect(() => { const token = localStorage.getItem('linguapath_token'); if (token) load(); else setLoading(false) }, [])

  async function refresh() {
    const [cs, pr, statsResponse] = await Promise.all([api.get('/courses'), api.get('/progress'), api.get('/stats')])
    setCourses(cs.data); setProgress(pr.data); setStats(statsResponse.data)
    setHearts(statsResponse.data.hearts); setDailyXp(statsResponse.data.daily_xp)
  }
  function logout() { localStorage.removeItem('linguapath_token'); setUser(null); setView('learn'); setLesson(null); setSelectedCourse(null); setSelectedStage(null) }
  async function openLesson(id) {
    setError('')
    try { const { data } = await api.get(`/lessons/${id}`); setLesson(data); setTaskIndex(0); setAnswer(''); setLessonAnswers([]); setChecked(false); setView('lesson') } catch (e) { setError(e.response?.data?.detail || 'Could not open that lesson.') }
  }
  const task = lesson?.tasks?.[taskIndex]
  const isCorrect = answer === task?.answer
  function playAudio(text, language) {
    if (!('speechSynthesis' in window)) {
      setError('Audio playback is not supported by this browser.')
      return
    }
    const speech = window.speechSynthesis
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === 'ja' ? 'ja-JP' : 'fr-FR'
    const voice = speech.getVoices().find(item => item.lang?.toLowerCase().startsWith(language))
    if (voice) utterance.voice = voice
    utterance.onerror = () => setError('Audio could not be played. Check that a suitable language voice is installed.')
    speech.cancel()
    speech.speak(utterance)
  }
  function checkAnswer() { if (!answer || checked) return; setChecked(true); if (!isCorrect) setHearts(h => Math.max(0, h - 1)); else setLessonAnswers(previous => [...previous, answer]) }
  function retryTask() { setAnswer(''); setChecked(false) }
  async function nextTask() {
    if (!checked || !isCorrect) return
    if (taskIndex < lesson.tasks.length - 1) { setTaskIndex(i => i + 1); setAnswer(''); setChecked(false); return }
    const gained = lesson.tasks.length * 10
    setSaving(true); setError('')
    try {
      const { data } = await api.post('/activity/complete', { lesson_id: lesson.id, answers: lessonAnswers, xp: gained })
      setStats(current => ({ ...current, ...data })); setHearts(data.hearts); setDailyXp(data.daily_xp)
      setEarnedXp(data.earned_xp); setLesson(null); setView('complete')
    } catch (e) {
      setError(e.response?.data?.detail || 'Could not save your lesson. Please try again.')
      return
    } finally { setSaving(false) }
    try { await refresh() } catch (e) { setError(e.response?.data?.detail || 'Your lesson was saved, but your progress could not be refreshed.') }
  }

  if (loading) return <div className="lp-loading"><div className="lp-loader">L</div><span>Preparing your language journey…</span></div>
  if (!user) return <Auth onAuth={u => { setUser(u); load() }} />

  const activeCourse = courses.find(c => c.id === selectedCourse)
  const completedPct = progress.total_lessons ? Math.round(progress.completed_count / progress.total_lessons * 100) : 0
  const visibleCourses = [...courses].sort((a, b) => (a.id === 'ja' ? -1 : 0) - (b.id === 'ja' ? -1 : 0))
  const groupedStages = activeCourse?.units.reduce((stages, unit) => {
    let stage = stages.find(item => item.level === unit.level)
    if (!stage) {
      stage = { level: unit.level, levelName: unit.level_name, units: [] }
      stages.push(stage)
    }
    stage.units.push(unit)
    return stages
  }, []) || []
  const courseStages = groupedStages.map((stage, index) => {
    const lessons = stage.units.flatMap(unit => unit.lessons)
    const completedLessons = lessons.filter(item => item.completed).length
    const previousLessons = groupedStages[index - 1]?.units.flatMap(unit => unit.lessons) || []
    return {
      ...stage,
      lessonCount: lessons.length,
      completedLessons,
      completed: lessons.length > 0 && completedLessons === lessons.length,
      unlocked: index === 0 || (previousLessons.length > 0 && previousLessons.every(item => item.completed))
    }
  })
  const selectedStageData = courseStages.find(stage => stage.level === selectedStage)
  const stageLessons = selectedStageData?.units.flatMap(unit => unit.lessons) || []
  const reviewLessons = courses.flatMap(course => course.units.flatMap(unit =>
    unit.lessons.filter(lessonRow => lessonRow.completed).map(lessonRow => ({ ...lessonRow, course }))
  ))

  return <div className="lp-app"><aside className="lp-sidebar"><div className="lp-logo"><span>L</span> LinguaPath</div><nav><button className={view === 'learn' ? 'active' : ''} onClick={() => setView('learn')}><Home/>Learn</button><button className={view === 'practice' ? 'active' : ''} onClick={() => setView('practice')}><Zap/>Practice</button><button className={view === 'voice' ? 'active' : ''} onClick={() => setView('voice')}><Mic/>AI Tutor</button><button className={view === 'profile' ? 'active' : ''} onClick={() => setView('profile')}><Trophy/>Profile</button></nav><button className="lp-logout" onClick={logout}>Sign out</button></aside>
    <main className="lp-main"><header className="lp-topbar"><div><small>{view === 'lesson' ? 'LESSON' : 'YOUR JOURNEY'}</small><h1>{view === 'lesson' ? lesson?.title : view === 'voice' ? 'AI conversation' : view === 'practice' ? 'Practice' : view === 'profile' ? 'Your profile' : 'Good to see you'}</h1></div><div className="lp-stats"><span className="streak"><Flame/> {stats.streak || 0}</span><span className="xp"><Zap/> {stats.xp || 0} XP</span><span className="hearts"><Heart/> {hearts}</span></div></header>
      {error && <div className="lp-error banner"><span>{error}</span><button onClick={() => setError('')}><X size={16}/></button></div>}
      {view === 'learn' && !activeCourse && <><section className="lp-welcome"><div><small>DAILY GOAL · 20 XP</small><h2>Your Japanese journey<br/>starts one lesson at a time.</h2><p>Move through five stages, from your first kana to advanced Japanese.</p><div className="lp-daily"><span><b>{dailyXp}</b> / 20 XP today</span><div><i style={{ width: `${Math.min(100, dailyXp * 5)}%` }}/></div></div></div><div className="lp-globe"><span>あ</span><i>こんにちは</i><b>日本語</b></div></section>
        <section className="lp-section-title"><div><small>YOUR COURSES</small><h2>Choose a learning path</h2></div><span>{progress.completed_count || 0} completed</span></section><div className="lp-courses">{visibleCourses.map(course => <button key={course.id} onClick={() => { setSelectedCourse(course.id); setSelectedStage(null); setView('learn') }}><div className="lp-course-head"><span>{course.flag}</span><small>{course.levels} LEVELS</small></div><h3>{course.name}</h3><p>{course.native}</p><div className="lp-course-progress"><i style={{ width: `${course.units.flatMap(u => u.lessons).length ? course.units.flatMap(u => u.lessons).filter(l => l.completed).length / course.units.flatMap(u => u.lessons).length * 100 : 0}%` }}/></div><div className="lp-course-foot"><span><BookOpen/> {course.units.length} units</span><b>Continue <ChevronRight/></b></div></button>)}</div>
      </>}
      {view === 'learn' && activeCourse && <section className="lp-path">
        <button className="lp-back" onClick={() => { setSelectedCourse(null); setSelectedStage(null) }}>← All courses</button>
        <div className="lp-path-banner"><span>{activeCourse.flag}</span><div><small>{activeCourse.native}</small><h2>{activeCourse.name} learning path</h2><p>{activeCourse.description}</p></div></div>
        <div className="lp-stage-intro"><div><small>YOUR ROADMAP</small><h3>Learn step by step</h3></div><p>Complete every lesson in a stage to unlock the next one.</p></div>
        <div className="lp-stages">{courseStages.map((stage, index) => <button key={stage.level} disabled={!stage.unlocked} className={`lp-stage ${stage.completed ? 'completed' : stage.unlocked ? 'unlocked' : 'locked'} ${selectedStage === stage.level ? 'selected' : ''}`} onClick={() => setSelectedStage(stage.level)}>
          <span className="lp-stage-number">{stage.completed ? <Check/> : stage.unlocked ? index + 1 : <LockKeyhole/>}</span>
          <span className="lp-stage-copy"><small>STAGE {index + 1} · {stage.level}</small><b>{stage.levelName}</b><span>{stage.completedLessons} of {stage.lessonCount} lessons</span><i><em style={{ width: `${stage.lessonCount ? stage.completedLessons / stage.lessonCount * 100 : 0}%` }}/></i></span>
          <span className="lp-stage-status">{stage.completed ? 'Mastered' : stage.unlocked ? stage.completedLessons ? 'Continue' : 'Start' : 'Locked'}</span>
        </button>)}</div>
        {selectedStageData && <div className="lp-stage-content">
          <button className="lp-back" onClick={() => setSelectedStage(null)}>← All stages</button>
          <div className="lp-stage-heading"><div><small>STAGE {courseStages.findIndex(stage => stage.level === selectedStageData.level) + 1} · {selectedStageData.level}</small><h3>{selectedStageData.levelName}: {selectedStageData.level === 'N5' ? 'Start with the foundations' : 'Build toward mastery'}</h3></div><span>{selectedStageData.completedLessons}/{selectedStageData.lessonCount} lessons complete</span></div>
          {selectedStageData.units.map((unit, unitIndex) => <div className="lp-unit" key={unit.id}><header><span>UNIT {unitIndex + 1}</span><div><h3>{unit.title}</h3><p>{unit.level_name}</p></div></header><div className="lp-node-row">{unit.lessons.map(lessonRow => { const flatIndex = stageLessons.findIndex(item => item.id === lessonRow.id); const unlocked = selectedStageData.unlocked && (flatIndex === 0 || lessonRow.completed || stageLessons[flatIndex - 1]?.completed); return <button key={lessonRow.id} disabled={!unlocked} className={`${lessonRow.completed ? 'done' : unlocked ? 'current' : 'locked'}`} onClick={() => unlocked && openLesson(lessonRow.id)} title={lessonRow.title}>{lessonRow.completed ? <Check/> : unlocked ? <Star/> : <LockKeyhole/>}<span>{lessonRow.title}</span></button> })}</div></div>)}
        </div>}
      </section>}
      {view === 'practice' && <section className="lp-practice"><div className="lp-practice-hero"><div><small>SMART REVIEW</small><h2>Practice makes progress.</h2><p>Revisit completed lessons to strengthen what you have learned.</p></div><Zap/></div>{reviewLessons.length ? <div className="lp-practice-grid">{reviewLessons.map(lessonRow => <button key={lessonRow.id} onClick={() => { setSelectedCourse(lessonRow.course.id); setSelectedStage(lessonRow.course.units.find(unit => unit.lessons.some(item => item.id === lessonRow.id))?.level); openLesson(lessonRow.id) }}><span>{lessonRow.course.flag}</span><div><h3>{lessonRow.course.name}: {lessonRow.title}</h3><p>Review a completed lesson</p></div><ChevronRight/></button>)}</div> : <div className="lp-review-empty"><BookOpen/><h3>Your review list is ready to grow</h3><p>Complete a lesson to add it here, then come back to practice.</p><button className="lp-primary" onClick={() => { setSelectedCourse('ja'); setSelectedStage('N5'); setView('learn') }}>Start Japanese lessons <ChevronRight/></button></div>}</section>}
      {view === 'voice' && <VoiceTutor api={api} onBack={() => setView('learn')}/>}
      {view === 'profile' && <section className="lp-profile"><div className="lp-avatar">{user.name[0]?.toUpperCase()}</div><h2>{user.name}</h2><p>{user.email}</p><div className="lp-profile-grid"><div><Flame/><strong>{stats.streak || 0}</strong><span>day streak</span></div><div><Zap/><strong>{stats.xp || 0}</strong><span>total XP</span></div><div><BookOpen/><strong>{progress.completed_count || 0}</strong><span>lessons</span></div><div><Trophy/><strong>{completedPct}%</strong><span>overall</span></div></div></section>}
      {view === 'lesson' && lesson && task && <section className="lp-lesson"><div className="lp-lesson-head"><button onClick={() => { setLesson(null); setView('learn') }}><X/></button><div><i style={{ width: `${((taskIndex + (checked && isCorrect ? 1 : 0)) / lesson.tasks.length) * 100}%` }}/></div><span>{taskIndex + 1}/{lesson.tasks.length}</span></div><div className="lp-question"><small>{task.type === 'translate' ? 'TRANSLATE' : 'SELECT THE MEANING'}</small><h2>{task.prompt}</h2><button className="lp-sound" aria-label={`Listen to ${task.audio || task.prompt}`} onClick={() => playAudio(task.audio || task.prompt, lesson.id.startsWith('ja-') ? 'ja' : 'fr')}><Volume2/> Listen</button><div className="lp-options">{task.options.map(option => <button key={option} disabled={checked} onClick={() => setAnswer(option)} className={`${answer === option ? 'chosen' : ''} ${checked && option === task.answer ? 'correct' : ''} ${checked && answer === option && answer !== task.answer ? 'wrong' : ''}`}><span>{option}</span>{checked && option === task.answer && <Check/>}</button>)}</div></div><footer className={checked ? (isCorrect ? 'correct' : 'wrong') : ''}>{checked && <div><strong>{isCorrect ? 'Excellent!' : 'Keep going!'}</strong><p>{isCorrect ? 'That answer is correct.' : `Correct answer: ${task.answer}`} — {task.hint}</p></div>}<button className="lp-primary" disabled={!answer && !checked || saving} onClick={checked && !isCorrect ? retryTask : checked ? nextTask : checkAnswer}>{saving ? 'Saving…' : checked && !isCorrect ? 'Try again' : checked ? (taskIndex === lesson.tasks.length - 1 ? 'Finish lesson' : 'Continue') : 'Check'}<ChevronRight/></button></footer></section>}
      {view === 'complete' && <section className="lp-complete"><div className="lp-complete-badge"><Trophy/></div><small>LESSON COMPLETE</small><h2>Great work, {user.name}!</h2><p>You kept learning and moved closer to your goal.</p><div className="lp-results"><span><Zap/><b>+{earnedXp} XP</b><small>Lesson reward</small></span><span><Flame/><b>{stats.streak || 0}</b><small>day streak</small></span><span><Star/><b>{progress.completed_count || 0}</b><small>lessons</small></span></div><button className="lp-primary" onClick={() => setView('learn')}>Continue <ChevronRight/></button></section>}
    </main></div>
}
