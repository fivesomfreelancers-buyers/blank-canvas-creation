import { useEffect, useState } from 'react';
import { dayNumber } from '@/lib/dailyRotation';

/** Today's day number; updates by itself at midnight UTC so an open page also rotates. */
export function useDayNumber() {
  const [day, setDay] = useState(() => dayNumber());
  useEffect(() => {
    const msToNext = (day + 1) * 86_400_000 - Date.now() + 1000;
    const t = setTimeout(() => setDay(dayNumber()), Math.max(msToNext, 1000));
    return () => clearTimeout(t);
  }, [day]);
  return day;
}
