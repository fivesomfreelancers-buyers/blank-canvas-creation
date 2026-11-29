import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Clock3, Loader2, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { assertSafeContent } from '@/lib/contentSafety';
import { connectionQuestions } from '@/lib/connectionQuestions';
import {
  ConnectionState,
  getConnectionState,
  inboxPath,
  requestConnection,
} from '@/lib/conversations';
import { cn } from '@/lib/utils';

interface Props {
  freelancerUserId: string;
  freelancerName: string;
  gigId?: string;
  category?: string;
  className?: string;
  onAccepted?: () => void;
  onRequestSent?: () => void;
}

export default function ConnectionRequestPanel({
  freelancerUserId,
  freelancerName,
  gigId,
  category,
  className,
  onAccepted,
  onRequestSent,
}: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const questions = useMemo(() => connectionQuestions(category), [category]);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<ConnectionState>({ status: 'none' });
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  const loadState = useCallback(async () => {
    if (!user) { setState({ status: 'none' }); return; }
    setChecking(true);
    try {
      setState(await getConnectionState(freelancerUserId));
    } catch {
      // The request form remains available; the server gives a detailed error on submit.
    } finally {
      setChecking(false);
    }
  }, [freelancerUserId, user]);

  useEffect(() => { void loadState(); }, [loadState]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`connection-state-${user.id}-${freelancerUserId}`)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'connection_requests',
        filter: `freelancer_id=eq.${freelancerUserId}`,
      }, (payload) => {
        if ((payload.new as any).requester_id === user.id) void loadState();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [freelancerUserId, loadState, user]);

  const openConversation = (conversationId?: string | null) => {
    if (!conversationId) return;
    onAccepted?.();
    navigate(inboxPath(conversationId), {
      state: { openConversationId: conversationId, partnerId: freelancerUserId },
    });
  };

  const submit = async () => {
    if (!user) {
      toast({ title: 'Please log in', description: 'Log in or create an account to connect with this freelancer.' });
      return;
    }
    const text = message.trim();
    if (!text) {
      toast({ title: 'Choose a question or write a message', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      await assertSafeContent('message', text, gigId);
      const result = await requestConnection(freelancerUserId, text, gigId);
      setState(result);
      if (result.status === 'accepted') {
        openConversation(result.conversation_id);
        return;
      }
      setMessage('');
      onRequestSent?.();
      toast({
        title: 'Connection request sent',
        description: `${freelancerName} can now accept your request from their dashboard.`,
      });
    } catch (error: any) {
      toast({
        title: 'Request not sent',
        description: error?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (user?.id === freelancerUserId) return null;

  if (state.status === 'accepted') {
    return (
      <div className={cn('flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
        <div>
          <p className="flex items-center gap-2 font-semibold text-foreground"><Check className="h-4 w-4 text-primary" />You are connected</p>
          <p className="mt-1 text-sm text-muted-foreground">Continue your direct conversation with {freelancerName}.</p>
        </div>
        <Button type="button" onClick={() => openConversation(state.conversation_id)}>
          <MessageSquare className="mr-2 h-4 w-4" />Open messages
        </Button>
      </div>
    );
  }

  if (state.status === 'pending') {
    return (
      <div className={cn('rounded-lg border border-primary/20 bg-primary/5 p-4', className)}>
        <p className="flex items-center gap-2 font-semibold text-foreground"><Clock3 className="h-4 w-4 text-primary" />Request pending</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {freelancerName} needs to accept before direct messaging opens. Your request is saved.
        </p>
        {state.message && <p className="mt-3 whitespace-pre-wrap rounded-md bg-background p-3 text-sm text-foreground">{state.message}</p>}
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>Choose a prepared question or write your own. Direct chat opens after {freelancerName} accepts.</p>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Quick questions</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {questions.map((question) => (
            <button
              key={question}
              type="button"
              aria-pressed={message === question}
              onClick={() => setMessage(question)}
              className={cn(
                'min-h-11 rounded-lg border border-border bg-background px-3 py-2.5 text-left text-sm leading-5 text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                message === question && 'border-primary bg-primary/10',
              )}
            >
              {question}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor={`connection-message-${freelancerUserId}`} className="mb-2 block text-sm font-medium text-foreground">Your message</label>
        <Textarea
          id={`connection-message-${freelancerUserId}`}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={1200}
          rows={3}
          placeholder={`Tell ${freelancerName} about your project…`}
          className="resize-y"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">{message.length}/1200</p>
      </div>
      <Button type="button" className="w-full" onClick={submit} disabled={loading || checking || !message.trim()}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        {loading ? 'Sending request…' : state.status === 'declined' ? 'Send a new request' : 'Send connection request'}
      </Button>
    </div>
  );
}
