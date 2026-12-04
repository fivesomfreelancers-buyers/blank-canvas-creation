export interface AcademyCourseRecord { id: string; instructor_id: string; price: number | string; status: string }
export interface AcademyEnrollmentRecord { id: string; course_id: string; student_id: string; created_at: string }
export interface AcademyApplicationRecord { plan: string; status: string }

export function academyManagementStats(courses: AcademyCourseRecord[], enrollments: AcademyEnrollmentRecord[], apps: AcademyApplicationRecord[]) {
  const prices = new Map(courses.map(c => [c.id, Number(c.price)]));
  return {
    courses: courses.length,
    published: courses.filter(c => c.status === 'published').length,
    students: new Set(enrollments.map(e => e.student_id)).size,
    enrollments: enrollments.length,
    freeEnrollments: enrollments.filter(e => prices.get(e.course_id) === 0).length,
    pricedEnrollments: enrollments.filter(e => (prices.get(e.course_id) ?? 0) > 0).length,
    approved: apps.filter(a => a.status === 'approved').length,
    pending: apps.filter(a => a.status === 'pending_review').length,
    golden: apps.filter(a => a.status === 'approved' && a.plan === 'golden').length,
    platinum: apps.filter(a => a.status === 'approved' && a.plan === 'platinum').length,
    // The existing enrollment records have no paid amount or payment status.
    verifiedRevenue: null,
  };
}