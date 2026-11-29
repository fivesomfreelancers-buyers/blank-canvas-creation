import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Video,CalendarDays,Megaphone} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {db} from '@/lib/academy';
import {useAuth} from '@/hooks/useAuth';
/** Students see only live sessions they were invited to (enforced by database policies). */
export default function LiveSchedule({courseId}:{courseId?:string}){
 const {user}=useAuth();const [sessions,setSessions]=useState<any[]>([]);const [ann,setAnn]=useState<Record<string,any[]>>({});
 const load=async()=>{if(!user)return;let q=db.from('academy_live_sessions').select('*,academy_courses(title)').in('status',['scheduled','live']).order('starts_at');if(courseId)q=q.eq('course_id',courseId);const {data}=await q;const list=data??[];setSessions(list);
  const ids=list.map((s:any)=>s.id);if(!ids.length)return setAnn({});const {data:a}=await db.from('academy_live_announcements').select('*').in('session_id',ids).order('created_at',{ascending:false});const m:Record<string,any[]>={};(a??[]).forEach((x:any)=>(m[x.session_id]||=[]).push(x));setAnn(m);};
 useEffect(()=>{load();if(!user)return;const c=db.channel(`learning-live-${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'academy_live_sessions'},()=>load()).subscribe();return()=>{db.removeChannel(c);};},[user,courseId]);
 if(!user)return null;
 return <section className="space-y-4"><h2 className="text-xl font-bold flex items-center gap-2"><CalendarDays className="h-5 w-5 text-primary"/>My live class invitations</h2>{sessions.length===0?<p className="text-sm text-muted-foreground">No live class invitations right now.</p>:sessions.map(s=><div key={s.id} className="space-y-3 border border-border rounded-xl p-4 bg-card"><div className="flex flex-wrap items-center gap-4"><Video className="h-6 w-6 text-primary"/><div className="flex-1 min-w-0"><p className="font-semibold">{s.title}</p><p className="text-sm text-muted-foreground">{s.academy_courses?.title} · {new Date(s.starts_at).toLocaleString()} · {s.duration_minutes} min</p></div><Button asChild variant={s.status==='live'?'default':'outline'}><Link to={`/academy/classroom/${s.id}`}>{s.status==='live'?'Join Live':'Open classroom'}</Link></Button></div>
  {(s.description||s.notes)&&<p className="whitespace-pre-wrap text-sm text-muted-foreground">{s.description||s.notes}</p>}
  {(ann[s.id]??[]).slice(0,3).map(a=><div key={a.id} className="flex gap-2 rounded-lg bg-muted/60 p-3 text-sm"><Megaphone className="h-4 w-4 shrink-0 text-primary"/><div><p className="whitespace-pre-wrap">{a.body}</p><p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</p></div></div>)}</div>)}</section>;
}
