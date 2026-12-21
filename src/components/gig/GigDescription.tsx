import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowRight, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { GigData, FAQ } from '../../pages/CreateGig';
import GigFieldHelp from './GigFieldHelp';

interface GigDescriptionProps {
  gigData: GigData;
  updateGigData: (data: Partial<GigData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirstStep?: boolean;
  isLastStep?: boolean;
}

const FormRow = ({ children, title, description, htmlFor }: { children: React.ReactNode; title: string; description: string; htmlFor?: string }) => (
  <div className="grid gap-3 border-b border-border pb-7 md:grid-cols-[190px_minmax(0,1fr)] md:gap-8">
    <div>
      <Label htmlFor={htmlFor} className="text-base font-semibold text-foreground">{title}</Label>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
    <GigFieldHelp topic={title}>{children}</GigFieldHelp>
  </div>
);

const GigDescription = ({ gigData, updateGigData, onNext, onPrevious }: GigDescriptionProps) => {
  const addFAQ = () => { if (gigData.faqs.length < 5) updateGigData({ faqs: [...gigData.faqs, { question: '', answer: '' }] }); };
  const removeFAQ = (index: number) => updateGigData({ faqs: gigData.faqs.filter((_, itemIndex) => itemIndex !== index) });
  const updateFAQ = (index: number, field: keyof FAQ, value: string) => updateGigData({ faqs: gigData.faqs.map((faq, itemIndex) => itemIndex === index ? { ...faq, [field]: value } : faq) });
  const reqLen = (gigData.buyerRequirements || '').trim().length;
  const isValid = gigData.description.trim().length >= 120 && reqLen >= 20;

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Description & requirements</h2>
        <p className="mt-1 text-sm text-muted-foreground">Explain your service and what you need to begin.</p>
      </div>

      <FormRow title="Gig description *" htmlFor="description" description="Describe your process, service and what the buyer will receive. Use at least 120 characters.">
        <Textarea id="description" value={gigData.description} onChange={(e) => updateGigData({ description: e.target.value.slice(0, 1000) })} className="min-h-44 resize-y text-sm leading-6" placeholder="Describe your service, your process, and the final files or results the buyer will receive..." />
        <div className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground">
          <span className={gigData.description.trim().length >= 120 ? 'text-primary' : ''}>{gigData.description.trim().length >= 120 ? 'Minimum reached' : 'Minimum 120 characters'}</span>
          <span>{gigData.description.length}/1000</span>
        </div>
      </FormRow>

      <FormRow title="Buyer requirements *" htmlFor="buyerRequirements" description="List the information, files or access you need from the buyer before starting.">
        <Textarea id="buyerRequirements" value={gigData.buyerRequirements} onChange={(e) => updateGigData({ buyerRequirements: e.target.value })} className="min-h-32 resize-y text-sm leading-6" placeholder="Please provide your company name, preferred colors, industry, and any existing brand materials..." />
        <p className={`mt-2 text-xs ${reqLen >= 20 ? 'text-primary' : 'text-muted-foreground'}`}>{reqLen >= 20 ? 'Minimum reached' : `Minimum 20 characters · ${reqLen}/20`}</p>
      </FormRow>

      <GigFieldHelp topic="FAQs"><section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-foreground">Frequently asked questions <span className="font-normal text-muted-foreground">(optional)</span></h3>
            <p className="mt-1 text-sm text-muted-foreground">Answer common questions before buyers contact you.</p>
          </div>
          <Button type="button" variant="outline" onClick={addFAQ} disabled={gigData.faqs.length >= 5} className="w-full shrink-0 gap-2 sm:w-auto"><Plus className="h-4 w-4" />Add FAQ</Button>
        </div>
        {gigData.faqs.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">No FAQs added yet.</div>
        ) : (
          <div className="mt-4 space-y-4">
            {gigData.faqs.map((faq, index) => (
              <div key={index} className="rounded-lg border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold">Question {index + 1}</span>
                  <Button type="button" onClick={() => removeFAQ(index)} variant="ghost" size="icon" aria-label={`Remove question ${index + 1}`}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="space-y-3">
                  <Input placeholder="Question (e.g. Do you offer source files?)" value={faq.question} onChange={(e) => updateFAQ(index, 'question', e.target.value)} aria-label={`FAQ ${index + 1} question`} />
                  <Textarea placeholder="Write a clear answer..." value={faq.answer} onChange={(e) => updateFAQ(index, 'answer', e.target.value)} className="min-h-24" aria-label={`FAQ ${index + 1} answer`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section></GigFieldHelp>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button onClick={onPrevious} variant="outline" className="w-full gap-2 sm:w-auto"><ArrowLeft className="h-4 w-4" />Back</Button>
        <Button onClick={onNext} disabled={!isValid} className="w-full gap-2 sm:w-auto">Save & continue<ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
};

export default GigDescription;
