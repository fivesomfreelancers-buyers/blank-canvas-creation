import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/academy';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Note = { id: string; title: string; body: string; note_date: string };
export default function CalendarNotes({ userId, date }: { userId: string; date?: Date }) {
  const [notes, setNotes] = useState<Note[]>([]); const [open, setOpen] = useState(false);
  const [id, setId] = useState<string | null>(null); const [title, setTitle] = useState(''); const [body, setBody] = useState('');
  const [when, setWhen] = useState<Date>(() => date ?? new Date()); const [busy, setBusy] = useState(false);
  const load = async () => { const { data, error } = await db.from('academy_calendar_notes').select('*').eq('instructor_id', userId).order('note_date').limit(1000); if (error) toast.error(error.message); else setNotes(data ?? []); };
  useEffect(() => { load(); }, [userId]);
  const edit = (note?: Note) => { setId(note?.id ?? null); setTitle(note?.title ?? ''); setBody(note?.body ?? ''); setWhen(note ? new Date(`${note.note_date}T12:00:00`) : date ?? new Date()); setOpen(true); };
  const save = async () => {
    if (!title.trim()) return toast.error('Enter a note title.'); setBusy(true);
    const values = { instructor_id: userId, title: title.trim(), body, note_date: format(when, 'yyyy-MM-dd') };
    const { error } = id ? await db.from('academy_calendar_notes').update(values).eq('id', id) : await db.from('academy_calendar_notes').insert(values);
    if (error) toast.error(error.message); else { await load(); setOpen(false); toast.success('Calendar note saved'); } setBusy(false);
  };
  const shown = date ? notes.filter((n) => n.note_date === format(date, 'yyyy-MM-dd')) : notes;
  return <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{date ? format(date, 'PPP') : 'Private calendar notes'}</h3><Button size="sm" variant="outline" onClick={() => edit()}><Plus className="h-4 w-4" />Add note</Button></div>{shown.map((note) => <div key={note.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"><CalendarDays className="mt-1 h-5 w-5 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{note.note_date}</p><p className="break-words font-semibold">{note.title}</p><p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{note.body}</p></div><Button size="icon" variant="ghost" aria-label="Edit note" onClick={() => edit(note)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" aria-label="Delete note" onClick={async () => { if (!confirm('Delete this calendar note?')) return; const { error } = await db.from('academy_calendar_notes').delete().eq('id', note.id); if (error) toast.error(error.message); else load(); }}><Trash2 className="h-4 w-4" /></Button></div>)}{!shown.length && <p className="text-sm text-muted-foreground">No notes {date ? 'for this date' : 'yet'}.</p>}
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>{id ? 'Edit calendar note' : 'New calendar note'}</DialogTitle></DialogHeader><div className="space-y-4"><div className="space-y-1.5"><Label htmlFor="note-title">Title</Label><Input id="note-title" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></div><div className="space-y-1.5"><Label>Date</Label><Popover><PopoverTrigger asChild><Button variant="outline" className="w-full justify-start"><CalendarDays className="h-4 w-4" />{format(when, 'PPP')}</Button></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={when} onSelect={(d) => d && setWhen(d)} className="pointer-events-auto p-3" /></PopoverContent></Popover></div><div className="space-y-1.5"><Label htmlFor="note-body">Notes</Label><Textarea id="note-body" maxLength={10000} rows={5} value={body} onChange={(e) => setBody(e.target.value)} /></div><Button disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save note'}</Button></div></DialogContent></Dialog>
  </section>;
}