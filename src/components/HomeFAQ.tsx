import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, GraduationCap, HelpCircle, Palette, PenLine, Play, Sparkles, Video } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HOME_FAQ } from '@/lib/seo/homeFaq';
import ScrollReveal from '@/components/home/ScrollReveal';
import logo from '@/assets/logo-new.png';

const ORBIT_SKILLS = [
  { label: 'Design', Icon: Palette, position: 'faq-orbit-skill-1' },
  { label: 'Development', Icon: Code2, position: 'faq-orbit-skill-2' },
  { label: 'Writing', Icon: PenLine, position: 'faq-orbit-skill-3' },
  { label: 'Video', Icon: Video, position: 'faq-orbit-skill-4' },
  { label: 'AI services', Icon: Sparkles, position: 'faq-orbit-skill-5' },
];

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

      <ScrollReveal from="right" className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <article className="faq-visual-card faq-marketplace-card">
          <div className="relative z-10">
            <span className="faq-visual-kicker">One trusted marketplace</span>
            <h3>Every skill you need, all in one place.</h3>
          </div>
          <div className="faq-orbit" aria-label="Fivesom connects design, development, writing, video and AI services">
            <span className="faq-orbit-ring" aria-hidden="true" />
            <span className="faq-orbit-logo">
              <img src={logo} alt="" />
              <strong>Fivesom</strong>
            </span>
            {ORBIT_SKILLS.map(({ label, Icon, position }) => (
              <span key={label} className={`faq-orbit-skill ${position}`}>
                <Icon aria-hidden="true" /><span>{label}</span>
              </span>
            ))}
          </div>
          <Link to="/explore" className="faq-visual-link">Explore services <ArrowRight aria-hidden="true" /></Link>
        </article>

        <article className="faq-visual-card faq-academy-card">
          <div className="relative z-10">
            <span className="faq-visual-kicker">Fivesom Academy</span>
            <h3>Learn new skills in Fivesom Academy</h3>
            <p>Practical courses, instructor guidance and a community built around your progress.</p>
          </div>
          <div className="faq-academy-visual" aria-hidden="true">
            <span className="faq-academy-book"><BookOpen /></span>
            <span className="faq-academy-play"><Play /></span>
            <span className="faq-academy-cap"><GraduationCap /></span>
            <span className="faq-academy-lesson"><i /><i /><i /></span>
          </div>
          <Link to="/academy" className="faq-visual-link">Visit Academy <ArrowRight aria-hidden="true" /></Link>
        </article>
      </ScrollReveal>
    </div>
  </section>
);

export default HomeFAQ;
