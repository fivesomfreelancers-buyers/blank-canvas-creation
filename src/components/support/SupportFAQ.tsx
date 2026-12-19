import { useState } from 'react';
import { ArrowLeft, HelpCircle, MessageCircleQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supportFaqs } from './supportFaqs';

/** Local self-service answers; never sends messages or impersonates a staff reply. */
export default function SupportFAQ() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = supportFaqs.find(item => item.id === selectedId);
  const categories = [...new Set(supportFaqs.map(item => item.category))];

  return <section aria-label="Fivesom Support questions" className="min-w-0 rounded-2xl border border-primary/20 bg-card p-4 text-foreground sm:p-5">
    <div className="mb-4 flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><MessageCircleQuestion size={21} /></span>
      <div><h2 className="text-base font-semibold">How can we help?</h2><p className="text-xs text-muted-foreground">Quick answers · Fivesom self-service guide</p></div>
    </div>
    {selected ? <div key={selected.id}>
      <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)} className="mb-3 -ml-2 text-primary"><ArrowLeft size={15} />Back to Questions</Button>
      <div role="status" className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm font-medium">{selected.question}</div>
      <article aria-label="Selected FAQ answer" className="mt-3 min-w-0 space-y-3 rounded-xl bg-muted/40 p-4 text-sm leading-6">
        {selected.answer.split('\n\n').map((block, index) => {
          const lines = block.split('\n');
          const clean = (text: string) => text.replace(/\*\*/g, '');
          if (lines.every(line => /^\d+\. /.test(line))) return <ol key={index} start={Number(lines[0].split('.')[0])} className="list-decimal space-y-2 pl-5">{lines.map((line, i) => <li key={i} className="pl-1">{clean(line.replace(/^\d+\. /, ''))}</li>)}</ol>;
          if (lines.every(line => line.startsWith('- '))) return <ul key={index} className="list-disc space-y-2 pl-5">{lines.map((line, i) => <li key={i}>{clean(line.slice(2))}</li>)}</ul>;
          return <p key={index} className={`whitespace-pre-line break-words ${block.startsWith('**') ? 'font-medium' : 'text-muted-foreground'}`}>{clean(block)}</p>;
        })}
      </article>
      <p className="mt-3 text-xs text-muted-foreground">Still need help? Send a message to Support. Selecting a question does not send a support request.</p>
    </div> : <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Choose one of these 12 questions for step-by-step help.</p>
      {categories.map(category => <div key={category}>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</h3>
        <div className="flex flex-wrap gap-2">{supportFaqs.filter(item => item.category === category).map(item => <Button key={item.id} variant="outline" onClick={() => setSelectedId(item.id)} className="h-auto min-h-11 max-w-full justify-start gap-2 rounded-xl border-primary/25 px-3 py-2 text-left text-xs font-medium leading-5 text-primary hover:bg-primary/10 sm:text-sm"><HelpCircle size={14} className="shrink-0" /><span className="whitespace-normal">{item.question}</span></Button>)}</div>
      </div>)}
    </div>}
  </section>;
}
