import { useState } from 'react';
import { Award, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import cert from '@/assets/fivesom-certificate-blank.png.asset.json';
import { toast } from 'sonner';

export const certificateUrl = cert.url;

async function render(name: string, course: string, date: string) {
  const img = new Image(); img.src = cert.url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d')!; x.drawImage(img, 0, 0);
  const W = c.width, H = c.height; x.textAlign = 'center'; x.fillStyle = '#1e293b';
  x.font = `italic 700 ${Math.round(H * 0.055)}px Georgia, serif`; x.fillText(name, W / 2, H * 0.455, W * 0.52);
  x.font = `700 ${Math.round(H * 0.038)}px Georgia, serif`; x.fillText(course, W / 2, H * 0.625, W * 0.6);
  x.font = `600 ${Math.round(H * 0.026)}px Arial, sans-serif`; x.fillText(date, W * 0.237, H * 0.81, W * 0.2);
  return new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
}

export default function CertificateMaker() {
  const [name, setName] = useState(''); const [course, setCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!name.trim() || !course.trim()) { toast.error('Enter the student name and course title'); return; }
    setBusy(true);
    try {
      const blob = await render(name.trim(), course.trim(), date);
      const u = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = u; a.download = `Fivesom-Certificate-${name.trim().replace(/\s+/g, '-')}.png`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 30000);
    } catch { toast.error('Could not create the certificate'); } finally { setBusy(false); }
  };
  return <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
    <h3 className="flex items-center gap-2 text-xl font-bold"><Award className="h-5 w-5 text-primary" />Certificate of completion</h3>
    <p className="mt-1 text-sm text-muted-foreground">Fill in the details and download a ready Fivesom certificate for your student.</p>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Input placeholder="Student name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Course title" value={course} onChange={(e) => setCourse(e.target.value)} />
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Button className="w-full" disabled={busy} onClick={go}><Download className="mr-2 h-4 w-4" />{busy ? 'Creating…' : 'Download certificate'}</Button>
      </div>
      <div className="relative overflow-hidden rounded-xl border border-border bg-white">
        <img src={cert.url} alt="Fivesom certificate" className="w-full" />
        <p className="absolute inset-x-0 top-[40%] truncate px-[24%] text-center font-serif text-[clamp(10px,2.4vw,20px)] font-bold italic text-slate-800">{name}</p>
        <p className="absolute inset-x-0 top-[58%] truncate px-[20%] text-center font-serif text-[clamp(8px,1.6vw,14px)] font-bold text-slate-800">{course}</p>
        <p className="absolute left-[13%] top-[78%] w-[21%] text-center text-[clamp(6px,1vw,10px)] font-semibold text-slate-800">{date}</p>
      </div>
    </div>
  </div>;
}
