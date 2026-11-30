import { useEffect, useState } from 'react';
import { db } from '@/lib/academy';

export type Person = { id: string; full_name: string; avatar_url: string | null; bio?: string | null; title?: string | null };

export function usePeople(ids: string[]) {
  const [people, setPeople] = useState<Record<string, Person>>({});
  const key = Array.from(new Set(ids)).sort().join(',');
  useEffect(() => {
    if (!key) return;
    db.rpc('academy_people', { _ids: key.split(',') }).then(({ data }: any) => {
      setPeople(Object.fromEntries((data ?? []).map((p: Person) => [p.id, p])));
    });
  }, [key]);
  return people;
}

export function Avatar({ person, size = 36 }: { person?: Person; size?: number }) {
  const name = person?.full_name || 'Member';
  return person?.avatar_url
    ? <img src={person.avatar_url} alt={name} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
    : <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">{name.charAt(0).toUpperCase()}</span>;
}
