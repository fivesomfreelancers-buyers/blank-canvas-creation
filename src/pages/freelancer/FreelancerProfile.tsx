import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Star, MapPin, Calendar, Edit, Eye } from 'lucide-react';
import FeedbackDisplay from '@/components/feedback/FeedbackDisplay';
import EditProfileModal from '@/components/profile/EditProfileModal';
import ProfilePreviewModal from '@/components/profile/ProfilePreviewModal';
import FreelancerFAQManager from '@/components/faq/FreelancerFAQManager';
import { supabase } from '@/integrations/supabase/client';
import FreelancerProfileCard from '@/components/profile/FreelancerProfileCard';
import PortfolioManager from '@/components/profile/PortfolioManager';
import { FREELANCER_PUBLIC_COLUMNS } from '@/lib/freelancerEarnings';
import CopyLinkButton from '@/components/common/CopyLinkButton';

const FreelancerProfile = () => {
  const [profile, setProfile] = useState<any>(null);
  const [freelancerData, setFreelancerData] = useState<any>(null);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, full_name, username, profile_image_url, bio, professional_title, location, skills, languages, industry, member_since, last_seen, created_at, role')
        .eq('id', user.id)
        .maybeSingle();

      const { data: freelancer } = await supabase
        .from('freelancers')
        .select(FREELANCER_PUBLIC_COLUMNS)
        .eq('user_id', user.id)
        .maybeSingle();

      setProfile(profileData);
      setFreelancerData(freelancer);
      setFeedback([]);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const averageRating = freelancerData?.rating || 0;
  const totalReviews = feedback.length;
  const skills = freelancerData?.skills || [];
  const initials = (profile?.full_name || 'U').split(' ').map((n: string) => n[0]).join('').toUpperCase();

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 p-3 sm:p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 p-3 sm:p-6">
      <div className="mx-auto max-w-6xl px-1 sm:px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base">Preview how buyers see your profile</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:space-x-3 sm:gap-0">
            {profile?.username && (
              <CopyLinkButton
                url={`/freelancer/${profile.username}`}
                label="Copy profile link"
                className="w-full sm:w-auto"
              />
            )}
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setPreviewOpen(true)}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button className="w-full sm:w-auto" onClick={() => setEditOpen(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-8">
          <aside className="grid gap-5 lg:sticky lg:top-24">
          {/* Profile Header */}
          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <Avatar className="w-28 h-28 ring-4 ring-primary/15 flex-shrink-0">
                  <AvatarImage src={profile?.profile_image_url || ''} className="object-cover" />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl sm:text-2xl font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="w-full">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">{profile?.full_name || 'Your Name'}</h2>
                  <p className="text-muted-foreground mb-3 sm:mb-2 text-sm sm:text-base">{profile?.professional_title || freelancerData?.bio || 'Add your professional title'}</p>
                  <div className="flex flex-col gap-2 border-y border-border py-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center justify-center sm:justify-start">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{profile?.location || 'Add location'}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>Member since {new Date(profile?.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 text-sm">
                    {totalReviews > 0 ? (
                      <>
                        <div className="flex items-center justify-center sm:justify-start">
                          <div className="flex items-center mr-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`w-4 h-4 ${star <= averageRating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                            ))}
                          </div>
                          <span className="font-medium">{averageRating.toFixed(1)}</span>
                          <span className="text-muted-foreground ml-1">({totalReviews} reviews)</span>
                        </div>
                        <span className="text-muted-foreground hidden sm:inline">•</span>
                        <span className="text-muted-foreground text-center sm:text-left">{freelancerData?.completed_orders || 0} orders completed</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground text-center sm:text-left">No reviews yet - complete your first order to get started</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Skills & Expertise</CardTitle>
            </CardHeader>
            <CardContent>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2 ">
                  {skills.map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Add your skills to help buyers find you
                </p>
              )}
            </CardContent>
          </Card>

          </aside>
          <div className="grid min-w-0 gap-5">
          {/* About Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">About Me</CardTitle>
            </CardHeader>
            <CardContent>
              {freelancerData?.bio || profile?.bio ? (
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  {freelancerData?.bio || profile?.bio}
                </p>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Add your bio to tell buyers about your experience and expertise
                </p>
              )}
            </CardContent>
          </Card>

          {/* FAQ Manager */}
          {freelancerData?.id && (
            <FreelancerFAQManager freelancerId={freelancerData.id} />
          )}

          {/* Portfolio editor — only visible to verified freelancers */}
          {freelancerData?.id && freelancerData.is_verified && (
            <PortfolioManager freelancerId={freelancerData.id} isVerified={true} />
          )}


          {/* Public preview — exactly what buyers see */}
          {freelancerData?.id && (
            <Card>
              <CardHeader><CardTitle className="text-lg sm:text-xl flex items-center gap-2"><Eye className="w-5 h-5" /> Public Profile Preview</CardTitle></CardHeader>
              <CardContent><FreelancerProfileCard freelancerId={freelancerData.id} /></CardContent>
            </Card>
          )}

          {/* Feedback Display */}
          <FeedbackDisplay
            freelancerUserId={userId}
            freelancerId={freelancerData?.id}
            averageRating={averageRating}
          />
          </div>
        </div>
      </div>

      {/* Modals */}
      {editOpen && (
        <EditProfileModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          profile={profile}
          freelancerData={freelancerData}
          userId={userId}
          onSaved={fetchProfile}
        />
      )}
      {previewOpen && (
        <ProfilePreviewModal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          profile={profile}
          freelancerData={freelancerData}
          feedback={feedback}
        />
      )}
    </div>
  );
};

export default FreelancerProfile;
