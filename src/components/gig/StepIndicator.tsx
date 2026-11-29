import React from 'react';
import { Check, ChevronRight } from 'lucide-react';

interface Step { number: number; title: string; }
interface StepIndicatorProps { currentStep: number; steps: Step[]; }

const StepIndicator = ({ currentStep, steps }: StepIndicatorProps) => (
  <ol className="flex min-w-max items-center gap-1 sm:gap-2">
    {steps.map((step, index) => {
      const done = step.number < currentStep;
      const active = step.number === currentStep;
      return (
        <li key={step.number} className="flex items-center gap-1 sm:gap-2">
          <div className={`flex items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium ${active ? 'text-foreground' : done ? 'text-foreground' : 'text-muted-foreground'}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${done ? 'bg-primary text-primary-foreground' : active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {done ? <Check className="h-3.5 w-3.5" /> : step.number}
            </span>
            <span className="whitespace-nowrap">{step.title}</span>
          </div>
          {index < steps.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground/60" />}
        </li>
      );
    })}
  </ol>
);

export default StepIndicator;
