import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, ArrowLeft, Plus, X } from 'lucide-react';
import { GigData, PackageData } from '../../pages/CreateGig';
import { GigAdvice } from './GigFieldHelp';

interface PricingPackagesProps {
  gigData: GigData;
  updateGigData: (data: Partial<GigData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirstStep?: boolean;
  isLastStep?: boolean;
}

type PackageType = 'basic' | 'standard' | 'premium';
const deliveryOptions = ['1 day', '2 days', '3 days', '5 days', '7 days', '10 days', '14 days', '21 days', '30 days'];
const revisionOptions = ['0', '1', '2', '3', '5', 'Unlimited'];
const labels: Record<PackageType, string> = { basic: 'Basic', standard: 'Standard', premium: 'Premium' };
const selectClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring';

const PricingPackages = ({ gigData, updateGigData, onNext, onPrevious }: PricingPackagesProps) => {
  const updatePackage = (packageType: PackageType, updates: Partial<PackageData>) => {
    updateGigData({ packages: { ...gigData.packages, [packageType]: { ...gigData.packages[packageType], ...updates } } });
  };
  const togglePackage = (packageType: PackageType) => updatePackage(packageType, { isActive: !gigData.packages[packageType].isActive });
  const addFeature = (packageType: PackageType, feature: string) => {
    const value = feature.trim();
    const existing = gigData.packages[packageType].features;
    if (value && existing.length < 10 && !existing.some((item) => item.toLowerCase() === value.toLowerCase())) {
      updatePackage(packageType, { features: [...existing, value] });
    }
  };
  const removeFeature = (packageType: PackageType, index: number) => {
    updatePackage(packageType, { features: gigData.packages[packageType].features.filter((_, itemIndex) => itemIndex !== index) });
  };

  const entries = (Object.keys(gigData.packages) as PackageType[]).map((key) => [key, gigData.packages[key]] as const).filter(([, pkg]) => pkg.isActive);
  const errors: string[] = [];
  if (entries.length === 0) errors.push('Activate at least one package.');
  entries.forEach(([key, pkg]) => {
    if (!(Number(pkg.price) > 0)) errors.push(`${labels[key]}: enter a price.`);
    if (!pkg.deliveryTime) errors.push(`${labels[key]}: choose a delivery time.`);
    if (!pkg.revisions) errors.push(`${labels[key]}: choose the number of revisions.`);
    if (pkg.features.length < 3) errors.push(`${labels[key]}: add at least 3 included items (${pkg.features.length}/3).`);
  });
  const signature = (features: string[]) => features.map((item) => item.trim().toLowerCase()).sort().join('|');
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const [a, pa] = entries[i];
      const [b, pb] = entries[j];
      if (pa.features.length && signature(pa.features) === signature(pb.features)) errors.push(`${labels[a]} and ${labels[b]} need different included items.`);
    }
  }
  const isValid = errors.length === 0;

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Packages</h2>
        <p className="mt-1 text-sm text-muted-foreground">Compare your three offers clearly. Activate at least one package.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {(Object.keys(labels) as PackageType[]).map((type) => (
          <PackageCard key={type} packageType={type} pkg={gigData.packages[type]} updatePackage={updatePackage} togglePackage={togglePackage} addFeature={addFeature} removeFeature={removeFeature} />
        ))}
      </div>

      {!isValid && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <p className="mb-1 font-medium">Before continuing:</p>
          <ul className="list-inside list-disc space-y-1">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button onClick={onPrevious} variant="outline" className="w-full gap-2 sm:w-auto"><ArrowLeft className="h-4 w-4" />Back</Button>
        <Button onClick={onNext} disabled={!isValid} className="w-full gap-2 sm:w-auto">Save & continue<ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
};

interface PackageCardProps {
  packageType: PackageType;
  pkg: PackageData;
  updatePackage: (type: PackageType, updates: Partial<PackageData>) => void;
  togglePackage: (type: PackageType) => void;
  addFeature: (type: PackageType, feature: string) => void;
  removeFeature: (type: PackageType, index: number) => void;
}

const PackageCard = ({ packageType, pkg, updatePackage, togglePackage, addFeature, removeFeature }: PackageCardProps) => {
  const [newFeature, setNewFeature] = useState('');
  const add = () => { addFeature(packageType, newFeature); setNewFeature(''); };

  return (
    <section className={`rounded-lg border bg-card ${pkg.isActive ? 'border-primary/50' : 'border-border'}`}>
      <header className={`flex items-center justify-between border-b px-4 py-3 ${pkg.isActive ? 'border-primary/20 bg-primary/5' : 'border-border bg-muted/40'}`}>
        <h3 className="font-semibold uppercase tracking-wide text-foreground">{labels[packageType]}</h3>
        <Button type="button" variant={pkg.isActive ? 'default' : 'outline'} size="sm" onClick={() => togglePackage(packageType)}>{pkg.isActive ? 'Active' : 'Activate'}</Button>
      </header>
      {pkg.isActive ? (
        <div className="space-y-5 p-4">
          <div className="group/gig-help relative">
            <Label htmlFor={`${packageType}-name`}>Package name</Label>
            <Input id={`${packageType}-name`} value={pkg.name} onChange={(e) => updatePackage(packageType, { name: e.target.value })} placeholder={`${labels[packageType]} package`} className="mt-1.5" />
            <GigAdvice topic="Package name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="group/gig-help relative">
              <Label htmlFor={`${packageType}-price`}>Price (USD) *</Label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input id={`${packageType}-price`} inputMode="decimal" value={pkg.price} onChange={(e) => updatePackage(packageType, { price: e.target.value.replace(/[^0-9.]/g, '') })} className="pl-7" placeholder="15" />
              </div>
              <GigAdvice topic="Price" />
            </div>
            <div className="group/gig-help relative">
              <Label htmlFor={`${packageType}-revisions`}>Revisions *</Label>
              <select id={`${packageType}-revisions`} value={pkg.revisions} onChange={(e) => updatePackage(packageType, { revisions: e.target.value })} className={`${selectClass} mt-1.5`}>
                <option value="">Select</option>
                {revisionOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <GigAdvice topic="Revisions" />
            </div>
          </div>
          <div className="group/gig-help relative">
            <Label htmlFor={`${packageType}-delivery`}>Delivery time *</Label>
            <select id={`${packageType}-delivery`} value={pkg.deliveryTime} onChange={(e) => updatePackage(packageType, { deliveryTime: e.target.value })} className={`${selectClass} mt-1.5`}>
              <option value="">Select delivery time</option>
              {deliveryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            <GigAdvice topic="Delivery" />
          </div>
          <div className="group/gig-help relative">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`${packageType}-feature`}>What’s included *</Label>
              <span className="text-xs text-muted-foreground">{pkg.features.length}/10 · min. 3</span>
            </div>
            {pkg.features.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {pkg.features.map((feature, index) => (
                  <li key={`${feature}-${index}`} className="flex items-center justify-between gap-2 rounded-md bg-muted/50 px-3 py-2 text-sm">
                    <span className="min-w-0 break-words">{feature}</span>
                    <button type="button" onClick={() => removeFeature(packageType, index)} aria-label={`Remove ${feature}`} className="shrink-0 text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
            {pkg.features.length < 10 && (
              <div className="mt-2 flex gap-2">
                <Input id={`${packageType}-feature`} value={newFeature} onChange={(e) => setNewFeature(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder="e.g. Source file" className="min-w-0" />
                <Button type="button" size="icon" variant="outline" onClick={add} disabled={!newFeature.trim()} aria-label={`Add item to ${labels[packageType]}`}><Plus className="h-4 w-4" /></Button>
              </div>
            )}
            <GigAdvice topic="Included" />
          </div>
        </div>
      ) : (
        <div className="px-4 py-8 text-center text-sm text-muted-foreground">Activate this package to add its price and features.</div>
      )}
    </section>
  );
};

export default PricingPackages;
