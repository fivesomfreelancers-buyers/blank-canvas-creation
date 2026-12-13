import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HOME_FAQ } from '@/lib/seo/homeFaq';
import ScrollReveal from '@/components/home/ScrollReveal';
import posterAsset from '@/assets/home-fivesom-poster.png.asset.json';
import freelancersAsset from '@/assets/home-top-freelancers.png.asset.json';
import teachersAsset from '@/assets/home-expert-teachers.png.asset.json';

const SLIDES = [
  { src: freelancersAsset.url, to: '/explore', alt: 'Hire the best professionals on Fivesom. Explore top freelancers.' },
  { src: teachersAsset.url, to: '/courses', alt: 'Learn smarter, build your future. Explore expert teachers.' },
];
const SLIDE_MS = 2000;

const HomeSlides: React.FC = () => {
  const [active, setActive] = useState(0);
  // Restarting the timer on every change gives a hand-picked slide its full two seconds.
  useEffect(() => {
    const id = window.setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [active]);
  const step = (d: number) => setActive((i) => (i + d + SLIDES.length) % SLIDES.length);
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-border shadow-xl" role="region" aria-roledescription="carousel" aria-label="Freelancers and teachers">
      <div className="relative aspect-[900/1720] w-full">
        {SLIDES.map((s, i) => (
          <Link key={s.to} to={s.to} tabIndex={i === active ? 0 : -1} aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity duration-700 ${i === active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <img src={s.src} alt={s.alt} loading="lazy" className="h-full w-full object-cover" />
          </Link>
        ))}
      </div>
      <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow-md backdrop-blur transition hover:bg-background"><ChevronLeft className="h-5 w-5" /></button>
      <button type="button" onClick={() => step(1)} aria-label="Next image" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow-md backdrop-blur transition hover:bg-background"><ChevronRight className="h-5 w-5" /></button>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-background/80 px-2.5 py-1.5 backdrop-blur">
        {SLIDES.map((s, i) => (
          <button key={s.to} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-current={i === active}
            className={`h-2 rounded-full transition-all ${i === active ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/50'}`} />
        ))}
      </div>
    </div>
  );
};

const HomeFAQ: React.FC = () => (
  <section id="faq" aria-labelledby="faq-heading" className="home-story-section px-4 sm:px-6 lg:px-8">
    <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
      <ScrollReveal from="left" className="min-w-0">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
          <HelpCircle className="w-3.5 h-3.5" />
          FAQ
        </div>
        <h2 id="faq-heading" className="text-3xl md:text-5xl font-semibold tracking-tight text-foreground mb-3">
          Frequently asked questions
        </h2>
        <p className="text-muted-foreground sm:text-lg">
          Everything about how Fivesom works for buyers and freelancers.
        </p>

        <Accordion type="single" collapsible className="mt-8 space-y-3">
          {HOME_FAQ.map((item, i) => (
            <AccordionItem
              key={item.question}
              value={`faq-${i}`}
              className="border border-border rounded-2xl bg-card px-5 shadow-sm"
            >
              <AccordionTrigger className="text-left text-base font-semibold text-foreground hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="text-sm text-muted-foreground mt-8">
          Still have a question?{' '}
          <Link to="/support" className="text-primary underline">Contact Fivesom support</Link>
          {' · '}
          <Link to="/how-it-works" className="text-primary underline">See how it works</Link>
        </p>
      </ScrollReveal>

      <ScrollReveal from="right" className="grid min-w-0 items-center gap-5 sm:grid-cols-2 lg:mt-24 lg:grid-cols-1 xl:grid-cols-2">
        <Link to="/register" aria-label="Join Fivesom" className="group block overflow-hidden rounded-[1.75rem] border border-border shadow-xl transition-transform duration-300 hover:-translate-y-1">
          <img src={posterAsset.url} alt="Every freelancer. Every client. One place. Join Fivesom." loading="lazy" className="block aspect-[4/5] w-full object-cover" />
        </Link>
        <HomeSlides />
      </ScrollReveal>
    </div>
  </section>
);

export default HomeFAQ;
