import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import StepIndicator from '@/components/gig/StepIndicator';
import GigOverview from '@/components/gig/GigOverview';
import PricingPackages from '@/components/gig/PricingPackages';
import GigDescription from '@/components/gig/GigDescription';
import GalleryPublish from '@/components/gig/GalleryPublish';
import { supabase } from '@/integrations/supabase/client';
import { compressImage, compressImages } from '@/lib/imageCompress';
import { gigImageFileName } from '@/lib/seo/gigImages';
import { submitSavedGigForReview } from '@/lib/gigSubmission';

export interface GigData {
  title: string;
  category: string;
  subcategory: string;
  tags: string[];
  packages: {
    basic: PackageData;
    standard: PackageData;
    premium: PackageData;
  };
  description: string;
  faqs: FAQ[];
  buyerRequirements: string;
  images: File[];
  video?: File;
  /** Cover image shown on top of the gig video (and used as gig thumbnail) */
  videoThumbnail?: File;
  /** Edit mode: already-saved media URLs the freelancer keeps unless removed */
  existingImages?: string[];
  existingVideoUrl?: string;
  existingVideoThumb?: string;
  documents: File[];
}
export interface PackageData {
  name: string;
  price: string;
  deliveryTime: string;
  revisions: string;
  features: string[];
  isActive: boolean;
}
export interface FAQ {
  question: string;
  answer: string;
}

const CreateGig = () => {
  const navigate = useNavigate();
  const { gigId } = useParams<{ gigId?: string }>();
  const isEditMode = !!gigId;
  const [currentStep, setCurrentStep] = useState(1);
  const [confirmation, setConfirmation] = useState<'pending' | 'updated' | null>(null);
  const [loadingGig, setLoadingGig] = useState(!!gigId);
  const [hasExistingMedia, setHasExistingMedia] = useState(false);
  const [gigData, setGigData] = useState<GigData>({
    title: '',
    category: '',
    subcategory: '',
    tags: [],
    packages: {
      basic: { name: 'Basic', price: '', deliveryTime: '', revisions: '', features: [], isActive: true },
      standard: { name: 'Standard', price: '', deliveryTime: '', revisions: '', features: [], isActive: true },
      premium: { name: 'Premium', price: '', deliveryTime: '', revisions: '', features: [], isActive: true }
    },
    description: '',
    faqs: [],
    buyerRequirements: '',
    images: [],
    documents: []
  });
  const { toast } = useToast();

  // Load existing gig data for editing
  useEffect(() => {
    if (!gigId) return;
    const loadGig = async () => {
      try {
        const { data: gig } = await supabase.from('gigs').select('*').eq('id', gigId).single();
        if (!gig) { navigate('/freelancer/dashboard?section=gigs'); return; }

        setHasExistingMedia(
          (Array.isArray((gig as any).images) && (gig as any).images.length > 0) ||
          !!(gig as any).thumbnail_url ||
          !!(gig as any).video_url
        );

        const { data: videoRow } = await supabase.from('gig_media').select('file_url')
          .eq('gig_id', gigId).eq('file_type', 'video').limit(1).maybeSingle();
        const savedImages: string[] = Array.isArray((gig as any).images) && (gig as any).images.length
          ? (gig as any).images
          : ((gig as any).thumbnail_url ? [(gig as any).thumbnail_url] : []);
        const savedVideo: string | undefined = videoRow?.file_url || undefined;

        const { data: packages } = await supabase.from('gig_packages').select('*').eq('gig_id', gigId);

        const pkgMap: any = {
          basic: { name: 'Basic', price: '', deliveryTime: '', revisions: '', features: [], isActive: false },
          standard: { name: 'Standard', price: '', deliveryTime: '', revisions: '', features: [], isActive: false },
          premium: { name: 'Premium', price: '', deliveryTime: '', revisions: '', features: [], isActive: false },
        };
        (packages || []).forEach((p: any) => {
          pkgMap[p.package_type] = {
            name: p.name,
            price: String(p.price),
            deliveryTime: p.delivery_time || '',
            revisions: p.revisions || '',
            features: p.features || [],
            isActive: p.is_active,
          };
        });

        // Load FAQs
        const { data: freelancer } = await supabase.from('freelancers').select('id').eq('id', gig.freelancer_id).single();
        let faqs: FAQ[] = [];
        if (freelancer) {
          const { data: faqData } = await supabase.from('freelancer_faqs').select('*').eq('freelancer_id', freelancer.id);
          faqs = (faqData || []).map((f: any) => ({ question: f.question, answer: f.answer }));
        }

        setGigData({
          title: gig.title,
          category: (gig as any).category_slug || '',
          subcategory: (gig as any).subcategory_slug || '',
          tags: gig.tags || [],
          packages: pkgMap,
          description: gig.description || '',
          faqs,
          buyerRequirements: gig.buyer_requirements || '',
          images: [],
          existingVideoUrl: savedVideo,
          existingVideoThumb: savedVideo ? savedImages[0] : undefined,
          existingImages: savedVideo ? savedImages.slice(1) : savedImages,
          documents: [],
        });
      } catch (err) {
        console.error('Error loading gig:', err);
      } finally {
        setLoadingGig(false);
      }
    };
    loadGig();
  }, [gigId]);

  const steps = [
    { number: 1, title: 'Gig Overview', component: GigOverview },
    { number: 2, title: 'Pricing Packages', component: PricingPackages },
    { number: 3, title: 'Description & Requirements', component: GigDescription },
    { number: 4, title: 'Gallery & Publish', component: GalleryPublish }
  ];

  const updateGigData = (stepData: Partial<GigData>) => {
    setGigData(prev => ({ ...prev, ...stepData }));
  };
  const goToNextStep = () => {
    if (currentStep < 4) setCurrentStep(prev => prev + 1);
  };
  const goToPreviousStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handlePublish = async () => {
    try {
      if (!gigData.title?.trim() || !gigData.description?.trim()) {
        toast({ title: "Text required", description: "Please add a gig title and description before publishing.", variant: "destructive" });
        return;
      }
      if (gigData.video && !gigData.videoThumbnail) {
        toast({ title: "Thumbnail required", description: "Please upload a thumbnail for your gig video.", variant: "destructive" });
        return;
      }
      const keptImages = gigData.existingImages || [];
      const anyVideo = !!gigData.video || !!gigData.existingVideoUrl;
      const anyThumb = !!gigData.videoThumbnail || !!gigData.existingVideoThumb;
      if (anyVideo && !anyThumb) {
        toast({ title: "Thumbnail required", description: "Please upload a thumbnail for your gig video.", variant: "destructive" });
        return;
      }
      const hasNewMedia = keptImages.length + gigData.images.length >= 3 || (anyVideo && anyThumb);
      if (!hasNewMedia) {
        toast({ title: "Media required", description: "Upload at least 3 images or a video with its thumbnail before publishing your gig.", variant: "destructive" });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Authentication Required", description: "Please log in to create a gig.", variant: "destructive" });
        return;
      }

      let { data: freelancer } = await supabase.from('freelancers').select('id').eq('user_id', user.id).single();
      if (!freelancer) {
        const { data: newFreelancer, error: createError } = await supabase.from('freelancers').insert({ user_id: user.id }).select('id').single();
        if (createError) { toast({ title: "Error", description: "Could not create freelancer profile.", variant: "destructive" }); return; }
        freelancer = newFreelancer;
      }

      // Upload images
      const imageUrls: string[] = [];

      // Video cover image first — it becomes the gig thumbnail and video poster
      // Image file names are derived from the gig title so Google Images sees
      // "professional-logo-design.webp" instead of "IMG_1234.jpg". A short
      // random folder keeps uploads unique without polluting the file name.
      const mediaFolder = `${user.id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      let imageIndex = 0;

      if (gigData.videoThumbnail) {
        const thumb = await compressImage(gigData.videoThumbnail);
        const tExt = thumb.name.split('.').pop() || 'jpg';
        const tName = `${mediaFolder}/${gigImageFileName(gigData.title, imageIndex, tExt)}`;
        const { error: tErr } = await supabase.storage.from('gig-images').upload(tName, thumb, { contentType: thumb.type });
        if (tErr) throw tErr;
        else { imageUrls.push(supabase.storage.from('gig-images').getPublicUrl(tName).data.publicUrl); imageIndex += 1; }
      } else if (anyVideo && gigData.existingVideoThumb) {
        imageUrls.push(gigData.existingVideoThumb); imageIndex += 1;
      }
      // Previously saved images the freelancer kept
      for (const url of keptImages) { imageUrls.push(url); imageIndex += 1; }

      const optimizedImages = await compressImages(gigData.images);
      for (const imageFile of optimizedImages) {
        const fileExt = imageFile.name.split('.').pop() || 'jpg';
        const fileName = `${mediaFolder}/${gigImageFileName(gigData.title, imageIndex, fileExt)}`;
        const { error: uploadError } = await supabase.storage.from('gig-images').upload(fileName, imageFile, { contentType: imageFile.type });
        if (uploadError) throw uploadError;
        const { data: publicUrl } = supabase.storage.from('gig-images').getPublicUrl(fileName);
        imageUrls.push(publicUrl.publicUrl);
        imageIndex += 1;
      }

      // Upload video (if any) to gig-media bucket

      let videoUrl: string | null = null;
      if (gigData.video) {
        const ext = gigData.video.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
        const { error: vErr } = await supabase.storage.from('gig-media').upload(fileName, gigData.video, { contentType: gigData.video.type || 'video/mp4' });
        if (vErr) throw vErr;
        else { videoUrl = supabase.storage.from('gig-media').getPublicUrl(fileName).data.publicUrl; }
      }

      // Upload documents
      const docUrls: { url: string; name: string }[] = [];
      for (const doc of gigData.documents) {
        const ext = doc.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
        const { error: dErr } = await supabase.storage.from('gig-media').upload(fileName, doc, { contentType: doc.type || 'application/octet-stream' });
        if (dErr) throw dErr;
        docUrls.push({ url: supabase.storage.from('gig-media').getPublicUrl(fileName).data.publicUrl, name: doc.name });
      }

      const activePackage = Object.values(gigData.packages).find(pkg => pkg.isActive);
      if (!activePackage || !activePackage.price) {
        toast({ title: "Package Required", description: "Please set a price for at least one package.", variant: "destructive" });
        return;
      }

      const thumbnailUrl = imageUrls.length > 0 ? imageUrls[0] : null;

      let gigRecord: any;

      if (isEditMode && gigId) {
        // Update existing gig
        const updateData: any = {
          title: gigData.title,
          description: gigData.description || 'No description provided',
          base_price: parseFloat(activePackage.price),
          delivery_time_days: parseInt(activePackage.deliveryTime) || 7,
          tags: gigData.tags,
          buyer_requirements: gigData.buyerRequirements,
          category_slug: gigData.category,
          subcategory_slug: gigData.subcategory,
        };
        updateData.images = imageUrls.length > 0 ? imageUrls : null;
        updateData.thumbnail_url = thumbnailUrl;

        const { data, error } = await supabase.from('gigs').update(updateData).eq('id', gigId).select().single();
        if (error) throw error;
        gigRecord = data;

        // Delete old packages and re-insert
        const { error: deletePackagesError } = await supabase.from('gig_packages').delete().eq('gig_id', gigId);
        if (deletePackagesError) throw deletePackagesError;

        // Replace gig_media entries when new ones are uploaded
        if (videoUrl || !gigData.existingVideoUrl) {
          const { error: deleteVideoError } = await supabase.from('gig_media').delete().eq('gig_id', gigId).eq('file_type', 'video');
          if (deleteVideoError) throw deleteVideoError;
        }
        if (docUrls.length > 0) {
          const { error: deleteDocumentsError } = await supabase.from('gig_media').delete().eq('gig_id', gigId).eq('file_type', 'document');
          if (deleteDocumentsError) throw deleteDocumentsError;
        }
      } else {
        // Create new gig
        const { data, error } = await supabase.from('gigs').insert({
          freelancer_id: freelancer.id,
          title: gigData.title,
          description: gigData.description || 'No description provided',
          base_price: parseFloat(activePackage.price),
          delivery_time_days: parseInt(activePackage.deliveryTime) || 7,
          images: imageUrls.length > 0 ? imageUrls : null,
          thumbnail_url: thumbnailUrl,
          status: 'draft',
          tags: gigData.tags,
          buyer_requirements: gigData.buyerRequirements,
          category_slug: gigData.category,
          subcategory_slug: gigData.subcategory,
        } as any).select().single();
        if (error) throw error;
        gigRecord = data;
      }

      // Insert packages
      const packageEntries = Object.entries(gigData.packages)
        .filter(([, pkg]) => pkg.isActive)
        .map(([type, pkg]) => ({
          gig_id: gigRecord.id,
          package_type: type,
          name: pkg.name,
          price: parseFloat(pkg.price) || 0,
          delivery_time: pkg.deliveryTime,
          revisions: pkg.revisions,
          features: pkg.features,
          is_active: true,
        }));

      if (packageEntries.length > 0) {
        const { error: pkgError } = await supabase.from('gig_packages').insert(packageEntries);
        if (pkgError) throw pkgError;
      }

      // Insert gig media (video + documents) into gig_media table
      const mediaEntries: any[] = [];
      if (videoUrl) mediaEntries.push({ gig_id: gigRecord.id, file_type: 'video', file_url: videoUrl });
      for (const d of docUrls) mediaEntries.push({ gig_id: gigRecord.id, file_type: 'document', file_url: d.url });
      if (mediaEntries.length > 0) {
        const { error: mErr } = await supabase.from('gig_media').insert(mediaEntries);
        if (mErr) throw mErr;
      }

      // Save FAQs
      if (gigData.faqs.length > 0 && freelancer) {
        // Delete old FAQs for this freelancer then re-insert
        if (isEditMode) {
          const { error: deleteFaqError } = await supabase.from('freelancer_faqs').delete().eq('freelancer_id', freelancer.id);
          if (deleteFaqError) throw deleteFaqError;
        }
        const faqEntries = gigData.faqs
          .filter(f => f.question.trim() && f.answer.trim())
          .map(f => ({ freelancer_id: freelancer.id, question: f.question, answer: f.answer }));
        if (faqEntries.length > 0) {
          const { error: faqError } = await supabase.from('freelancer_faqs').insert(faqEntries);
          if (faqError) throw faqError;
        }
      }

      // Corrected gigs must resubmit too; never write an active status from this form.
      const saved = await submitSavedGigForReview(supabase as any, gigRecord.id,
        !isEditMode || !['approved', 'published'].includes(gigRecord.review_status));
      const pendingReview = saved.review_status === 'pending_review';

      setConfirmation(pendingReview ? 'pending' : 'updated');
    } catch (error) {
      console.error('Error publishing gig:', error);
      const message = error && typeof error === 'object' && 'message' in error
        ? String(error.message) : "Please try submitting again.";
      toast({ title: "Error Publishing Gig", description: message, variant: "destructive" });
    }
  };

  if (loadingGig) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading gig data...</div>;
  }

  const CurrentStepComponent = steps[currentStep - 1].component;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-6">
          <Link to="/freelancer/dashboard?section=gigs" aria-label="Back to My Gigs" className="shrink-0 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /></Link>
          <StepIndicator currentStep={currentStep} steps={steps} />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-8">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">{isEditMode ? 'Edit Gig' : 'Create New Gig'}</h1>
          <p className="text-sm text-muted-foreground">Step {currentStep} of {steps.length} · {steps[currentStep - 1].title}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6 lg:p-8">
          <CurrentStepComponent gigData={gigData} updateGigData={updateGigData} onNext={goToNextStep} onPrevious={goToPreviousStep} onPublish={handlePublish} hasExistingMedia={hasExistingMedia} isFirstStep={currentStep === 1} isLastStep={currentStep === 4} />
        </div>
        <div className="mt-5">
          <Link to="/freelancer/dashboard?section=gigs" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to My Gigs</span>
          </Link>
        </div>
      </div>
      <Dialog open={confirmation !== null} onOpenChange={(open) => { if (!open) navigate('/freelancer/dashboard?section=gigs'); }}>
        <DialogContent className="max-w-md text-center">
          <div className="gig-success-mark mx-auto mt-3 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"><Check className="h-10 w-10" strokeWidth={2.5} /></div>
          <DialogHeader className="sm:text-center">
            <DialogTitle className="text-2xl">{confirmation === 'pending' ? 'Gig submitted successfully' : 'Gig updated successfully'}</DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">{confirmation === 'pending' ? 'Your gig is Pending Review. Our team will review it within 5 hours. It becomes visible after approval.' : 'Your changes have been saved.'}</DialogDescription>
          </DialogHeader>
          <Button className="mt-3 w-full" onClick={() => navigate('/freelancer/dashboard?section=gigs')}><Check />Done</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default CreateGig;
