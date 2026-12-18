import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ShowcaseDisplay } from '@/components/academy/InstructorShowcase';
import { Star, Shield, Clock, CheckCircle, ChevronLeft, ChevronRight, Tag, Play, MessageSquare } from 'lucide-react';
import UnifiedGallery from '@/components/gig/UnifiedGallery';
import ConnectionRequestPanel from '@/components/messaging/ConnectionRequestPanel';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Navbar from '@/components/Navbar';
import OnlineIndicator from '@/components/presence/OnlineIndicator';
import VerifiedBadge from '@/components/VerifiedBadge';
import BlueTickBadge from '@/components/BlueTickBadge';
import FreelancerProfileCard from '@/components/profile/FreelancerProfileCard';
import ReportDialog from '@/components/ReportDialog';
import SEO, { absoluteSeoUrl, SITE_URL } from '@/components/SEO';
import SomAdSlot from '@/components/ads/SomAdSlot';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { NEED_BUYER_MESSAGE } from '@/lib/roleUpgrade';
import { toast } from '@/hooks/use-toast';
import { getVipTheme, resolveVipTier } from '@/lib/vipTheme';
import { useTheme } from '@/components/ThemeProvider';
import { isUuid, gigPath, freelancerPath } from '@/lib/urls';
import { gigImageAlt } from '@/lib/seo/gigImages';
import { breadcrumbSchema } from '@/lib/seo/schemas';
import CopyLinkButton from '@/components/common/CopyLinkButton';
import { trackBuyerEvent } from '@/lib/buyerAnalytics';

/** "graphics-design" -> "Graphics Design" for schema/breadcrumb labels. */
const prettyCategory = (slug: string) =>
  slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

const GigDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, userRole } = useAuth();
  const { theme: mode } = useTheme();
  const [gig, setGig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string>('basic');
  const [faqs, setFaqs] = useState<any[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [docs, setDocs] = useState<{ url: string; name: string }[]>([]);
  const [gigId, setGigId] = useState<string | null>(null);
  

  const fetchGig = React.useCallback(async () => {
      if (!slug) return;

      // Public URLs are slug based. Legacy UUID links keep working and are
      // redirected to the canonical slug URL.
      const select = `*, freelancers ( id, user_id, rating, completed_orders, is_verified, has_blue_tick, bio, vip_tier, vip_expires_at )`;
      const query = supabase.from('gigs').select(select);
      const { data: gigData, error } = isUuid(slug)
        ? await query.eq('id', slug).maybeSingle()
        : await query.eq('slug', slug).maybeSingle();

      if (error || !gigData) { setLoading(false); return; }

      const id = gigData.id;
      setGigId(id);
      if (isUuid(slug) && (gigData as any).slug) {
        navigate(gigPath(gigData as any), { replace: true });
      }

      const freelancerRowId = gigData.freelancers?.id;

      // Everything below is independent — fetch it all at once instead of
      // chaining six round-trips.
      const [profileRes, reviewsRes, pkgRes, faqRes, mediaRes] = await Promise.all([
        (supabase as any).from('public_profiles').select('full_name, profile_image_url, languages, username').eq('id', gigData.freelancers?.user_id).maybeSingle(),
        (supabase as any).from('public_gig_reviews').select('rating, comment, created_at, reviewer_name, reviewer_image').eq('gig_id', id),
        supabase.from('gig_packages').select('*').eq('gig_id', id).eq('is_active', true).order('price', { ascending: true }),
        freelancerRowId
          ? supabase.from('freelancer_faqs').select('*').eq('freelancer_id', freelancerRowId)
          : Promise.resolve({ data: [] as any[] }),
        supabase.from('gig_media').select('*').eq('gig_id', id).order('created_at', { ascending: true }),
      ]);

      const profile = profileRes?.data;
      const reviews = reviewsRes?.data as any[] | null;

      const reviewsWithNames = (reviews || []).map((review: any) => ({
        ...review,
        buyerName: review.reviewer_name || 'Anonymous Buyer',
        buyerImage: review.reviewer_image || null,
      }));

      const avgRating = reviews && reviews.length > 0 ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length : 0;

      const pkgData = pkgRes?.data as any[] | null;
      setPackages(pkgData || []);
      if (pkgData && pkgData.length > 0) setSelectedPackage(pkgData[0].package_type);

      setFaqs((faqRes as any)?.data || []);

      // Gig media (videos + documents)
      const mediaData = (mediaRes as any)?.data as any[] | null;
      const vid = (mediaData || []).find((m: any) => m.file_type === 'video');
      setVideoUrl(vid ? vid.file_url : null);
      setDocs((mediaData || [])
        .filter((m: any) => m.file_type === 'document')
        .map((m: any) => ({ url: m.file_url, name: decodeURIComponent(m.file_url.split('/').pop()?.split('?')[0] || 'Document') })));

      setGig({
        ...gigData,
        freelancerName: profile?.full_name || 'Anonymous',
        freelancerImageUrl: profile?.profile_image_url,
        freelancerUserId: gigData.freelancers?.user_id,
        freelancerId: gigData.freelancers?.id,
        freelancerUsername: profile?.username || null,
        freelancerLanguages: profile?.languages || [],
        rating: avgRating,
        totalReviews: reviews?.length || 0,
        reviews: reviewsWithNames,
        isVerified: gigData.freelancers?.is_verified || false,
        hasBlueTick: !!(gigData.freelancers as any)?.has_blue_tick,
        completedOrders: gigData.freelancers?.completed_orders || 0,
        freelancerBio: gigData.freelancers?.bio || '',
        vipTier: resolveVipTier(gigData.freelancers?.vip_tier, gigData.freelancers?.vip_expires_at),
      });
      setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Load once per gig URL (previously this ran twice because the effect
  // depended on state it set itself).
  useEffect(() => {
    setLoading(true);
    fetchGig();
  }, [fetchGig]);

  // Realtime: refresh when a new review is added for this gig
  useEffect(() => {
    if (gigId && gig?.status === 'active') trackBuyerEvent('gig_view');
  }, [gigId, gig?.status]);

  useEffect(() => {
    if (!gigId) return;
    const channel = supabase
      .channel(`gig-${gigId}-reviews`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'gig_reviews', filter: `gig_id=eq.${gigId}` }, () => fetchGig())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [gigId, fetchGig]);


  const handleOrder = (pkg?: any) => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to order this service.' });
      navigate('/login');
      return;
    }
    if (userRole === 'user') {
      toast({ title: 'Buyer Dashboard', description: NEED_BUYER_MESSAGE });
      navigate('/become-buyer');
      return;
    }
    const orderPkg = pkg || packages.find(p => p.package_type === selectedPackage) || { name: 'Standard', price: gig.base_price, delivery_time: `${gig.delivery_time_days} days`, revisions: '2', features: [], package_type: selectedPackage };
    trackBuyerEvent('begin_checkout');
    navigate('/payment', {
      state: {
        gig: { id: gig.id, title: gig.title, freelancer: { name: gig.freelancerName, avatar: gig.freelancerName?.[0] || 'F', profileImage: gig.freelancerImageUrl || '' } },
        selectedPackage: { name: orderPkg.name, packageType: (orderPkg as any).package_type || selectedPackage, price: orderPkg.price, delivery: orderPkg.delivery_time || `${gig.delivery_time_days} days`, revisions: orderPkg.revisions || '2', features: orderPkg.features || [] }
      }
    });
  };

  const initials = gig?.freelancerName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'F';

  if (loading) {
    return (<div className="min-h-screen bg-background"><Navbar /><div className="max-w-7xl mx-auto px-4 py-8 pt-24 text-center text-muted-foreground">Loading gig details...</div></div>);
  }
  if (!gig) {
    return (<div className="min-h-screen bg-background"><Navbar /><div className="max-w-7xl mx-auto px-4 py-8 pt-24 text-center"><h2 className="text-2xl font-bold text-foreground">Gig not found</h2><Button onClick={() => navigate('/explore')} className="mt-4">Browse Services</Button></div></div>);
  }

  // Only publicly listed (active) gigs may be indexed. Paused / draft gigs stay
  // reachable by direct link but are kept out of Search and Google Images.
  const isPublicGig = gig.status === 'active';
  const images: string[] = (gig.images && gig.images.length > 0 ? gig.images : []).filter(
    (url: string) => typeof url === 'string' && /^https?:\/\//i.test(url)
  );
  const currentPkg = packages.find(p => p.package_type === selectedPackage);
  const vipTheme = getVipTheme(gig.vipTier, mode);
  const vipCardStyle = vipTheme ? { background: vipTheme.cardBg, boxShadow: vipTheme.cardShadow, borderColor: 'transparent' } : undefined;
  const vipCardClass = vipTheme ? 'border-0 backdrop-blur-xl' : '';

  return (
    <div className="min-h-screen bg-background relative" style={vipTheme ? { backgroundImage: vipTheme.pageGlow } : undefined}>
      <SEO
        title={`${gig.title}${gig.category_slug ? ` | ${prettyCategory(gig.category_slug)}` : ''} | FIVESOM`}
        description={(gig.description || gig.title || '').toString().slice(0, 160)}
        canonical={gigPath(gig)}
        type="product"
        image={images[0]}
        noindex={!isPublicGig}
        jsonLd={(() => {
          // Structured data is only emitted for publicly listed gigs, so it
          // never describes a page Google is told not to index.
          if (!isPublicGig) return undefined;
          const gigUrl = absoluteSeoUrl(gigPath(gig));
          const absImages = images.map((img: string) => absoluteSeoUrl(img));
          const realReviews = (gig.reviews || []).filter((r: any) => r && r.rating);
          const reviewCount = gig.totalReviews || realReviews.length;

          const product: Record<string, unknown> = {
            '@context': 'https://schema.org',
            // Gigs are digital freelance services, not physical products, so
            // they use Service (no shipping/return policy fields apply).
            '@type': 'Service',
            '@id': `${gigUrl}#service`,
            serviceType: gig.category_slug ? prettyCategory(gig.category_slug) : 'Freelance service',
            areaServed: 'Worldwide',
            name: gig.title,
            url: gigUrl,
            description: (gig.description || '').toString().slice(0, 500),
            ...(absImages.length
              ? {
                  image: absImages.map((src: string, i: number) => ({
                    '@type': 'ImageObject',
                    url: src,
                    contentUrl: src,
                    caption: gigImageAlt(gig.title, i, gig.freelancerName),
                  })),
                }
              : {}),
            ...(gig.category_slug ? { category: prettyCategory(gig.category_slug) } : {}),
            ...(gig.freelancerName ? { provider: { '@type': 'Person', name: gig.freelancerName } } : {}),
            offers: {
              '@type': 'Offer',
              url: gigUrl,
              price: Number(gig.base_price || 0).toFixed(2),
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
              ...(gig.freelancerName
                ? {
                    seller: {
                      '@type': 'Person',
                      name: gig.freelancerName,
                      ...(gig.freelancerUsername || gig.freelancerId
                        ? {
                            url: absoluteSeoUrl(
                              freelancerPath({ username: gig.freelancerUsername, id: gig.freelancerId })
                            ),
                          }
                        : {}),
                    },
                  }
                : {}),
            },
          };

          // Ratings and reviews are only emitted when genuine reviews exist.
          if (reviewCount > 0 && gig.rating > 0) {
            product.aggregateRating = {
              '@type': 'AggregateRating',
              ratingValue: Number(gig.rating).toFixed(1),
              reviewCount,
              bestRating: 5,
              worstRating: 1,
            };
          }
          if (realReviews.length > 0) {
            product.review = realReviews.slice(0, 20).map((r: any) => ({
              '@type': 'Review',
              reviewRating: {
                '@type': 'Rating',
                ratingValue: Number(r.rating),
                bestRating: 5,
                worstRating: 1,
              },
              author: { '@type': 'Person', name: r.buyerName || 'Anonymous Buyer' },
              ...(r.created_at ? { datePublished: String(r.created_at).slice(0, 10) } : {}),
              ...(r.comment ? { reviewBody: String(r.comment).slice(0, 800) } : {}),
              publisher: { '@type': 'Organization', name: 'FIVESOM', url: `${SITE_URL}/` },
            }));
          }

          return [
            product,
            breadcrumbSchema([
              { name: 'Home', path: '/' },
              { name: 'Explore services', path: '/explore' },
              ...(gig.category_slug
                ? [{ name: prettyCategory(gig.category_slug), path: `/services/${gig.category_slug}` }]
                : []),
              { name: gig.title, path: gigPath(gig) },
            ]),
            ...(faqs && faqs.length > 0
              ? [
                  {
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    '@id': `${gigUrl}#faq`,
                    mainEntity: faqs
                      .filter((f: any) => f?.question && f?.answer)
                      .map((f: any) => ({
                        '@type': 'Question',
                        name: f.question,
                        acceptedAnswer: { '@type': 'Answer', text: f.answer },
                      })),
                  },
                ]
              : []),
          ];
        })()}

      />
      <Navbar />
      <div className="gig-detail-page mx-auto max-w-7xl px-4 pb-12 pt-24 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Unified Media Gallery (video + images) */}
            <UnifiedGallery videoUrl={videoUrl} images={images} title={gig.title} seller={gig.freelancerName} />

            {/* Title & Info */}
            <Card className={vipCardClass} style={vipCardStyle}>
              <CardHeader>
                {vipTheme && (
                  <div className="flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full w-fit text-[10px] font-bold tracking-widest uppercase"
                       style={{ background: vipTheme.gradient, color: '#0B0E14', boxShadow: `0 0 16px ${vipTheme.accent}aa` }}>
                    <vipTheme.Icon className="w-3.5 h-3.5" /> {vipTheme.label}
                  </div>
                )}
                <h1 className={`text-xl sm:text-2xl font-bold mb-2 break-words ${vipTheme ? 'bg-clip-text text-transparent' : ''}`}
                    style={vipTheme ? { backgroundImage: vipTheme.textGradient } : undefined}>{gig.title}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <div className="relative shrink-0">
                      <Avatar className="w-8 h-8" style={vipTheme ? { boxShadow: vipTheme.ring } : undefined}>
                        <AvatarImage src={gig.freelancerImageUrl || ''} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">{initials}</AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-0.5 -right-0.5"><OnlineIndicator userId={gig.freelancerUserId} dotOnly /></span>
                    </div>
                    <span className="font-medium inline-flex flex-wrap items-center gap-1.5 min-w-0 break-words">
                      {gig.freelancerName}
                      {gig.hasBlueTick && <BlueTickBadge size="sm" />}
                      {gig.isVerified && !gig.hasBlueTick && <VerifiedBadge size="sm" />}
                      {vipTheme && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                              style={{ background: vipTheme.gradient, color: '#0B0E14' }}>
                          <vipTheme.Icon className="w-2.5 h-2.5" /> {vipTheme.shortLabel}
                        </span>
                      )}
                    </span>
                    <OnlineIndicator userId={gig.freelancerUserId} />
                  </div>
                  {gig.totalReviews > 0 && (
                    <div className="flex items-center shrink-0">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                      <span className="font-medium">{gig.rating.toFixed(1)}</span>
                      <span className="text-muted-foreground ml-1">({gig.totalReviews})</span>
                    </div>
                  )}
                </div>
                {/* Tags */}
                {gig.tags && gig.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {gig.tags.map((tag: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="flex items-center gap-1 max-w-full">
                        <Tag className="w-3 h-3 shrink-0" />
                        <span className="truncate">{tag}</span>
                      </Badge>
                    ))}
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <h2 className="sr-only">Service overview</h2>
                <Tabs defaultValue="description">

                  <div className="-mx-2 px-2 overflow-x-auto no-scrollbar">
                    <TabsList className="w-max min-w-full justify-start">
                      <TabsTrigger value="description">Description</TabsTrigger>
                      <TabsTrigger value="requirements">Requirements</TabsTrigger>
                      <TabsTrigger value="reviews">Reviews ({gig.totalReviews})</TabsTrigger>
                      <TabsTrigger value="about">About Seller</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="description" className="mt-4">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{gig.description}</p>
                  </TabsContent>
                  <TabsContent value="requirements" className="mt-4">
                    {gig.buyer_requirements ? (
                      <div>
                        <h3 className="font-semibold mb-2">What the seller needs from you</h3>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{gig.buyer_requirements}</p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No specific requirements listed</p>
                    )}
                  </TabsContent>
                  <TabsContent value="reviews" className="mt-4">
                    {gig.reviews.length > 0 ? (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border bg-card/60 p-4" data-testid="rating-summary">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="relative inline-flex" aria-label={`${gig.rating.toFixed(1)} out of 5 stars`}>
                              <div className="flex text-muted-foreground/40">{[1,2,3,4,5].map((n) => <Star key={n} className="h-6 w-6 fill-current" />)}</div>
                              <div className="absolute inset-y-0 left-0 flex overflow-hidden text-orange-500" style={{ width: `${(gig.rating / 5) * 100}%` }}>{[1,2,3,4,5].map((n) => <Star key={n} className="h-6 w-6 shrink-0 fill-current" />)}</div>
                            </div>
                            <span className="text-2xl font-bold">{gig.rating.toFixed(1)}</span>
                            <span className="text-lg text-muted-foreground">({gig.totalReviews})</span>
                          </div>
                          <div className="mt-4 max-w-md space-y-2">
                            {[5,4,3,2,1].map((n) => {
                              const count = gig.reviews.filter((r: any) => Math.round(Number(r.rating)) === n).length;
                              return (
                                <div key={n} className="flex items-center gap-3 text-sm">
                                  <span className="w-14 shrink-0 text-primary">{n} {n === 1 ? 'star' : 'stars'}</span>
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-foreground" style={{ width: `${(count / gig.reviews.length) * 100}%` }} /></div>
                                  <span className="w-12 shrink-0 text-primary">({count.toLocaleString()})</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        {gig.reviews.map((review: any, idx: number) => (
                          <div key={idx} className="border-b border-border pb-4">
                            <div className="flex items-start gap-3">
                              <Avatar className="w-9 h-9 shrink-0">
                                <AvatarImage src={review.buyerImage || ''} className="object-cover" />
                                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                  {(review.buyerName || 'B').charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm">{review.buyerName}</p>
                                <div className="mb-2 mt-0.5 flex items-center gap-1.5 text-sm">
                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                  <span className="font-semibold">{Number(review.rating).toFixed(1)}</span>
                                  <span className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                </div>
                                {review.comment && <p className="text-muted-foreground text-sm whitespace-pre-wrap">{review.comment}</p>}
                              </div>
                            </div>
                          </div>

                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No reviews yet</p>
                    )}
                  </TabsContent>
                  <TabsContent value="about" className="mt-4">
                    {gig.freelancerId ? (
                      <div className="space-y-4">
                        <FreelancerProfileCard freelancerId={gig.freelancerId} />
                        {gig.freelancerUserId && <ShowcaseDisplay userId={gig.freelancerUserId} scope="freelancer" compact />}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">Profile unavailable</p>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Attached Documents */}
            {docs.length > 0 && (
              <Card className={vipCardClass} style={vipCardStyle}>
                <CardHeader>
                  <CardTitle>Attached Files</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {docs.map((d, idx) => (
                    <a
                      key={idx}
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-3 rounded-md border border-border hover:bg-muted/50 transition-colors text-sm"
                    >
                      <span className="truncate flex-1">{d.name}</span>
                      <span className="text-primary text-xs">Open</span>
                    </a>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* FAQ Section */}
            {faqs.length > 0 && (
              <Card className={vipCardClass} style={vipCardStyle}>
                <CardHeader>
                  <CardTitle>Frequently Asked Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {faqs.map((faq, idx) => (
                      <AccordionItem key={faq.id || idx} value={`faq-${idx}`}>
                        <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            )}

          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Package Selection */}
            <SomAdSlot placement="gig_price" viewerRole={null} />
            {packages.length > 0 ? (
              <Card className={vipCardClass} style={vipCardStyle}>
                <CardHeader className="pb-3">
                  <div className="flex border-b border-border">
                    {packages.map((pkg) => (
                      <button
                        key={pkg.package_type}
                        onClick={() => setSelectedPackage(pkg.package_type)}
                        className={`flex-1 py-3 text-sm font-medium text-center capitalize transition-colors border-b-2 ${
                          selectedPackage === pkg.package_type
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {pkg.package_type}
                      </button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentPkg && (
                    <>
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{currentPkg.name}</h3>
                        <span className="text-2xl font-bold text-green-600">${Number(currentPkg.price).toFixed(2)}</span>
                      </div>
                      {currentPkg.delivery_time && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="w-4 h-4 mr-2" />
                          <span>{currentPkg.delivery_time} delivery</span>
                        </div>
                      )}
                      {currentPkg.revisions && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <span>🔄 {currentPkg.revisions} revision{currentPkg.revisions !== '1' ? 's' : ''}</span>
                        </div>
                      )}
                      {currentPkg.features && currentPkg.features.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-border">
                          {currentPkg.features.map((feat: string, idx: number) => (
                            <div key={idx} className="flex items-center text-sm">
                              <CheckCircle className="w-4 h-4 mr-2 text-green-500 flex-shrink-0" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <Button onClick={() => handleOrder(currentPkg)} className="w-full text-white border-0"
                              style={vipTheme ? { background: vipTheme.gradient, color: '#0B0E14', boxShadow: `0 0 16px ${vipTheme.accent}80` } : undefined}>
                        Continue (${Number(currentPkg.price).toFixed(2)})
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className={vipCardClass} style={vipCardStyle}>
                <CardHeader><CardTitle>Order This Gig</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <span className="text-2xl font-bold text-green-600">${Number(gig.base_price).toFixed(2)}</span>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{gig.delivery_time_days} days delivery</span>
                  </div>
                  <Button onClick={() => handleOrder()} className="w-full">Continue (${Number(gig.base_price).toFixed(2)})</Button>
                </CardContent>
              </Card>
            )}

            {/* Mobile sticky purchase bar */}
            <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 safe-bottom">
              <div className="flex items-center gap-3 pb-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Starting at</p>
                  <p className="text-lg font-bold text-foreground">${Number(currentPkg?.price ?? gig.base_price).toFixed(2)}</p>
                </div>
                <Button className="min-h-11 px-6" onClick={() => handleOrder(currentPkg)}>Continue</Button>
              </div>
            </div>
            <div className="h-20 lg:hidden" aria-hidden />


            {/* About Seller */}
            <Card className={vipCardClass} style={vipCardStyle}>
              <CardHeader><CardTitle>About the Seller</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar className="w-12 h-12" style={vipTheme ? { boxShadow: vipTheme.ring } : undefined}>
                      <AvatarImage src={gig.freelancerImageUrl || ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground">{initials}</AvatarFallback>
                    </Avatar>
                    <span className="absolute -bottom-0.5 -right-0.5"><OnlineIndicator userId={gig.freelancerUserId} dotOnly /></span>
                  </div>
                  <div>
                    <h4 className="font-medium inline-flex items-center gap-1.5">{gig.freelancerName}{gig.hasBlueTick && <BlueTickBadge size="sm" />}</h4>
                    <p className="text-sm text-muted-foreground">{gig.completedOrders} orders completed</p>
                    <OnlineIndicator userId={gig.freelancerUserId} />
                  </div>
                </div>
                {vipTheme && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold"
                       style={{ background: vipTheme.accentSoft, color: vipTheme.accent, boxShadow: `inset 0 0 0 1px ${vipTheme.accent}55` }}>
                    <vipTheme.Icon className="w-4 h-4" /> {vipTheme.label}
                  </div>
                )}
                {gig.isVerified && (
                  <div className="flex items-center text-sm">
                    <Shield className="w-4 h-4 mr-2 text-green-500" />
                    <span>Verified seller</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {user?.id !== gig.freelancerUserId && (
              <Card className={vipCardClass} style={vipCardStyle}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Message {gig.freelancerName}
                  </CardTitle>
                  <p className="text-sm leading-6 text-muted-foreground">Ask a question before you order. Direct chat opens after the seller accepts your request.</p>
                </CardHeader>
                <CardContent>
                  <ConnectionRequestPanel
                    freelancerUserId={gig.freelancerUserId}
                    freelancerName={gig.freelancerName}
                    gigId={gig.id}
                    category={gig.category_slug}
                    onRequestSent={() => trackBuyerEvent('contact_seller')}
                  />
                </CardContent>
              </Card>
            )}

            {/* Share this gig */}
            <div className="flex justify-center">
              <CopyLinkButton
                url={`/gig/${gig.slug || slug}`}
                label="Copy gig link"
                className="w-full sm:w-auto"
              />
            </div>

            {/* Report */}
            <div className="flex justify-center">
              <ReportDialog
                reportedUserId={gig.freelancerUserId}
                relatedGigId={gig.id}
                buttonLabel="Report this gig"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigDetails;
