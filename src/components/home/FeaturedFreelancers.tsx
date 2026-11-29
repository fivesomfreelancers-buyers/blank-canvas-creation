import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BadgeCheck, Crown, Gem, Medal, Star } from 'lucide-react';
import type { SearchGigResult } from '@/hooks/useGigSearch';
import { supabase } from '@/integrations/supabase/client';

interface RankedFreelancer {
  id: string;
  name: string;
  avatar: string;
  username: string | null;
  skill: string;
  score: number;
  rating: number;
}

const AWARDS = [
  { label: 'Champion', Icon: Crown, cls: 'top-freelancer-award-gold' },
  { label: 'Silver', Icon: Medal, cls: 'top-freelancer-award-silver' },
  { label: 'Bronze', Icon: Medal, cls: 'top-freelancer-award-bronze' },
  { label: 'Platinum', Icon: Gem, cls: 'top-freelancer-award-platinum' },
  { label: 'Excellence', Icon: Award, cls: 'top-freelancer-award-blue' },
];

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="top-freelancer-rating" aria-label={rating > 0 ? `${rating.toFixed(1)} out of 5 stars` : 'No ratings yet'}>
      <span className="top-freelancer-stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Star key={index} className={index < Math.round(rating) ? 'is-filled' : ''} />
        ))}
      </span>
      <span>{rating > 0 ? rating.toFixed(1) : 'Not rated yet'}</span>
    </span>
  );
}

export function useTopFreelancers(gigs: SearchGigResult[]) {
  const [top, setTop] = React.useState<RankedFreelancer[]>([]);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error } = await (supabase.rpc as any)('get_top_ranked_freelancers', { _limit: 10 });
      if (!active) return;
      if (error) {
        console.error('Top freelancers could not be loaded:', error);
        setLoaded(true);
        return;
      }

      const rows = (data ?? []) as any[];
      const gigRatings = new Map<string, number>();
      gigs.forEach((gig) => {
        if (gig.rating > 0 && !gigRatings.has(gig.freelancerId)) gigRatings.set(gig.freelancerId, gig.rating);
      });
      const { data: freelancerRows } = await supabase
        .from('freelancers')
        .select('id,rating')
        .in('id', rows.map((row) => row.freelancer_id));
      if (!active) return;
      const ratings = new Map((freelancerRows ?? []).map((row) => [row.id, Number(row.rating ?? 0)]));

      setTop(rows.map((row) => ({
        id: row.freelancer_id,
        name: row.full_name || 'Freelancer',
        avatar: row.avatar ?? '',
        username: row.username,
        skill: row.skill || 'Freelancer',
        score: Number(row.ranking_score ?? 0),
        rating: ratings.get(row.freelancer_id) ?? gigRatings.get(row.freelancer_id) ?? 0,
      })));
      setLoaded(true);
    };
    void load();
    return () => { active = false; };
  }, [gigs]);

  return top;
}

export default function FeaturedFreelancers({ gigs }: { gigs: SearchGigResult[] }) {
  const top = useTopFreelancers(gigs);
  const loaded = true;
  if (!loaded || top.length === 0) return null;

  return (
    <section aria-labelledby="freelancers-heading" className="top-freelancers-section px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="home-kicker">Fivesom’s leading talent</span>
            <h2 id="freelancers-heading" className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Top freelancers, ranked by results</h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">Ten real professionals, ordered by their Fivesom performance score. Explore their skills, ratings and profiles.</p>
          </div>
          <Link to="/explore" className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5">
            Explore freelancers <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="top-freelancers-grid mt-10">
          {top.map((freelancer, index) => {
            const award = AWARDS[index];
            return (
              <li key={freelancer.id} className={`top-freelancer-slot top-freelancer-slot-${index + 1}`}>
                <Link
                  to={freelancer.username ? `/freelancer/${freelancer.username}` : `/profile/${freelancer.id}`}
                  className={`top-freelancer-card ${index === 0 ? 'is-champion' : ''}`}
                  aria-label={`Rank ${index + 1}: ${freelancer.name}, score ${freelancer.score}`}
                >
                  <span className="top-freelancer-card-top">
                    <span className="top-freelancer-rank">#{index + 1}</span>
                    {award && (
                      <span className={`top-freelancer-award ${award.cls}`} title={award.label}>
                        <award.Icon aria-hidden="true" />
                        <span>{award.label}</span>
                      </span>
                    )}
                  </span>
                  <span className="top-freelancer-avatar">
                    {freelancer.avatar ? (
                      <img src={freelancer.avatar} alt={`${freelancer.name} profile`} loading="lazy" />
                    ) : (
                      <span aria-hidden="true">{freelancer.name.charAt(0).toUpperCase()}</span>
                    )}
                  </span>
                  <span className="top-freelancer-name">{freelancer.name}</span>
                  <span className="top-freelancer-skill">{freelancer.skill}</span>
                  <RatingStars rating={freelancer.rating} />
                  <span className="top-freelancer-score"><strong>{freelancer.score.toFixed(0)}</strong><span>Performance score</span></span>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground"><BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" /> Real profiles. Real marketplace activity. No invented rankings.</p>
      </div>
    </section>
  );
}
