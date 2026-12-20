import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HelpCircle, LifeBuoy, Mail, Megaphone, MessageSquare, Search, Send, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import ChatArea from '@/components/chat/ChatArea';
import ContactSupportForm from '@/components/support/ContactSupportForm';
import SupportFAQ from '@/components/support/SupportFAQ';
import { helpCenterFaqs } from '@/components/support/helpCenterFaqs';
import { useConversations } from '@/hooks/useConversations';

type Tab = 'support' | 'news' | 'faq' | 'contact';
const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: 'support', label: 'Support chat', icon: MessageSquare },
  { key: 'news', label: 'Fivesom News', icon: Megaphone },
  { key: 'faq', label: 'FAQ', icon: HelpCircle },
  { key: 'contact', label: 'Contact', icon: Mail },
];

/** One place in every dashboard to reach Fivesom: support chat, news, FAQ and contact. */
const DashboardHelpCenter: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') as Tab | null;
  const tab: Tab = TABS.some(t => t.key === requested) ? (requested as Tab) : 'support';
  const chat = useConversations('system');
  const [query, setQuery] = useState('');

  const setTab = (next: Tab) => setParams(current => {
    const updated = new URLSearchParams(current);
    updated.set('tab', next);
    return updated;
  });

  // Load the user's existing Support and News conversations when the Help Center opens.
  useEffect(() => { chat.fetchConversations(); }, []);

  const support = chat.systemConversations.find(c => c.kind === 'support');
  const news = chat.systemConversations.find(c => c.kind === 'news');
  const active = tab === 'support' ? support : tab === 'news' ? news : undefined;

  // The existing Support / News conversation (and its history) opens for the chosen tab.
  useEffect(() => {
    if (active && chat.selectedConversationId !== active.conversationId) {
      chat.selectConversation(active.conversationId, active.partnerId);
    }
  }, [active?.conversationId, chat.selectedConversationId]);

  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? helpCenterFaqs.filter(f => `${f.topic} ${f.question} ${f.answer}`.toLowerCase().includes(q)) : helpCenterFaqs;
  }, [query]);

  const unread = (key: Tab) => (key === 'support' ? support?.unreadCount : key === 'news' ? news?.unreadCount : 0) || 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <header className="flex flex-wrap items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><LifeBuoy size={24} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-foreground">Help Center</h1>
          <p className="text-sm text-muted-foreground">Message Fivesom Support, read official news and find quick answers — all in one place.</p>
        </div>
      </header>

      <div role="tablist" aria-label="Help Center sections" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${tab === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary/5'}`}
          >
            <Icon size={16} />{label}
            {unread(key) > 0 && <span className="rounded-full bg-destructive px-1.5 text-[11px] font-semibold text-destructive-foreground">{unread(key)}</span>}
          </button>
        ))}
      </div>

      {(tab === 'support' || tab === 'news') && (
        <section aria-label={tab === 'support' ? 'Fivesom Support conversation' : 'Fivesom News'} className="flex h-[min(72dvh,680px)] min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border bg-card [&>*]:min-h-0">
          {chat.loading && !active ? (
            <p className="m-auto text-sm text-muted-foreground">Loading conversation…</p>
          ) : !active ? (
            <p className="m-auto px-6 text-center text-sm text-muted-foreground">This conversation could not be opened. Please refresh the page or use the Contact tab.</p>
          ) : (
            <ChatArea
              selectedConvo={chat.selectedConvo}
              messages={chat.messages}
              currentUserId={chat.currentUserId}
              selectedKind={tab}
              newMessage={chat.newMessage}
              setNewMessage={chat.setNewMessage}
              showEmojis={chat.showEmojis}
              setShowEmojis={chat.setShowEmojis}
              uploadingImage={chat.uploadingImage}
              messagesEndRef={chat.messagesEndRef}
              fileInputRef={chat.fileInputRef}
              handleSend={chat.handleSend}
              handleImageUpload={chat.handleImageUpload}
              deleteMessage={chat.deleteMessage}
              replaceAttachment={chat.replaceAttachment}
              hideFaq
            />
          )}
        </section>
      )}

      {tab === 'faq' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-foreground"><HelpCircle size={19} className="text-primary" />Frequently asked questions</h2>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input aria-label="Search questions" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search questions…" className="pl-10" />
            </div>
            {faqs.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No question matches your search. Ask us in Support chat.</p>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {faqs.map(f => (
                  <AccordionItem key={f.question} value={f.question}>
                    <AccordionTrigger className="text-left text-sm">
                      <span><span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{f.topic}</span>{f.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-6 text-muted-foreground">{f.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </section>
          <SupportFAQ />
        </div>
      )}

      {tab === 'contact' && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground"><Send size={18} className="text-primary" />Send a message to Fivesom</h2>
            <ContactSupportForm />
          </section>
          <aside className="space-y-3">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-3 font-semibold text-foreground">Important information</h2>
              <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
                <li className="flex gap-2"><MessageSquare size={16} className="mt-1 shrink-0 text-primary" />Replies from our team appear in Support chat and you are notified.</li>
                <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-primary" />Fivesom staff never ask for your password or for payment outside Fivesom.</li>
                <li className="flex gap-2"><Megaphone size={16} className="mt-1 shrink-0 text-primary" />Official announcements are published under Fivesom News.</li>
              </ul>
            </div>
            <a href="mailto:fivesomsupport@gmail.com" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40">
              <Mail size={18} className="text-primary" />fivesomsupport@gmail.com
            </a>
          </aside>
        </div>
      )}
    </div>
  );
};

export default DashboardHelpCenter;
