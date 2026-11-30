import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Building2,
  CalendarDays,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Newspaper,
  Settings,
  Shield,
  ShoppingBag,
  Sun,
  User,
  X,
  LayoutDashboard,
} from 'lucide-react';

import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProvider';
import { Logo } from './Logo';
import { ExploreMegaMenu, ExploreMobileMenu } from './nav/ExploreMegaMenu';
import { useAuth } from '@/hooks/useAuth';
import { useUnreadMessages } from '@/hooks/useUnreadMessages';
import { useNewOrders } from '@/hooks/useNewOrders';
import { useNewDeliveries } from '@/hooks/useNewDeliveries';
import NotificationBell from '@/components/notifications/NotificationBell';
import { useAdminRole } from '@/hooks/useAdminRole';
import { useAccountState } from '@/hooks/useAccountState';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { readOnboardingDraft } from '@/lib/onboardingDraft';
import { useMyPhoto } from '@/hooks/useMyPhoto';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLearnMenuOpen, setIsLearnMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const { unreadCount } = useUnreadMessages();
  const { newOrderCount } = useNewOrders();
  const { newDeliveryCount } = useNewDeliveries();
  const { isAdmin } = useAdminRole();
  const { state: accountState, isLoading: accountStateLoading } = useAccountState();
  const myIdentity = useMyPhoto();
  const [profile, setProfile] = useState<{ full_name: string; profile_image_url: string | null; onboarding_role: 'buyer' | 'freelancer' | null } | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        setProfile(null);
        return;
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, profile_image_url, onboarding_role')
        .eq('id', user.id)
        .maybeSingle();
      
      const meta: any = user.user_metadata || {};
      setProfile({
        full_name: data?.full_name?.trim() || meta.full_name || meta.name || user.email || 'User',
        profile_image_url: (data?.profile_image_url || '').trim() || meta.avatar_url || meta.picture || null,
        onboarding_role: data?.onboarding_role === 'buyer' || data?.onboarding_role === 'freelancer' ? data.onboarding_role : null,
      });
      if (error) console.error('Navbar profile fetch error:', error);
    };
    fetchProfile();
  }, [user]);

  const draftRole = useMemo(() => readOnboardingDraft()?.role ?? null, [user?.id]);
  const isNormal = userRole === 'user';
  const setupRole = accountState?.onboardingStatus !== 'complete'
    ? accountState?.selectedRole ?? profile?.onboarding_role ?? draftRole
    : null;
  const showFinishSetup = Boolean(user && setupRole);
  const pendingSetupPath = setupRole ? `/register/${setupRole}` : '/register';
  const setupLabel = 'Finish profile setup';
  const dashboardPath = userRole === 'freelancer' ? '/freelancer/dashboard' : '/buyer/dashboard';
  const profilePath = userRole === 'freelancer' ? '/freelancer/profile' : '/buyer/settings';
  const settingsPath = userRole === 'freelancer' ? '/freelancer/settings' : '/buyer/settings';
  const messagesPath = userRole === 'freelancer' ? '/freelancer/messages' : userRole === 'buyer' ? '/buyer/messages' : '/inbox';

  const learnLinks = [
    {
      title: 'Documentation',
      description: 'Learn how Fivesom works for buyers and freelancers.',
      to: '/docs',
      icon: BookOpenText,
    },
    {
      title: 'Blog',
      description: 'Read marketplace news, practical guides and stories.',
      to: '/blog',
      icon: Newspaper,
    },
    {
      title: 'Courses',
      description: 'Browse free and paid courses you can start today.',
      to: '/courses',
      icon: BookOpenText,
    },
    {
      title: 'Events',
      description: 'Explore the complete Fivesom marketplace journey.',
      to: '/how-it-works',
      icon: CalendarDays,
    },
    {
      title: 'About',
      description: 'Meet the mission and people behind Fivesom.',
      to: '/about',
      icon: Building2,
    },
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  // One shared photo/name for the whole app, so the website header and the
  // dashboard always show the same picture the person uploaded.
  const displayName = myIdentity.fullName || profile?.full_name || user?.email || 'User';
  const avatarUrl = myIdentity.photoUrl || profile?.profile_image_url || null;

  const initials = displayName
    ? displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
      <div className="container mx-auto px-4">
        <div className="relative flex items-center justify-between h-16">
          {!user && <Button asChild size="sm" className="md:hidden"><Link to="/register">Join</Link></Button>}
          <div className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"><Logo /></div>
          
          <div className="hidden md:flex items-center gap-7 text-sm font-medium">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
            <ExploreMegaMenu />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 gap-1.5 px-2 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground"
                >
                  How It Works
                  <ChevronDown className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                sideOffset={12}
                className="w-[min(760px,calc(100vw-2rem))] overflow-hidden rounded-lg border-border bg-popover p-0 shadow-xl"
              >
                <div className="grid md:grid-cols-[220px_1fr]">
                  <div className="border-b border-border bg-muted/40 p-6 md:border-b-0 md:border-r">
                    <p className="text-base font-semibold text-foreground">Learn about Fivesom</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Find the guidance, stories and information you need.
                    </p>
                    <Link
                      to="/how-it-works"
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80"
                    >
                      See how it works <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                  <div className="grid gap-1 p-3 sm:grid-cols-2 sm:p-4">
                    {learnLinks.map(({ title, description, to, icon: Icon }) => (
                      <DropdownMenuItem key={title} asChild className="h-auto cursor-pointer items-start rounded-md p-3 focus:bg-accent">
                        <Link to={to} className="flex gap-3">
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-foreground">{title}</span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span>
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/academy" className="text-muted-foreground hover:text-foreground transition-colors">Academy</Link>
            <Link to="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">

            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold border border-primary/30 hover:bg-primary/20 transition-colors"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <NotificationBell />
                {userRole === 'freelancer' && (
                  <Link
                    to="/freelancer/orders"
                    aria-label="Orders received"
                    className="relative p-2 rounded-full hover:bg-accent transition-colors"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    {newOrderCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none ring-2 ring-background">
                        {newOrderCount > 99 ? '99+' : newOrderCount}
                      </span>
                    )}
                  </Link>
                 )}
                {userRole === 'buyer' && (
                  <Link
                    to="/buyer/orders"
                    aria-label="My orders"
                    className="relative p-2 rounded-full hover:bg-accent transition-colors"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    {newDeliveryCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none ring-2 ring-background">
                        {newDeliveryCount > 99 ? '99+' : newDeliveryCount}
                      </span>
                    )}
                  </Link>
                )}
                 <Link
                  to={messagesPath}
                  aria-label="Messages"
                  className="relative p-2 rounded-full hover:bg-accent transition-colors"
                >
                  <MessageSquare className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none ring-2 ring-background">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative flex h-11 w-11 items-center justify-center focus:outline-none" aria-label={showFinishSetup ? "Profile setup incomplete. Complete your profile." : "Open profile menu"}>
                      {showFinishSetup && (
                        <svg className="pointer-events-none absolute inset-0 h-11 w-11 -rotate-90 text-primary" viewBox="0 0 44 44" aria-hidden="true">
                          <circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
                          <circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="72 120" />
                        </svg>
                      )}
                      <Avatar className={`h-9 w-9 cursor-pointer transition-all ${showFinishSetup ? '' : 'ring-2 ring-primary/20 hover:ring-primary/50'}`}>
                        {avatarUrl ? (
                          <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
                        ) : null}
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      {unreadCount > 0 && !showFinishSetup && (
                        <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background" />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-[80vh] w-64 overflow-y-auto p-2">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold text-foreground">{profile?.full_name || user.email}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{showFinishSetup ? `${setupRole} setup incomplete` : isNormal ? 'Member' : (userRole || 'User')}</p>
                  </div>
                  <DropdownMenuSeparator />
                  {showFinishSetup ? (
                    <>
                      <DropdownMenuItem onClick={() => navigate(pendingSetupPath)}>
                        {setupRole === 'freelancer' ? <Settings className="mr-2 h-4 w-4" /> : <User className="mr-2 h-4 w-4" />}
                        {setupLabel}
                      </DropdownMenuItem>
                    </>
                  ) : isNormal && accountStateLoading ? (
                    <DropdownMenuItem disabled>
                      <User className="mr-2 h-4 w-4" />
                      Checking profile setup…
                    </DropdownMenuItem>
                  ) : (
                    <>
                      {(userRole === 'freelancer'
                        ? [
                            [['Dashboard', dashboardPath], ['My Gigs', '/freelancer/gigs'], ['Create a gig', '/create-gig'], ['Orders', '/freelancer/orders'], ['Messages', messagesPath]],
                            [['Explore jobs', '/jobs'], ['My applications', '/freelancer/applications'], ['Fivesom Academy', '/academy']],
                            [['My Profile', profilePath], ['Get verified', '/freelancer/verify'], ['Wallet', '/freelancer/wallet'], ['Payouts', '/freelancer/payouts'], ['Account settings', settingsPath], ['Support', '/freelancer/help']],
                          ]
                        : userRole === 'buyer'
                        ? [
                            [['Dashboard', dashboardPath], ['Orders', '/buyer/orders'], ['Messages', messagesPath]],
                            [['My jobs', '/buyer/jobs'], ['Post a job', '/buyer/jobs'], ['Browse services', '/explore']],
                            [['My Profile', profilePath], ['Billing and payments', '/buyer/payments'], ['Account settings', settingsPath], ['Support', '/buyer/help']],
                          ]
                        : [[['Dashboard', dashboardPath], ['My Profile', profilePath], ['Settings', settingsPath]]]
                      ).map((group, gi) => (
                        <div key={gi}>
                          {gi > 0 && <DropdownMenuSeparator />}
                          {group.map(([label, to]) => (
                            <DropdownMenuItem key={label} onClick={() => navigate(to)} className="cursor-pointer rounded-md px-3 py-2 text-sm">
                              {label}
                            </DropdownMenuItem>
                          ))}
                        </div>
                      ))}
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild><Link to="/login">Sign in</Link></Button>
                <Button asChild><Link to="/register">Join Fivesom</Link></Button>
              </>
            )}
          </div>

          <div className="md:hidden ml-auto flex items-center gap-1">
            {user && <NotificationBell />}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>

        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4">
            <Link to="/" className="block text-foreground hover:text-primary transition-colors" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <ExploreMobileMenu onNavigate={() => setIsMenuOpen(false)} />
            <div className="border-y border-border py-1">
              <Button
                variant="ghost"
                className="h-11 w-full justify-between px-0 text-base font-normal text-foreground hover:bg-transparent hover:text-primary"
                onClick={() => setIsLearnMenuOpen((open) => !open)}
                aria-expanded={isLearnMenuOpen}
                aria-controls="mobile-learn-menu"
              >
                How It Works
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${isLearnMenuOpen ? 'rotate-180' : ''}`} aria-hidden />
              </Button>
              {isLearnMenuOpen && (
                <div id="mobile-learn-menu" className="space-y-1 pb-3">
                  <Link
                    to="/how-it-works"
                    onClick={() => { setIsMenuOpen(false); setIsLearnMenuOpen(false); }}
                    className="flex min-h-12 items-center justify-between rounded-md bg-muted/60 px-3 py-2.5 text-sm font-semibold text-foreground"
                  >
                    See how Fivesom works
                    <ArrowRight className="h-4 w-4 text-primary" aria-hidden />
                  </Link>
                  {learnLinks.map(({ title, to, icon: Icon }) => (
                    <Link
                      key={title}
                      to={to}
                      onClick={() => { setIsMenuOpen(false); setIsLearnMenuOpen(false); }}
                      className="flex min-h-12 items-center gap-3 rounded-md px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-accent hover:text-primary"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link to="/academy" onClick={() => setIsMenuOpen(false)} className="flex min-h-12 items-center text-base text-foreground hover:text-primary">Academy</Link>
            <Link to="/pricing" onClick={() => setIsMenuOpen(false)} className="flex min-h-12 items-center text-base text-foreground hover:text-primary">Pricing</Link>
            {user ? (
              <>
                <div className="flex items-center space-x-3 py-2 border-t border-border pt-4">
                  <Avatar className="h-8 w-8">
                    {avatarUrl ? (
                      <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
                    ) : null}
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{profile?.full_name || user.email}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{showFinishSetup ? `${setupRole} setup incomplete` : userRole}</p>
                  </div>
                </div>
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-2 text-primary font-semibold" onClick={() => setIsMenuOpen(false)}>
                    <Shield className="h-4 w-4" /> Admin Panel
                  </Link>
                )}
                {showFinishSetup ? (
                  <Link to={pendingSetupPath} className="block font-semibold text-primary" onClick={() => setIsMenuOpen(false)}>
                    {setupLabel}
                  </Link>
                ) : isNormal && accountStateLoading ? (
                  <span className="block text-muted-foreground">Checking profile setup…</span>
                ) : (
                  <>
                    <Link to={dashboardPath} className="block text-foreground hover:text-primary" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
                    <Link to={profilePath} className="block text-foreground hover:text-primary" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                    <Link to={settingsPath} className="block text-foreground hover:text-primary" onClick={() => setIsMenuOpen(false)}>Settings</Link>
                  </>
                )}
                <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="w-full text-left text-destructive">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                  <Button variant="outline" className="w-full">Sign in</Button>
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                  <Button className="w-full">Join Fivesom</Button>
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
export default Navbar;
