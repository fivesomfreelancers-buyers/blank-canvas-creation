import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, MessageSquare, UserPlus, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { inboxPath } from '@/lib/conversations';

interface RequestRow {
  id: string;
  requester_id: string;
  message: string;
  created_at: string;
  gig_id: string | null;
  requesterName?: string;
  requesterImage?: string | null;
  gigTitle?: string | null;
}

export default function ConnectionRequests({ userId }: { userId: string | null }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<{ name: string; conversationId: string; partnerId: string } | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await (supabase as any)
      .from('connection_requests')
      .select('id, requester_id, message, created_at, gig_id')
      .eq('freelancer_id', userId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    if (error) return;
    const rows = (data || []) as RequestRow[];
    const ids = [...new Set(rows.map((row) => row.requester_id))];
    const gigIds = [...new Set(rows.map((row) => row.gig_id).filter(Boolean))] as string[];
    const [profilesResult, gigsResult] = await Promise.all([
      ids.length ? (supabase as any).from('public_profiles').select('id, full_name, username, profile_image_url').in('id', ids) : Promise.resolve({ data: [] }),
      gigIds.length ? supabase.from('gigs').select('id, title').in('id', gigIds) : Promise.resolve({ data: [] }),
    ]);
    const profiles = new Map<string, any>((profilesResult.data || []).map((profile: any) => [profile.id, profile]));
    const gigs = new Map<string, any>((gigsResult.data || []).map((gig: any) => [gig.id, gig]));
    setRequests(rows.map((row) => ({
      ...row,
      requesterName: profiles.get(row.requester_id)?.full_name || profiles.get(row.requester_id)?.username || 'Fivesom member',
      requesterImage: profiles.get(row.requester_id)?.profile_image_url || null,
      gigTitle: row.gig_id ? gigs.get(row.gig_id)?.title || 'Service enquiry' : null,
    })));
  }, [userId]);

  useEffect(() => {
    void load();
    if (!userId) return;
    const channel = supabase
      .channel(`connection-requests-${userId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'connection_requests', filter: `freelancer_id=eq.${userId}`,
      }, () => { void load(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load, userId]);

  const respond = async (request: RequestRow, decision: 'accepted' | 'declined') => {
    setBusy(request.id);
    try {
      const { data, error } = await (supabase as any).rpc('respond_connection_request', {
        _request_id: request.id,
        _decision: decision,
      });
      if (error) throw error;
      if (decision === 'accepted') {
        if (!data?.conversation_id) throw new Error('The conversation could not be confirmed. Please try again.');
        setAccepted({ name: request.requesterName || 'Buyer', conversationId: data.conversation_id, partnerId: request.requester_id });
        toast({ title: 'Connection accepted', description: `${request.requesterName} can now message you directly.` });
      } else {
        toast({ title: 'Request declined' });
      }
      setRequests((current) => current.filter((row) => row.id !== request.id));
    } catch (error: any) {
      toast({ title: 'Could not update request', description: error?.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  if (!requests.length && !accepted) return null;

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between gap-3 text-lg">
          <span className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-primary" />Connection requests</span>
          {requests.length > 0 && <Badge variant="secondary">{requests.length} pending</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {accepted && (
          <div className="flex flex-col gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm font-medium"><Check className="h-4 w-4 text-primary" />You are now connected with {accepted.name}.</p>
            <Button size="sm" variant="outline" onClick={() => navigate(inboxPath(accepted.conversationId), { state: { openConversationId: accepted.conversationId, partnerId: accepted.partnerId } })}>
              <MessageSquare className="mr-2 h-4 w-4" />Open chat
            </Button>
          </div>
        )}
        {requests.map((request) => (
          <article key={request.id} className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-start gap-3">
              <Avatar className="h-11 w-11 shrink-0">
                <AvatarImage src={request.requesterImage || ''} className="object-cover" />
                <AvatarFallback>{(request.requesterName || 'B').slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{request.requesterName}</p>
                  <time className="text-xs text-muted-foreground" dateTime={request.created_at}>{new Date(request.created_at).toLocaleString()}</time>
                </div>
                {request.gigTitle && <p className="mt-0.5 text-xs font-medium text-primary">About: {request.gigTitle}</p>}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-foreground">{request.message}</p>
                <div className="mt-4 flex flex-col gap-2 min-[420px]:flex-row">
                  <Button size="sm" className="flex-1" disabled={busy === request.id} onClick={() => respond(request, 'accepted')}>
                    <Check className="mr-2 h-4 w-4" />{busy === request.id ? 'Saving…' : 'Accept'}
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" disabled={busy === request.id} onClick={() => respond(request, 'declined')}>
                    <X className="mr-2 h-4 w-4" />Decline
                  </Button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </CardContent>
    </Card>
  );
}
