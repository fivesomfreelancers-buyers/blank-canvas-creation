import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { Trash2, Loader2, Search, ExternalLink, Briefcase, ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { readAllPages } from '@/lib/paginatedRead';
import { chunkExplorePages, moveInExploreOrder } from '@/lib/exploreOrder';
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

const AdminGigs = () => {
  const [gigs, setGigs] = useState<AdminGig[]>([]);
  const [exploreIds, setExploreIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AdminGig | null>(null);
  const [deleting, setDeleting] = useState(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>();

  const fetchGigs = async () => {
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
      setGigs(rows);
      setExploreIds(explore.map(e => e.gig_id));
    } catch (error: any) {
      console.error('Error loading gigs:', error);
      toast({ title: 'Could not load gigs', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGigs();
    const channel = supabase
      .channel(`admin-gigs-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gigs' }, () => {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(fetchGigs, 800);
      })
      .subscribe();
    return () => { clearTimeout(refreshTimer.current); supabase.removeChannel(channel); };
  }, []);

  const byId = useMemo(() => new Map(gigs.map(g => [g.id, g])), [gigs]);
  const pinnedCount = useMemo(() => gigs.filter(g => g.explore_position != null && exploreIds.includes(g.id)).length, [gigs, exploreIds]);
  const q = query.trim().toLowerCase();
  const matches = (g?: AdminGig) => !!g && (!q || g.title?.toLowerCase().includes(q) || g.seller?.toLowerCase().includes(q) || g.category_slug?.toLowerCase().includes(q));
  const pages = useMemo(() => chunkExplorePages(exploreIds), [exploreIds]);
  const hidden = useMemo(() => {
    const inExplore = new Set(exploreIds);
    return gigs.filter(g => !inExplore.has(g.id) && matches(g));
  }, [gigs, exploreIds, q]);

  const move = async (index: number, delta: number) => {
    const pinned = moveInExploreOrder(exploreIds, pinnedCount, index, delta);
    if (!pinned || saving) return;
    const previous = exploreIds;
    const next = [...exploreIds];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setExploreIds(next);
    setSaving(true);
    const { error } = await (supabase as any).rpc('admin_set_explore_order', { _gig_ids: pinned });
    setSaving(false);
    if (error) {
      setExploreIds(previous);
      toast({ title: 'Order not saved', description: error.message, variant: 'destructive' });
      return;
    }
    fetchGigs();
  };

  const resetOrder = async () => {
    setSaving(true);
    const { error } = await (supabase as any).rpc('admin_set_explore_order', { _gig_ids: [] });
    setSaving(false);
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
      setExploreIds(prev => prev.filter(id => id !== target.id));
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

  const GigRow = ({ gig, index }: { gig: AdminGig; index?: number }) => (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 p-2">
      {index !== undefined && (
        <span className="w-7 shrink-0 text-center text-xs font-semibold text-muted-foreground">{index + 1}</span>
      )}
      <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
        {gig.thumbnail_url && <img src={gig.thumbnail_url} alt="" className="h-full w-full object-cover" loading="lazy" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground" title={gig.title}>{gig.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {gig.seller || '—'} · ${Number(gig.base_price ?? 0).toFixed(0)}
          {index !== undefined && index < pinnedCount && <span className="ml-1 text-primary">· pinned</span>}
          {index === undefined && <span className="ml-1">· {gig.status || 'draft'}</span>}
        </p>
      </div>
      {index !== undefined && (
        <div className="flex flex-col">
          <button type="button" aria-label="Move up" disabled={saving || !!q || index === 0}
            onClick={() => move(index, -1)}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30">
            <ChevronUp className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Move down" disabled={saving || !!q || index === exploreIds.length - 1}
            onClick={() => move(index, 1)}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30">
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
      <a href={gigPath(gig)} aria-label="View gig" className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
        <ExternalLink className="h-4 w-4" />
      </a>
      <button type="button" aria-label="Delete gig" onClick={() => setPendingDelete(gig)}
        className="rounded p-1 text-red-500 hover:bg-red-500/10">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gigs</h2>
          <p className="text-sm text-muted-foreground">Each column is one Explore page (18 gigs). Use the arrows to move a gig up or down.</p>
        </div>
        <div className="flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          <Badge variant="outline">{exploreIds.length} in Explore · {pages.length} pages</Badge>
          {pinnedCount > 0 && (
            <Button variant="outline" size="sm" onClick={resetOrder} disabled={saving}>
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
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {pages.map((ids, p) => {
            const visible = ids.map((id, i) => ({ gig: byId.get(id), index: p * 18 + i })).filter(x => matches(x.gig));
            return (
              <Card key={p} className="w-[340px] shrink-0 snap-start">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-base">
                    <span>Page {p + 1}</span>
                    <Badge variant="secondary">{ids.length} gigs</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {visible.length === 0
                    ? <p className="py-6 text-center text-xs text-muted-foreground">No matches</p>
                    : visible.map(({ gig, index }) => <GigRow key={gig!.id} gig={gig!} index={index} />)}
                </CardContent>
              </Card>
            );
          })}
          {hidden.length > 0 && (
            <Card className="w-[340px] shrink-0 snap-start border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>Not in Explore</span>
                  <Badge variant="outline">{hidden.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {hidden.map(gig => <GigRow key={gig.id} gig={gig} />)}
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
