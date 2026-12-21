import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, X } from 'lucide-react';
import { GigData } from '../../pages/CreateGig';
import { CATEGORIES, getCategoryBySlug } from '@/lib/categories';
import GigFieldHelp from './GigFieldHelp';
import { gigTitleFeedback } from '@/lib/gigTitleFeedback';

interface GigOverviewProps {
  gigData: GigData;
  updateGigData: (data: Partial<GigData>) => void;
  onNext: () => void;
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

const selectClass = 'h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring';

const GigOverview = ({ gigData, updateGigData, onNext }: GigOverviewProps) => {
  const [newTag, setNewTag] = useState('');
  const activeCategory = getCategoryBySlug(gigData.category);
  const titleIssues = gigTitleFeedback(gigData.title);

  const addTag = () => {
    const tag = newTag.trim();
    if (tag && gigData.tags.length < 5 && !gigData.tags.includes(tag)) {
      updateGigData({ tags: [...gigData.tags, tag] });
      setNewTag('');
    }
  };

  const isValid = Boolean(gigData.title.trim() && gigData.category && gigData.subcategory && gigData.tags.length >= 3);

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Gig overview</h2>
        <p className="mt-1 text-sm text-muted-foreground">Start with the service buyers will see in search.</p>
      </div>

      <FormRow title="Gig title *" htmlFor="title" description="Write a clear title with the words buyers are most likely to search for.">
        <Input
          id="title"
          value={gigData.title}
          onChange={(e) => updateGigData({ title: e.target.value })}
          className={`h-20 items-start pb-8 pt-3 text-base ${titleIssues.length ? 'border-destructive text-destructive focus-visible:ring-destructive' : ''}`}
          spellCheck
          aria-invalid={titleIssues.length > 0}
          aria-describedby="title-feedback title-count"
          placeholder="I will design a professional modern logo"
          maxLength={80}
        />
        <p id="title-count" className="-mt-7 pr-3 text-right text-xs text-muted-foreground">{gigData.title.length} / 80 max</p>
        <div id="title-feedback" aria-live="polite" className="mt-4 space-y-1 text-xs leading-5 text-destructive">
          {titleIssues.map((issue) => <p key={issue}>{issue}</p>)}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Writing hints check common mistakes; also use your browser’s spelling suggestions.</p>
      </FormRow>

      <FormRow title="Category *" htmlFor="category" description="Choose the category and subcategory that best match your service.">
        <div className="grid gap-3 sm:grid-cols-2">
          <select id="category" value={gigData.category} onChange={(e) => updateGigData({ category: e.target.value, subcategory: '' })} className={selectClass} aria-label="Service category">
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => <option key={cat.slug} value={cat.slug}>{cat.name}</option>)}
          </select>
          <select id="subcategory" value={gigData.subcategory} onChange={(e) => updateGigData({ subcategory: e.target.value })} className={selectClass} disabled={!gigData.category} aria-label="Service subcategory">
            <option value="">Select a subcategory</option>
            {activeCategory?.subcategories.map((subcat) => <option key={subcat.slug} value={subcat.slug}>{subcat.name}</option>)}
          </select>
        </div>
      </FormRow>

      <FormRow title="Search tags *" description="Add 3–5 relevant keywords so the right buyers can find your Gig.">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
            className="h-11 flex-1"
            placeholder="Type a keyword and press Enter"
            maxLength={20}
            disabled={gigData.tags.length >= 5}
            aria-label="New search tag"
          />
          <Button type="button" variant="outline" onClick={addTag} disabled={!newTag.trim() || gigData.tags.length >= 5} className="h-11">Add tag</Button>
        </div>
        {gigData.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {gigData.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1.5 px-3 py-1.5">
                {tag}
                <button type="button" onClick={() => updateGigData({ tags: gigData.tags.filter((item) => item !== tag) })} aria-label={`Remove ${tag}`} className="rounded-full hover:text-destructive"><X className="h-3 w-3" /></button>
              </Badge>
            ))}
          </div>
        )}
        <p className="mt-2 text-xs text-muted-foreground">{gigData.tags.length}/5 added{gigData.tags.length < 3 ? ` · ${3 - gigData.tags.length} more required` : ''}</p>
      </FormRow>

      <div className="flex justify-end pt-1">
        <Button onClick={onNext} disabled={!isValid} className="w-full gap-2 sm:w-auto">
          Save & continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default GigOverview;
