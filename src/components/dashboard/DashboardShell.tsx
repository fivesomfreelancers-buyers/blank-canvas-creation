import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, MessageSquare, Search, LogOut, type LucideIcon } from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import logo from '@/assets/fivesom-logo.png';
import { Button } from '@/components/ui/button';

export interface DashNavItem { key: string; title: string; icon: LucideIcon; count?: number; group?: 'main' | 'secondary' }

interface Props {
  items: DashNavItem[];
  active: string;
  onSelect: (key: string) => void;
  roleLabel: string;
  name: string;
  email?: string | null;
  photo?: string | null;
  sidebarExtra?: React.ReactNode;
  children: React.ReactNode;
}

const NavList = ({ items, active, onSelect }: Pick<Props, 'items' | 'active' | 'onSelect'>) => {
  const main = items.filter(i => i.group !== 'secondary');
  const secondary = items.filter(i => i.group === 'secondary');
  const row = (item: DashNavItem) => {
    const on = item.key === active;
    return (
      <Button
        key={item.key}
        type="button"
        variant="ghost"
        aria-current={on ? 'page' : undefined}
        onClick={() => onSelect(item.key)}
        className={`group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm transition-all duration-200 ${
          on ? 'bg-card font-semibold text-primary shadow-md hover:bg-card hover:text-primary lg:rounded-r-none lg:shadow-none dash-tab-on' : 'text-primary-foreground/80 lg:w-[calc(100%-0.75rem)] hover:translate-x-1 hover:bg-primary-foreground/15 hover:text-primary-foreground'
        }`}
      >
        <item.icon className="h-4 w-4 shrink-0" />
        <span className="flex-1 truncate text-left">{item.title}</span>
        {!!item.count && item.count > 0 && (
          <span className="min-w-[20px] rounded-full bg-destructive px-1.5 py-0.5 text-center text-[10px] font-bold leading-none text-destructive-foreground">
            {item.count > 99 ? '99+' : item.count}
          </span>
        )}
      </Button>
    );
  };
  return (
    <nav className="space-y-1">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground/60">Menu</p>
      {main.map(row)}
      {secondary.length > 0 && <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground/60">Account</p>}
      {secondary.map(row)}
    </nav>
  );
};

const DashboardShell: React.FC<Props> = ({ items, active, onSelect, roleLabel, name, email, photo, sidebarExtra, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = items.find(i => i.key === active);
  const initials = (name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const msgCount = items.find(i => i.key === 'messages')?.count || 0;
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const h = now.getHours();
  const greeting = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (name || '').split(' ')[0];
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const timeLabel = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const sidebar = (close?: () => void) => (
    <div className="flex h-full flex-col bg-primary px-3 py-6 lg:pr-0 text-primary-foreground">
      <Link to="/" className="mb-8 flex items-center gap-2 px-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-card shadow"><img src={logo} alt="Fivesom" className="h-6 w-6 object-contain" /></span>
        <span className="text-xl font-semibold">Fivesom</span>
      </Link>
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-5">
        <NavList items={items} active={active} onSelect={(k) => { onSelect(k); close?.(); }} />
        {sidebarExtra && <div className="mt-6 pr-3">{sidebarExtra}</div>}
      </div>
      <div className="mt-4 flex items-center gap-3 lg:mr-3 border-t border-primary-foreground/20 px-2 pt-5">
        <Avatar className="h-9 w-9"><AvatarImage src={photo || undefined} className="object-cover" /><AvatarFallback className="text-xs">{initials}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-primary-foreground/70">{roleLabel}</p>
        </div>
        <Button variant="ghost" size="icon" type="button" title="Log out" aria-label="Log out" className="h-9 w-9 shrink-0 text-primary-foreground/80 hover:bg-primary-foreground/15 hover:text-primary-foreground"
          onClick={async () => { await supabase.auth.signOut(); window.location.href = '/'; }}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-workspace min-h-screen bg-primary">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 py-3 pl-3 lg:block"><div className="h-full">{sidebar()}</div></aside>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 border-0 p-0">{sidebar(() => setMobileOpen(false))}</SheetContent>
        </Sheet>
        <main className="min-w-0 flex-1 bg-card lg:my-3 lg:mr-3 lg:overflow-hidden lg:rounded-[2rem]">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 bg-card/95 px-4 backdrop-blur sm:px-6">
            <Button variant="ghost" size="icon" type="button" className="lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <div className="relative hidden max-w-sm flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search Fivesom"
                className="h-10 w-full rounded-full border bg-muted/50 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                onKeyDown={(e) => { if (e.key === 'Enter') { const q = (e.target as HTMLInputElement).value.trim(); if (q) window.location.href = `/explore?q=${encodeURIComponent(q)}`; } }}
              />
            </div>
            <p className="truncate font-semibold md:hidden">{current?.title}</p>
            <div className="ml-auto flex items-center gap-1.5">
              <Button variant="ghost" size="icon" type="button" title="Messages" aria-label="Messages" onClick={() => onSelect('messages')} className="relative">
                <MessageSquare className="h-5 w-5" />
                {msgCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />}
              </Button>
              <div className="ml-2 hidden items-center gap-2 border-l pl-3 sm:flex">
                <Avatar className="h-8 w-8"><AvatarImage src={photo || undefined} className="object-cover" /><AvatarFallback className="text-xs">{initials}</AvatarFallback></Avatar>
                <div className="leading-tight">
                  <p className="max-w-[140px] truncate text-xs font-semibold">{name}</p>
                  <p className="max-w-[140px] truncate text-[11px] text-muted-foreground">{email || roleLabel}</p>
                </div>
              </div>
            </div>
          </header>
          <div className={active === 'help' ? 'p-2 md:p-5 lg:p-6' : 'p-3 sm:p-5 lg:p-6'}><div className={active === 'help' ? 'md:rounded-[1.5rem] md:bg-muted/60 md:p-6' : 'rounded-[1.5rem] bg-muted/60 p-4 sm:p-6'}>
            {active === 'dashboard' && <section className="dash-fade mb-6 flex flex-col gap-3 rounded-3xl bg-gradient-to-r from-primary to-primary/70 p-5 text-primary-foreground shadow-lg shadow-primary/20 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{greeting}{firstName ? `, ${firstName}` : ''} 👋</h1>
                <p className="mt-1 text-sm text-primary-foreground/80">{active !== 'dashboard' && current ? current.title : 'Here is what is happening with your account today'}</p>
              </div>
              <div className="shrink-0 rounded-2xl bg-primary-foreground/15 px-4 py-2 text-left sm:text-right">
                <p className="text-lg font-semibold tabular-nums">{timeLabel}</p>
                <p className="text-xs text-primary-foreground/80">{dateLabel}</p>
              </div>
            </section>}
            <div key={active} className="dash-fade">{children}</div>
          </div></div>
        </main>
      </div>
    </div>
  );
};

export default DashboardShell;

export const StatTile: React.FC<{ label: string; value: React.ReactNode; hint?: string; icon: LucideIcon; featured?: boolean }> = ({ label, value, hint, icon: Icon, featured }) => (
  <div className={`dash-tile rounded-[1.25rem] border p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${featured ? 'border-transparent bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-primary/25' : 'border-border bg-card'}`}>
    <div className="flex items-start justify-between gap-2">
      <p className={`text-sm font-medium ${featured ? 'text-primary-foreground/85' : 'text-muted-foreground'}`}>{label}</p>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${featured ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-primary/10 text-primary'}`}><Icon className="h-4 w-4" /></span>
    </div>
    <p className={`mt-3 break-words text-3xl font-bold tabular-nums ${featured ? 'text-primary-foreground' : 'text-foreground'}`}>{value}</p>
    {hint && <p className={`mt-2 text-xs ${featured ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{hint}</p>}
  </div>
);

export const OrderActivity = ({ active, completed }: { active: number; completed: number }) => (
  <section className="dash-fade rounded-[1.25rem] border border-border bg-card p-5 shadow-sm" aria-label="Order activity">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-semibold">Order activity</h2>
      <span className="text-xs tabular-nums text-muted-foreground">{active} active · {completed} completed</span>
    </div>
    <meter className="order-activity-meter block h-2 w-full" min={0} max={Math.max(1, active + completed)} value={completed} aria-label="Completed orders" />
    {active + completed === 0 && <p className="mt-2 text-xs text-muted-foreground">No orders yet</p>}
  </section>
);
