import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Upload, X, Image, Video, FileText, CheckCircle } from 'lucide-react';
import { GigData } from '../../pages/CreateGig';
import GigFieldHelp from './GigFieldHelp';

interface GalleryPublishProps {
  gigData: GigData;
  updateGigData: (data: Partial<GigData>) => void;
  onPrevious: () => void;
  onPublish: () => Promise<void>;
  hasExistingMedia?: boolean;
}

const SectionHeading = ({ title, description }: { title: string; description: string }) => (
  <div>
    <h3 className="text-base font-semibold text-foreground">{title}</h3>
    <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
  </div>
);

const RemoveButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <Button type="button" size="icon" variant="secondary" className="absolute right-2 top-2 h-8 w-8 rounded-full shadow-sm" onClick={onClick} aria-label={label}><X className="h-4 w-4" /></Button>
);

const GalleryPublish = ({ gigData, updateGigData, onPrevious, onPublish }: GalleryPublishProps) => {
  const [isPublishing, setIsPublishing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const MAX_VIDEO_SECONDS = 60;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setImageError(null);
    const valid = files.filter((file) => /^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= 5 * 1024 * 1024);
    if (valid.length < files.length) setImageError('Only JPG, PNG or WEBP images up to 5MB are accepted.');
    const room = 3 - gigData.images.length - (gigData.existingImages?.length || 0);
    if (valid.length > room) setImageError('You can upload up to 3 images.');
    if (room > 0 && valid.length) updateGigData({ images: [...gigData.images, ...valid.slice(0, room)] });
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setVideoError(null);
    const url = URL.createObjectURL(file);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      const duration = probe.duration;
      URL.revokeObjectURL(url);
      if (!isFinite(duration)) { setVideoError('Could not read the video length. Please try another file.'); return; }
      if (duration > MAX_VIDEO_SECONDS + 0.5) { setVideoError(`Video is ${Math.round(duration)}s long. Maximum allowed is 1 minute (60s).`); return; }
      updateGigData({ video: file });
    };
    probe.onerror = () => { URL.revokeObjectURL(url); setVideoError('This file is not a supported video format.'); };
    probe.src = url;
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) updateGigData({ documents: [...gigData.documents, ...Array.from(e.target.files)] });
    e.target.value = '';
  };

  const removeVideo = () => { updateGigData({ video: undefined, existingVideoUrl: undefined }); setVideoError(null); };
  const removeVideoThumbnail = () => updateGigData({ videoThumbnail: undefined, existingVideoThumb: undefined });
  const handlePublish = async () => { setIsPublishing(true); try { await onPublish(); } finally { setIsPublishing(false); } };

  const existingImages = gigData.existingImages || [];
  const totalImages = existingImages.length + gigData.images.length;
  const anyVideo = Boolean(gigData.video || gigData.existingVideoUrl);
  const thumbSrc = gigData.videoThumbnail ? URL.createObjectURL(gigData.videoThumbnail) : gigData.existingVideoThumb;
  const videoNeedsThumb = anyVideo && !thumbSrc;
  const hasMedia = !videoNeedsThumb && (totalImages >= 3 || (anyVideo && Boolean(thumbSrc)));
  const hasText = Boolean(gigData.title?.trim() && gigData.description?.trim());
  const isValid = hasMedia && hasText;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Showcase your service</h2>
        <p className="mt-1 text-sm text-muted-foreground">Add clear work samples, then review and publish your Gig.</p>
      </div>

      <GigFieldHelp topic="Images"><section className="space-y-4 border-b border-border pb-8">
        <SectionHeading title="Images (3 required, or add a video)" description="Use high-quality images that show buyers what you can create. JPG, PNG or WEBP, up to 5MB each." />
        {totalImages > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {existingImages.map((url, index) => (
              <div key={url} className="relative overflow-hidden rounded-lg border border-border bg-muted">
                <img src={url} alt={`Saved gig image ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
                <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-1 text-xs text-foreground">Saved</span>
                <RemoveButton onClick={() => updateGigData({ existingImages: existingImages.filter((_, itemIndex) => itemIndex !== index) })} label={`Remove saved image ${index + 1}`} />
              </div>
            ))}
            {gigData.images.map((image, index) => (
              <div key={`${image.name}-${index}`} className="relative overflow-hidden rounded-lg border border-border bg-muted">
                <img src={URL.createObjectURL(image)} alt={`Gig image ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
                {index === 0 && existingImages.length === 0 && <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-1 text-xs text-foreground">Primary</span>}
                <RemoveButton onClick={() => updateGigData({ images: gigData.images.filter((_, itemIndex) => itemIndex !== index) })} label={`Remove image ${index + 1}`} />
              </div>
            ))}
          </div>
        )}
        {totalImages < 3 && (
          <label htmlFor="images" className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/20 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-primary/5">
            <Upload className="mb-2 h-7 w-7 text-muted-foreground" />
            <span className="font-medium text-primary">Upload images</span>
            <span className="mt-1 text-xs text-muted-foreground">{totalImages}/3 uploaded · choose one or more</span>
            <input id="images" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} className="sr-only" />
          </label>
        )}
        {imageError && <p className="text-sm text-destructive">{imageError}</p>}
      </section></GigFieldHelp>

      <GigFieldHelp topic="Video"><section className="space-y-4 border-b border-border pb-8">
        <SectionHeading title="Video (optional)" description="Add one video up to 60 seconds and 100MB. A separate video thumbnail is required." />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Video file</p>
            {gigData.video ? (
              <div className="flex min-h-32 items-center gap-3 rounded-lg border border-border bg-muted/20 p-4">
                <Video className="h-7 w-7 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 break-words text-sm">{gigData.video.name}</span>
                <Button type="button" size="icon" variant="ghost" onClick={removeVideo} aria-label="Remove video"><X className="h-4 w-4" /></Button>
              </div>
            ) : gigData.existingVideoUrl ? (
              <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
                <video src={gigData.existingVideoUrl} poster={gigData.existingVideoThumb} controls preload="metadata" className="aspect-video w-full object-contain" />
                <RemoveButton onClick={removeVideo} label="Remove saved video" />
              </div>
            ) : (
              <label htmlFor="video" className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/20 p-5 text-center hover:border-primary hover:bg-primary/5">
                <Video className="mb-2 h-7 w-7 text-muted-foreground" /><span className="font-medium text-primary">Upload video</span><span className="mt-1 text-xs text-muted-foreground">MP4 · max. 60 seconds</span>
                <input id="video" type="file" accept="video/*" onChange={handleVideoUpload} className="sr-only" />
              </label>
            )}
            {videoError && <p className="mt-2 text-sm text-destructive">{videoError}</p>}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Video thumbnail {anyVideo && '*'}</p>
            {thumbSrc ? (
              <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
                <img src={thumbSrc} alt="Video cover" className="aspect-video w-full object-cover" />
                <RemoveButton onClick={removeVideoThumbnail} label="Remove video thumbnail" />
              </div>
            ) : (
              <label htmlFor="video-thumbnail" className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/20 p-5 text-center hover:border-primary hover:bg-primary/5">
                <Image className="mb-2 h-7 w-7 text-muted-foreground" /><span className="font-medium text-primary">Upload thumbnail</span><span className="mt-1 text-xs text-muted-foreground">Used on the video and Gig card</span>
                <input id="video-thumbnail" type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) updateGigData({ videoThumbnail: file }); }} className="sr-only" />
              </label>
            )}
          </div>
        </div>
      </section></GigFieldHelp>

      <GigFieldHelp topic="Documents"><section className="space-y-4 border-b border-border pb-8">
        <SectionHeading title="Documents (optional)" description="Add portfolio samples or supporting PDF, DOC, DOCX or TXT files." />
        {gigData.documents.length > 0 && (
          <ul className="space-y-2">
            {gigData.documents.map((doc, index) => (
              <li key={`${doc.name}-${index}`} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <FileText className="h-5 w-5 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 break-words text-sm">{doc.name}</span>
                <Button type="button" size="icon" variant="ghost" onClick={() => updateGigData({ documents: gigData.documents.filter((_, itemIndex) => itemIndex !== index) })} aria-label={`Remove ${doc.name}`}><X className="h-4 w-4" /></Button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="documents" className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/20 p-5 text-center hover:border-primary hover:bg-primary/5">
          <FileText className="mb-2 h-7 w-7 text-muted-foreground" /><span className="font-medium text-primary">Upload documents</span><span className="mt-1 text-xs text-muted-foreground">PDF, DOC, DOCX or TXT</span>
          <input id="documents" type="file" multiple accept=".pdf,.doc,.docx,.txt" onChange={handleDocumentUpload} className="sr-only" />
        </label>
      </section></GigFieldHelp>

      <section className="rounded-lg border border-primary/20 bg-primary/5 p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-semibold text-foreground"><CheckCircle className="h-5 w-5 text-primary" />Review your Gig</h3>
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div className="min-w-0"><dt className="text-muted-foreground">Title</dt><dd className="mt-0.5 break-words font-medium">{gigData.title || 'Not added'}</dd></div>
          <div className="min-w-0"><dt className="text-muted-foreground">Category</dt><dd className="mt-0.5 break-words font-medium">{gigData.category || 'Not selected'}{gigData.subcategory ? ` → ${gigData.subcategory}` : ''}</dd></div>
          <div><dt className="text-muted-foreground">Active packages</dt><dd className="mt-0.5 font-medium">{Object.values(gigData.packages).filter((pkg) => pkg.isActive).length}</dd></div>
          <div><dt className="text-muted-foreground">Media</dt><dd className="mt-0.5 font-medium">{totalImages} images · {anyVideo ? 'Video added' : 'No video'}</dd></div>
        </dl>
      </section>

      {!isValid && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {!hasText && <p>Add a Gig title and description before publishing.</p>}
          {videoNeedsThumb && <p>Add a thumbnail for your video.</p>}
          {!hasMedia && !videoNeedsThumb && <p>Upload 3 images ({totalImages}/3), or a video with its thumbnail.</p>}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button onClick={onPrevious} variant="outline" className="w-full gap-2 sm:w-auto"><ArrowLeft className="h-4 w-4" />Back</Button>
        <Button onClick={handlePublish} disabled={!isValid || isPublishing} className="w-full gap-2 sm:w-auto">
          {isPublishing ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" /> : <CheckCircle className="h-4 w-4" />}
          {isPublishing ? 'Publishing…' : 'Publish Gig'}
        </Button>
      </div>
    </div>
  );
};

export default GalleryPublish;
