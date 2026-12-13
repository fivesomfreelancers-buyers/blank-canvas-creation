import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { db, signedUrl } from '@/lib/academy';
import { allowedPlaybackTime, rewindTenSeconds } from '@/lib/lessonProgress';

type Props = { lesson: { id: string; title: string }; completed: boolean; onComplete?: () => Promise<void> };
const time = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;

export default function LessonPlayer({ lesson, completed, onComplete }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const watched = useRef(0);
  const lastTime = useRef(0);
  const completing = useRef(false);
  const [content, setContent] = useState<{ video: string | null; file: string | null; text: string | null } | null>(null);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setContent(null); setError(''); setPlaying(false); setElapsed(0); setDuration(0);
    watched.current = 0; lastTime.current = 0; completing.current = false;
    (async () => {
      const { data, error: failure } = await db.from('academy_lesson_content').select('*').eq('lesson_id', lesson.id).maybeSingle();
      if (failure) { if (active) setError(failure.message); return; }
      const [url, file] = await Promise.all([signedUrl('academy-lessons', data?.video_path), signedUrl('academy-lessons', data?.attachment_path)]);
      if (active) {
        if (data?.video_path && !url) setError('Unable to open this video. Please try again.');
        setContent({ video: url, file, text: data?.text_body ?? null });
      }
    })();
    return () => { active = false; };
  }, [lesson.id]);

  const complete = async () => {
    if (completed || completing.current || !onComplete) return;
    completing.current = true; setSaving(true);
    try { await onComplete(); } catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to save progress.'); }
    finally { completing.current = false; setSaving(false); }
  };

  return <section className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
    <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/10 px-5 py-4">
      <h2 className="min-w-0 break-words font-semibold">{lesson.title}</h2>
      {completed && <span className="flex shrink-0 items-center gap-1 text-xs text-primary"><CheckCircle2 className="h-4 w-4" />Completed</span>}
    </div>
    {error && <p role="alert" className="p-4 text-sm text-destructive">{error}</p>}
    {!content ? <div className="flex aspect-video items-center justify-center bg-muted text-sm text-muted-foreground">{error ? 'Lesson unavailable' : 'Loading lesson…'}</div> : <>
      {content.video && <>
        <video ref={video} src={content.video} playsInline muted={muted} preload="metadata" disablePictureInPicture controlsList="nodownload noplaybackrate" className="aspect-video max-h-[calc(100dvh-22rem)] min-h-[220px] w-full bg-black object-contain"
          onContextMenu={(event) => event.preventDefault()}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onRateChange={(event) => { if (event.currentTarget.playbackRate !== 1) event.currentTarget.playbackRate = 1; }}
          onSeeking={(event) => {
            const target = event.currentTarget;
            if (target.currentTime > watched.current + 0.3) target.currentTime = allowedPlaybackTime(target.currentTime, watched.current);
          }}
          onTimeUpdate={(event) => {
            const target = event.currentTarget;
            if (target.seeking) return;
            if (target.currentTime - lastTime.current > 1.5) { target.currentTime = watched.current; return; }
            lastTime.current = target.currentTime;
            watched.current = Math.max(watched.current, target.currentTime);
            setElapsed(target.currentTime);
          }}
          onEnded={() => { if (video.current && watched.current >= video.current.duration - 1) void complete(); }}
          onError={() => setError('This video could not be played. Please reopen the lesson.')} />
        <div className="space-y-3 border-t border-border px-4 py-3">
          <Progress value={duration ? elapsed / duration * 100 : 0} className="h-1.5" />
          <div className="flex flex-wrap items-center gap-2">
            <Button size="icon" aria-label={playing ? 'Pause' : 'Play'} title={playing ? 'Pause' : 'Play'} onClick={() => {
              const target = video.current; if (!target) return;
              if (target.paused) void target.play().catch(() => setError('Unable to play this video.')); else target.pause();
            }}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>
            <Button variant="outline" size="sm" title="Rewind 10 seconds" onClick={() => { if (video.current) { const value = rewindTenSeconds(video.current.currentTime); lastTime.current = value; video.current.currentTime = value; } }}><RotateCcw className="h-4 w-4" />10 s</Button>
            <Button variant="ghost" size="icon" title={muted ? 'Unmute' : 'Mute'} aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</Button>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">{time(elapsed)} / {time(duration)}</span>
            <Button variant="ghost" size="icon" title="Fullscreen" aria-label="Fullscreen" onClick={() => { void video.current?.parentElement?.requestFullscreen().catch(() => {}); }}><Maximize className="h-4 w-4" /></Button>
          </div>
        </div>
      </>}
      <div className="space-y-4 p-5">
        {content.text && <p className="whitespace-pre-wrap text-sm leading-relaxed">{content.text}</p>}
        {content.file && <Button asChild variant="outline" size="sm"><a href={content.file} target="_blank" rel="noreferrer"><FileText className="h-4 w-4" />Lesson material</a></Button>}
        {!content.video && !completed && onComplete && (content.text || content.file) && <Button disabled={saving} onClick={() => void complete()}><CheckCircle2 className="h-4 w-4" />{saving ? 'Saving…' : 'Complete lesson'}</Button>}
        {content.video && !completed && onComplete && elapsed >= duration - 1 && duration > 0 && !playing && <Button disabled={saving} onClick={() => void complete()}>{saving ? 'Saving…' : 'Save completion'}</Button>}
        {!content.video && !content.text && !content.file && <p className="text-sm text-muted-foreground">Lesson content is not available yet.</p>}
      </div>
    </>}
  </section>;
}