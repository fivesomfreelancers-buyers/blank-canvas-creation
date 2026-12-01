import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { db } from '@/lib/academy';
import { Avatar, usePeople } from './people';

type Post = { id: string; author_id: string; body: string; created_at: string };

type Props = {
  courseId: string;
  userId: string;
  instructorId?: string;
  heading?: string;
};

/** One course-wide conversation shared by the instructor and every enrolled student. */
export default function CourseChat({ courseId, userId, instructorId, heading = 'Course chat' }: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const people = usePeople(posts.map((post) => post.author_id));

  const load = useCallback(async () => {
    const { data, error } = await db
      .from('academy_community_posts')
      .select('id,author_id,body,created_at')
      .eq('course_id', courseId)
      .order('created_at', { ascending: true })
      .limit(200);
    if (!error) setPosts(data ?? []);
    setLoading(false);
  }, [courseId]);

  useEffect(() => {
    setLoading(true);
    load();
    const channel = db
      .channel(`course-chat-${courseId}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'academy_community_posts', filter: `course_id=eq.${courseId}` },
        load,
      )
      .subscribe((status: string) => setLive(status === 'SUBSCRIBED'));
    // A quiet fallback also recovers messages after a dropped websocket connection.
    const fallback = window.setInterval(load, 15000);
    return () => {
      window.clearInterval(fallback);
      db.removeChannel(channel);
    };
  }, [courseId, load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' });
  }, [posts.length]);

  const send = async () => {
    const message = body.trim();
    if (!message || busy) return;
    setBusy(true);
    const { error } = await db.from('academy_community_posts').insert({
      course_id: courseId,
      author_id: userId,
      body: message,
    });
    setBusy(false);
    if (error) {
      toast.error('Could not send your message. Please try again.');
      return;
    }
    setBody('');
    await load();
  };

  const remove = async (id: string) => {
    const { error } = await db.from('academy_community_posts').delete().eq('id', id);
    if (error) toast.error('Could not delete this message.');
    else await load();
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card" aria-label={heading}>
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <h3 className="flex items-center gap-2 font-semibold"><MessageSquare className="h-4 w-4 text-primary" />{heading}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Chat with your instructor and classmates</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className={`h-2 w-2 rounded-full ${live ? 'bg-primary' : 'bg-muted-foreground'}`} />
          {live ? 'Live' : 'Connecting'}
        </span>
      </header>

      <div className="h-[65vh] min-h-[460px] space-y-4 overflow-y-auto bg-muted/20 p-4 sm:p-6" aria-live="polite">
        {loading ? (
          <div className="flex h-full items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : posts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageSquare className="mb-2 h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">Start the conversation</p>
            <p className="mt-1 text-xs text-muted-foreground">Ask a question or say hello to your classmates.</p>
          </div>
        ) : posts.map((post) => {
          const mine = post.author_id === userId;
          const isInstructor = post.author_id === instructorId;
          const person = people[post.author_id];
          return (
            <article key={post.id} className={`flex items-start gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
              <Avatar person={person} size={36} />
              <div className={`max-w-[75%] space-y-1 ${mine ? 'items-end text-right' : ''}`}>
                <div className={`flex items-center gap-2 text-[11px] text-muted-foreground ${mine ? 'justify-end' : ''}`}>
                  <span className="font-medium text-foreground">{mine ? 'You' : person?.full_name ?? (isInstructor ? 'Instructor' : 'Student')}</span>
                  {isInstructor && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">Instructor</span>}
                  <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
                <div className={`group relative rounded-2xl px-4 py-2.5 text-left shadow-sm ${mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md border border-border bg-card'}`}>
                  <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{post.body}</p>
                  {(mine || userId === instructorId) && (
                    <button
                      type="button"
                      aria-label="Delete chat message"
                      onClick={() => remove(post.id)}
                      className={`absolute top-1/2 -translate-y-1/2 rounded-md p-1.5 opacity-0 transition-opacity hover:bg-muted focus:opacity-100 group-hover:opacity-100 ${mine ? '-left-9 text-muted-foreground' : '-right-9 text-muted-foreground'}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-end gap-2 border-t border-border bg-card p-3 sm:p-4">
        <Textarea
          aria-label="Course chat message"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
          placeholder="Write a message…"
          maxLength={2000}
          rows={1}
          className="max-h-32 min-h-11 resize-none rounded-3xl bg-muted/40 px-4 py-3"
        />
        <Button type="button" size="icon" className="h-11 w-11 shrink-0 rounded-full" onClick={send} disabled={busy || !body.trim()} aria-label="Send chat message">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </section>
  );
}
