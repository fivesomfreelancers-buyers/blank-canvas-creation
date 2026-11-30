import CourseChat from './CourseChat';
import { useAuth } from '@/hooks/useAuth';

export default function CourseCommunity({ courseId, instructorId }: { courseId: string; instructorId: string }) {
  const { user } = useAuth();
  if (!user) return null;
  return <CourseChat courseId={courseId} userId={user.id} instructorId={instructorId} heading="Course community chat" />;
}
