import React from 'react';
import { Check, ChevronRight } from 'lucide-react';

interface Step { number: number; title: string; }
interface StepIndicatorProps { currentStep: number; steps: Step[]; }

const StepIndicator = ({ currentStep, steps }: StepIndicatorProps) => (
  <ol className="flex w-full min-w-0 items-center justify-between gap-1 sm:gap-2">
    {steps.map((step, index) => {
      const done = step.number < currentStep;
      const active = step.number === currentStep;
      return (
        <li key={step.number} className="flex min-w-0 items-center gap-1 sm:gap-2">
          <div
            aria-current={active ? 'step' : undefined}
            className={`flex min-w-0 items-center gap-2 rounded-full py-1 text-xs font-medium sm:px-2 sm:py-1.5 sm:text-sm ${active || done ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${done || active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {done ? <Check className="h-3.5 w-3.5" /> : step.number}
            </span>
            <span className={`${active ? 'block truncate' : 'hidden'} sm:block sm:whitespace-nowrap`}>{step.title}</span>
          </div>
          {index < steps.length - 1 && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />}
        </li>
      );
    })}
  </ol>
);

export default StepIndicator;
