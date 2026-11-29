import { supabase } from '@/integrations/supabase/client';

export type ConnectionStatus = 'none' | 'pending' | 'accepted' | 'declined';
export interface ConnectionState {
  status: ConnectionStatus;
  conversation_id?: string | null;
  request_id?: string;
  message?: string;
}

/** Inbox route that works for every role, including neutral members. */
export const INBOX_PATH = '/inbox';

export function inboxPath(conversationId?: string | null) {
  return conversationId ? `${INBOX_PATH}?c=${encodeURIComponent(conversationId)}` : INBOX_PATH;
}

export async function getConnectionState(freelancerUserId: string): Promise<ConnectionState> {
  const { data, error } = await (supabase as any).rpc('get_connection_state', {
    _freelancer_user_id: freelancerUserId,
  });
  if (error) throw error;
  return (data || { status: 'none' }) as ConnectionState;
}

/** Sends a request; the server creates no direct conversation until accepted. */
export async function getOrCreateAgreementConversation(agreementId: string): Promise<string> {
  const { data, error } = await (supabase as any).rpc('get_or_create_agreement_conversation', {
    _agreement_id: agreementId,
  });
  if (error) throw error;
  if (!data) throw new Error('Could not confirm the project conversation.');
  return data as string;
}

export async function requestConnection(
  freelancerUserId: string,
  message: string,
  gigId?: string,
): Promise<ConnectionState> {
  const { data, error } = await (supabase as any).rpc('request_connection', {
    _freelancer_user_id: freelancerUserId,
    _message: message,
    _gig_id: gigId || null,
  });
  if (error) throw error;
  return data as ConnectionState;
}
