import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Copy, Maximize, Trophy, Users, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/academy';
import { useAuth } from '@/hooks/useAuth';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { type ExamQuestion } from '@/lib/academyExams';

type GameState = { title: string; host: boolean; phase: string; index: number; total: number; question: Omit<ExamQuestion, 'correct'> | null; correct: number | null; deadline: string | null; players: number; answers: number; mine: { answer: number; points: number | null } | null; leaderboard: { display_name: string; points: number }[] | null };

export default function ExamGame() {
  const { gameId } = useParams(); const { user } = useAuth();
  const [game, setGame] = useState<GameState | null>(null); const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); const [now, setNow] = useState(Date.now());
  const load = async () => { if (!gameId) return; const { data, error: e } = await db.rpc('academy_exam_state', { _game: gameId }); if (e) setError(e.message); else { setGame(data); setError(''); } };
  useEffect(() => { if (!user || !gameId) return; let alive = true;
    const refresh = async () => { const { data, error: e } = await db.rpc('academy_exam_state', { _game: gameId }); if (alive) { if (e) setError(e.message); else { setGame(data); setError(''); } } };
    const join = async () => { const { data } = await db.rpc('academy_exam_state', { _game: gameId }); if (data && !data.host && data.phase !== 'finished') { const { error: e } = await db.rpc('academy_exam_join', { _game: gameId }); if (e && alive) setError(e.message); } await refresh(); };
    join(); const poll = setInterval(refresh, 3000); const tick = setInterval(() => setNow(Date.now()), 500);
    return () => { alive = false; clearInterval(poll); clearInterval(tick); };
  }, [user, gameId]);
  const control = async (action: string) => { setBusy(true); const { error } = await db.rpc('academy_exam_control', { _game: gameId, _action: action }); if (error) toast.error(error.message); await load(); setBusy(false); };
  const answer = async (index: number) => { if (!game) return; setBusy(true); const { error } = await db.rpc('academy_exam_answer', { _game: gameId, _index: game.index, _answer: index }); if (error) toast.error(error.message); else toast.success('Answer submitted'); await load(); setBusy(false); };
  const seconds = Math.max(0, Math.ceil(((game?.deadline ? new Date(game.deadline).getTime() : 0) - now) / 1000));
  const results = game?.phase === 'results' || game?.phase === 'finished';
  const answerStyles = ['exam-answer-a', 'exam-answer-b', 'exam-answer-c', 'exam-answer-d'];
  return <div className="min-h-dvh bg-background text-foreground">
    <SEO title={`${game?.title ?? 'Course exam'} — Fivesom Academy`} description="Private course exam." canonical={`/academy/exam/${gameId}`} noindex />
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-4 sm:px-8"><Button variant="ghost" asChild><Link to={game?.host ? '/academy/studio' : '/academy'}><ArrowLeft className="h-4 w-4" />Academy</Link></Button><p className="min-w-0 break-words font-semibold">{game?.title ?? 'Course exam'}</p><Button size="icon" variant="outline" aria-label="Fullscreen" onClick={() => { if (document.fullscreenElement) document.exitFullscreen().catch(() => toast.error('Fullscreen unavailable')); else document.documentElement.requestFullscreen().catch(() => toast.error('Fullscreen unavailable')); }}><Maximize className="h-4 w-4" /></Button></header>
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-8 sm:py-10">
      {!user ? <div className="space-y-4 text-center"><h1 className="text-2xl font-bold">Sign in to join your course exam</h1><Button asChild><Link to="/login">Sign in</Link></Button></div> : error ? <p role="alert" className="rounded-lg border border-destructive p-5 text-destructive">{error}</p> : !game ? <p className="text-center text-muted-foreground">Loading exam…</p> : <>
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{game.phase === 'waiting' ? 'Exam lobby' : game.phase === 'finished' ? 'Final results' : `Question ${game.index + 1} / ${game.total}`}</p><div className="flex gap-5 text-sm"><span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{game.players} students</span>{game.phase === 'question' && <span>{game.answers} answers</span>}</div></div>
        {game.phase === 'waiting' ? <section className="space-y-6 py-12 text-center"><div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"><Trophy className="h-10 w-10" /></div><h1 className="break-words text-3xl font-bold">{game.title}</h1><p className="text-muted-foreground">{game.host ? 'Ready when your students are.' : 'Waiting for your instructor to start.'}</p>{game.host && <div className="flex flex-wrap justify-center gap-3"><Button onClick={() => navigator.clipboard.writeText(window.location.href).then(() => toast.success('Exam link copied')).catch(() => toast.error('Unable to copy link'))}><Copy className="h-4 w-4" />Copy student link</Button><Button disabled={busy} onClick={() => control('next')}>Start exam</Button></div>}</section> : game.phase !== 'finished' && game.question && <>
          <div className="space-y-6 py-6 text-center"><h1 className="break-words text-2xl font-bold sm:text-4xl">{game.question.prompt}</h1>{game.phase === 'question' && <div className="mx-auto flex h-20 w-20 items-center justify-center gap-2 rounded-full border-4 border-primary text-2xl font-bold tabular-nums" role="timer"><Clock className="h-5 w-5" />{seconds}</div>}{game.mine && !results && <p className="font-medium text-primary">Answer submitted · waiting for results</p>}</div>
          <div className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">{game.question.options.map((option, i) => <Button key={i} variant="outline" className={`exam-answer min-h-28 w-full justify-start gap-4 whitespace-normal rounded-lg p-5 text-left text-xl ${answerStyles[i]} ${results && game.correct !== i ? 'opacity-50' : ''} ${game.mine?.answer === i ? 'ring-4 ring-ring ring-offset-2 ring-offset-background' : ''}`} disabled={game.host || busy || game.phase !== 'question' || seconds === 0 || !!game.mine} onClick={() => answer(i)}><span className="shrink-0 text-3xl font-bold">{String.fromCharCode(65 + i)}</span><span className="min-w-0 flex-1 break-words">{option}</span>{results && game.correct === i && <CheckCircle2 className="h-7 w-7 shrink-0" />}</Button>)}</div>
          {results && game.mine && <div className="flex items-center justify-center gap-2 text-xl font-bold">{game.mine.points ? <CheckCircle2 className="text-primary" /> : <XCircle className="text-destructive" />}{game.mine.points ? 'Correct!' : 'Not this time'} · +{game.mine.points} points</div>}
          {game.host && <div className="flex flex-wrap justify-end gap-3"><Button variant="outline" disabled={busy} onClick={() => { if (confirm('End this exam now?')) control('finish'); }}>End exam</Button><Button disabled={busy} onClick={() => control(game.phase === 'question' ? 'reveal' : 'next')}>{game.phase === 'question' ? 'Show results' : game.index + 1 === game.total ? 'Finish exam' : 'Next question'}</Button></div>}
        </>}
        {game.leaderboard && <section className="mx-auto max-w-3xl space-y-3 border-t border-border pt-6"><h2 className="flex items-center justify-center gap-2 text-2xl font-bold"><Trophy className="text-primary" />{game.phase === 'finished' ? 'Final leaderboard' : 'Leaderboard'}</h2>{game.leaderboard.map((p, i) => <div key={i} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{i + 1}</span><p className="min-w-0 flex-1 break-words font-semibold">{p.display_name}</p><p className="shrink-0 font-bold tabular-nums">{p.points} pts</p></div>)}{game.leaderboard.length === 0 && <p className="text-center text-muted-foreground">No students have joined yet.</p>}</section>}
      </>}
    </main>
  </div>;
}