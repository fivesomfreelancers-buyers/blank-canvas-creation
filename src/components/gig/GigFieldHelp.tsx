import React from 'react';
import { Lightbulb } from 'lucide-react';

const tips: Record<string, { title: string; text: string; example: string }> = {
  'Gig title *': { title: 'Make your first impression count', text: 'Name the service and the result buyers will receive. Use natural search words, check spelling and avoid exaggerated promises.', example: 'I will design a modern logo for your business' },
  'Category *': { title: 'Reach the right buyers', text: 'Choose the closest match to the work you actually deliver, not just a popular category.', example: 'Logo design belongs with design services, not video editing.' },
  'Search tags *': { title: 'Think like your buyer', text: 'Add 3–5 specific, relevant search phrases. Use different terms that describe your service; unrelated tags confuse buyers.', example: 'logo design · brand identity · minimalist logo' },
  'Gig description *': { title: 'Turn interest into confidence', text: 'Explain what you deliver, how you work and what is not included. Be specific and truthful so buyers know what to expect.', example: 'Include your process, file formats and the final deliverables.' },
  'Buyer requirements *': { title: 'Start with the right information', text: 'Ask only for details needed to begin. Clear instructions help avoid delays and repeated questions. Never ask for passwords.', example: 'Brand name, style preferences, reference images and project goals.' },
  FAQs: { title: 'Answer before they ask', text: 'Write one clear question and a direct answer. Explain revisions, source files or what happens after an order.', example: 'Do you include source files? Specify which package includes them.' },
  Images: { title: 'Let your work speak', text: 'Use your own clear, relevant samples. The first image is your cover, so keep its text readable on a phone.', example: 'Show the finished result, a close-up and another work sample.' },
  Video: { title: 'Show your service in action', text: 'Explain your service briefly or demonstrate your work. Use a clear cover image and avoid private client information.', example: 'Introduce the service, show a sample and explain what buyers receive.' },
  Documents: { title: 'Add useful evidence', text: 'Include relevant portfolio documents you have permission to share. Remove confidential details before uploading.', example: 'A short portfolio PDF or an example of your deliverable.' },
  'Package name': { title: 'Name the offer clearly', text: 'Give the package a short name that describes its scope.', example: 'Starter logo or Complete brand kit.' },
  Price: { title: 'Price the actual work', text: 'Set a price that covers your time and the items you promise to deliver.', example: 'More work or extra deliverables should be reflected in the price.' },
  Revisions: { title: 'Set clear boundaries', text: 'Choose how many rounds of changes are included. A revision is a change to the agreed work, not a new project.', example: 'Only promise a number you can realistically provide.' },
  Delivery: { title: 'Promise a realistic timeline', text: 'Allow enough time for the work and your current workload.', example: 'Choose a deadline you can meet after receiving the requirements.' },
  Included: { title: 'Make packages easy to compare', text: 'List at least 3 specific deliverables. Give each active package a genuinely different scope.', example: '2 concepts · transparent PNG · editable source file.' },
};

export const GigAdvice = ({ topic }: { topic: string }) => {
  const tip = tips[topic];
  if (!tip) return null;
  return <aside aria-label={`${topic} guidance`} className="z-30 mt-3 hidden min-w-0 rounded-xl border border-primary/20 bg-card p-4 text-sm shadow-lg group-hover/gig-help:block group-focus-within/gig-help:block lg:absolute lg:left-full lg:top-0 lg:ml-3 lg:mt-0 lg:w-[230px] lg:before:absolute lg:before:-left-1.5 lg:before:top-6 lg:before:h-3 lg:before:w-3 lg:before:rotate-45 lg:before:border-b lg:before:border-l lg:before:border-primary/20 lg:before:bg-card">
    <div className="flex items-start gap-2"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><h4 className="font-semibold leading-5 text-foreground">{tip.title}</h4></div>
    <p className="mt-2 leading-6 text-muted-foreground">{tip.text}</p>
    <p className="mt-3 border-t border-primary/15 pt-3 text-xs leading-5 text-muted-foreground"><span className="font-semibold text-primary">Try this: </span>{tip.example}</p>
  </aside>;
};

export default function GigFieldHelp({ topic, children }: { topic: string; children: React.ReactNode }) {
  return <div className="min-w-0 lg:pr-[246px]"><div className="group/gig-help relative min-w-0"><div className="min-w-0">{children}</div><GigAdvice topic={topic} /></div></div>;
}