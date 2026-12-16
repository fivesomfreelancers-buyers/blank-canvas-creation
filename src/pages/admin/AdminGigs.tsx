import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { gigPath } from '@/lib/urls';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2, Loader2, Search, ExternalLink, Briefcase, GripVertical, RotateCcw } from 'lucide-react';
import { readAllPages } from '@/lib/paginatedRead';
import { chunkExplorePages, reorderExploreOrder, EXPLORE_PAGE_SIZE } from '@/lib/exploreOrder';
import { toast } from '@/hooks/use-toast';
import { deleteGigCompletely, DELETE_GIG_CONFIRM } from '@/lib/deleteGig';

interface AdminGig {
  id: string;
  slug?: string | null;
  title: string;
  status: string | null;
  base_price: number | null;
  created_at: string | null;
  is_vip: boolean | null;
  category_slug: string | null;
  freelancer_id: string;
  thumbnail_url?: string | null;
  explore_position?: number | null;
  seller?: string;
}

interface GigRowProps {
  gig: AdminGig;
  index?: number;
  pinned?: boolean;
  canDrag?: boolean;
  dragging?: boolean;
  over?: 'top' | 'bottom' | null;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  onDragOver?: (e: React.DragEvent, index: number) => void;
  onDrop?: (e: React.DragEvent, index: number) => void;
  onDragEnd?: () => void;
  onDelete: (gig: AdminGig) => void;
}

/** Memoised so dragging one gig only repaints the rows it touches. */
const GigRow = memo(({ gig, index, pinned, canDrag, dragging, over, onDragStart, onDragOver, onDrop, onDragEnd, onDelete }: GigRowProps) => (
  <div
    draggable={canDrag}
    onDragStart={canDrag ? (e) => onDragStart?.(e, index!) : undefined}
    onDragOver={index !== undefined ? (e) => onDragOver?.(e, index) : undefined}
    onDrop={index !== undefined ? (e) => onDrop?.(e, index) : undefined}
    onDragEnd={onDragEnd}
    style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 58px' }}
    className={`relative flex items-center gap-2 rounded-lg border border-border bg-background/60 p-2 transition-[opacity,box-shadow] duration-150 ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''} ${dragging ? 'opacity-40' : ''} ${over === 'top' ? 'shadow-[0_-3px_0_0_hsl(var(--primary))]' : ''} ${over === 'bottom' ? 'shadow-[0_3px_0_0_hsl(var(--primary))]' : ''}`}
  >
    {index !== undefined && (
      <>
        <GripVertical className={`h-4 w-4 shrink-0 ${canDrag ? 'text-muted-foreground' : 'text-muted-foreground/30'}`} aria-hidden />
        <span className="w-6 shrink-0 text-center text-xs font-semibold text-muted-foreground">{index + 1}</span>
      </>
    )}
    <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
      {gig.thumbnail_url && <img src={gig.thumbnail_url} alt="" draggable={false} className="h-full w-full object-cover" loading="lazy" decoding="async" />}
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium text-foreground" title={gig.title}>{gig.title}</p>
      <p className="truncate text-xs text-muted-foreground">
        {gig.seller || '—'} · ${Number(gig.base_price ?? 0).toFixed(0)}
        {pinned && <span className="ml-1 text-primary">· pinned</span>}
        {index === undefined && <span className="ml-1">· {gig.status || 'draft'}</span>}
      </p>
    </div>
    <a href={gigPath(gig)} draggable={false} aria-label="View gig" className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
      <ExternalLink className="h-4 w-4" />
    </a>
    <button type="button" aria-label="Delete gig" onClick={() => onDelete(gig)}
      className="rounded p-1 text-red-500 hover:bg-red-500/10">
      <Trash2 className="h-4 w-4" />
    </button>
  </div>
));
GigRow.displayName = 'GigRow';

const AdminGigs = () => {
  const [gigs, setGigs] = useState<AdminGig[]>([]);
  const [exploreIds, setExploreIds] = useState<string[]>([]);
  const [pinnedCount, setPinnedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(0);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AdminGig | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>();
  const idsRef = useRef<string[]>([]);
  const pinnedRef = useRef(0);
  const fromRef = useRef<number | null>(null);
  const muteUntil = useRef(0);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const scroller = useRef<HTMLDivElement>(null);

  const setOrder = (ids: string[], pinned: number) => {
    idsRef.current = ids;
    pinnedRef.current = pinned;
    setExploreIds(ids);
    setPinnedCount(pinned);
  };

  const fetchGigs = useCallback(async () => {
    try {
      const [rows, explore] = await Promise.all([
        readAllPages<AdminGig>((from, to) => (supabase as any)
          .from('gigs')
          .select('id, slug, title, status, base_price, created_at, is_vip, category_slug, freelancer_id, thumbnail_url, explore_position')
          .order('id').range(from, to)),
        readAllPages<{ gig_id: string }>(async (from, to) => (supabase as any).rpc('search_gigs', {
          p_query: '', p_limit: to - from + 1, p_offset: from,
        })),
      ]);
      const freelancerIds = [...new Set(rows.map(r => r.freelancer_id).filter(Boolean))];
      if (freelancerIds.length) {
        const freelancers = await readAllPages<{ id: string; user_id: string }>((from, to) =>
          supabase.from('freelancers').select('id, user_id').in('id', freelancerIds).order('id').range(from, to));
        const userIds = [...new Set(freelancers.map(f => f.user_id))];
        const { data: profiles } = await supabase.from('profiles').select('id, full_name, username').in('id', userIds);
        const nameByUser = new Map((profiles || []).map(p => [p.id, p.full_name || p.username || 'Unknown']));
        const byFreelancer = new Map(freelancers.map(f => [f.id, nameByUser.get(f.user_id) || 'Unknown']));
        rows.forEach(r => { r.seller = byFreelancer.get(r.freelancer_id) || 'Unknown'; });
      }
      const ids = explore.map(e => e.gig_id);
      const inExplore = new Set(ids);
      setGigs(rows);
      setOrder(ids, rows.filter(g => g.explore_position != null && inExplore.has(g.id)).length);
    } catch (error: any) {
      console.error('Error loading gigs:', error);
      toast({ title: 'Could not load gigs', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGigs();
    const channel = supabase
      .channel(`admin-gigs-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gigs' }, () => {
        // Our own reorder saves touch many rows; the screen already shows that order.
        if (Date.now() < muteUntil.current) return;
        clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(fetchGigs, 800);
      })
      .subscribe();
    return () => { clearTimeout(refreshTimer.current); supabase.removeChannel(channel); };
  }, [fetchGigs]);

  const byId = useMemo(() => new Map(gigs.map(g => [g.id, g])), [gigs]);
  const q = query.trim().toLowerCase();
  const matches = (g?: AdminGig) => !!g && (!q || g.title?.toLowerCase().includes(q) || g.seller?.toLowerCase().includes(q) || g.category_slug?.toLowerCase().includes(q));
  const pages = useMemo(() => chunkExplorePages(exploreIds), [exploreIds]);
  const hidden = useMemo(() => {
    const inExplore = new Set(exploreIds);
    return gigs.filter(g => !inExplore.has(g.id) && matches(g));
  }, [gigs, exploreIds, q]);

  const applyMove = useCallback((from: number, to: number) => {
    const result = reorderExploreOrder(idsRef.current, pinnedRef.current, from, to);
    if (!result) return;
    setOrder(result.order, result.pinned.length);
    setSaving(n => n + 1);
    muteUntil.current = Date.now() + 15000;
    // Saves run one after another so the last drop always wins on the server.
    saveQueue.current = saveQueue.current.then(async () => {
      const { error } = await (supabase as any).rpc('admin_set_explore_order', { _gig_ids: result.pinned });
      muteUntil.current = Date.now() + 3000;
      setSaving(n => n - 1);
      if (error) {
        toast({ title: 'Order not saved', description: error.message, variant: 'destructive' });
        fetchGigs();
      }
    });
  }, [fetchGigs]);

  const endDrag = useCallback(() => {
    fromRef.current = null;
    setDragFrom(null);
    setOverIndex(null);
  }, []);

  const onRowDragStart = useCallback((e: React.DragEvent, index: number) => {
    fromRef.current = index;
    setDragFrom(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  }, []);

  const onRowDragOver = useCallback((e: React.DragEvent, index: number) => {
    if (fromRef.current == null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverIndex(prev => (prev === index ? prev : index));
  }, []);

  const onRowDrop = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    const from = fromRef.current;
    endDrag();
    if (from != null) applyMove(from, index);
  }, [applyMove, endDrag]);

  /** Keep the page columns scrolling while a gig is held near the left or right edge. */
  const onScrollerDragOver = (e: React.DragEvent) => {
    const el = scroller.current;
    if (!el || fromRef.current == null) return;
    const box = el.getBoundingClientRect();
    if (e.clientX > box.right - 90) el.scrollLeft += 24;
    else if (e.clientX < box.left + 90) el.scrollLeft -= 24;
  };

  const resetOrder = async () => {
    setSaving(n => n + 1);
    const { error } = await (supabase as any).rpc('admin_set_explore_order', { _gig_ids: [] });
    setSaving(n => n - 1);
    if (error) { toast({ title: 'Could not reset', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Explore order reset', description: 'Gigs now follow the automatic ranking.' });
    fetchGigs();
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setDeleting(true);
    try {
      await deleteGigCompletely(target.id);
      setGigs(prev => prev.filter(g => g.id !== target.id));
      setPendingDelete(null);
      toast({ title: 'Gig deleted', description: 'The gig, its related records and files were permanently removed.' });
      fetchGigs();
    } catch (error: any) {
      console.error('Error deleting gig:', error);
      toast({ title: 'Error', description: error?.message || 'Failed to delete gig. Please try again.', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const canDrag = !q;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gigs</h2>
          <p className="text-sm text-muted-foreground">Each column is one Explore page (18 gigs). Drag a gig and drop it where it should appear.</p>
        </div>
        <div className="flex items-center gap-2">
          {saving > 0 && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          <Badge variant="outline">{exploreIds.length} in Explore · {pages.length} pages</Badge>
          {pinnedCount > 0 && (
            <Button variant="outline" size="sm" onClick={resetOrder} disabled={saving > 0}>
              <RotateCcw className="w-4 h-4 mr-1" />Automatic order
            </Button>
          )}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, seller or category" className="pl-9" />
      </div>
      {q && <p className="text-xs text-muted-foreground">Clear the search to move gigs.</p>}

      {loading ? (
        <div className="py-12 text-center text-muted-foreground flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />Loading gigs…
        </div>
      ) : gigs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center space-y-3">
            <Briefcase className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">No gigs found.</p>
          </CardContent>
        </Card>
      ) : (
        <div ref={scroller} onDragOver={onScrollerDragOver} className="flex items-start gap-4 overflow-x-auto pb-4">
          {pages.map((ids, p) => {
            const visible = ids.map((id, i) => ({ gig: byId.get(id), index: p * EXPLORE_PAGE_SIZE + i })).filter(x => matches(x.gig));
            const first = p * EXPLORE_PAGE_SIZE;
            return (
              <Card key={p} className="w-[340px] shrink-0">
                <CardHeader
                  className="pb-2"
                  onDragOver={canDrag ? (e) => onRowDragOver(e, first) : undefined}
                  onDrop={canDrag ? (e) => onRowDrop(e, first) : undefined}
                >
                  <CardTitle className="flex items-center justify-between text-base">
                    <span>Page {p + 1}</span>
                    <Badge variant="secondary">{ids.length} gigs</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {visible.length === 0
                    ? <p className="py-6 text-center text-xs text-muted-foreground">No matches</p>
                    : visible.map(({ gig, index }) => (
                      <GigRow
                        key={gig!.id}
                        gig={gig!}
                        index={index}
                        pinned={index < pinnedCount}
                        canDrag={canDrag}
                        dragging={dragFrom === index}
                        over={overIndex === index && dragFrom !== null && dragFrom !== index ? (dragFrom < index ? 'bottom' : 'top') : null}
                        onDragStart={onRowDragStart}
                        onDragOver={onRowDragOver}
                        onDrop={onRowDrop}
                        onDragEnd={endDrag}
                        onDelete={setPendingDelete}
                      />
                    ))}
                </CardContent>
              </Card>
            );
          })}
          {hidden.length > 0 && (
            <Card className="w-[340px] shrink-0 border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>Not in Explore</span>
                  <Badge variant="outline">{hidden.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {hidden.map(gig => <GigRow key={gig.id} gig={gig} onDelete={setPendingDelete} />)}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && !deleting && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this gig?</AlertDialogTitle>
            <AlertDialogDescription>
              {DELETE_GIG_CONFIRM}
              {pendingDelete?.title && (
                <span className="block mt-2 font-medium text-foreground break-words">{pendingDelete.title}</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting…</> : 'Delete permanently'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminGigs;
