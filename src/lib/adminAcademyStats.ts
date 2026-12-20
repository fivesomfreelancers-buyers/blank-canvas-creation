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

export interface AcademyStudentRow { studentId: string; courseIds: string[]; firstJoined: string }
export interface AcademyInstructorRow {
  instructorId: string; courseIds: string[]; published: number;
  students: AcademyStudentRow[]; enrollments: number; pricedEnrollments: number;
  /** Enrollments × current course price. An estimate, never confirmed income. */
  listValue: number;
}

/** Groups every course and its students under the instructor who owns the course. */
export function academyInstructorBreakdown(courses: AcademyCourseRecord[], enrollments: AcademyEnrollmentRecord[], instructorIds: string[] = []): AcademyInstructorRow[] {
  const rows = new Map<string, AcademyInstructorRow & { byStudent: Map<string, AcademyStudentRow> }>();
  const row = (id: string) => {
    if (!rows.has(id)) rows.set(id, { instructorId: id, courseIds: [], published: 0, students: [], enrollments: 0, pricedEnrollments: 0, listValue: 0, byStudent: new Map() });
    return rows.get(id)!;
  };
  instructorIds.forEach(row);
  const courseById = new Map(courses.map(c => [c.id, c]));
  for (const c of courses) { const r = row(c.instructor_id); r.courseIds.push(c.id); if (c.status === 'published') r.published += 1; }
  for (const e of enrollments) {
    const c = courseById.get(e.course_id);
    if (!c) continue;
    const r = row(c.instructor_id), price = Number(c.price) || 0;
    r.enrollments += 1; r.listValue += price; if (price > 0) r.pricedEnrollments += 1;
    const s = r.byStudent.get(e.student_id);
    if (!s) r.byStudent.set(e.student_id, { studentId: e.student_id, courseIds: [e.course_id], firstJoined: e.created_at });
    else { if (!s.courseIds.includes(e.course_id)) s.courseIds.push(e.course_id); if (e.created_at < s.firstJoined) s.firstJoined = e.created_at; }
  }
  return [...rows.values()].map(({ byStudent, ...r }) => ({ ...r, students: [...byStudent.values()] }))
    .sort((a, b) => b.students.length - a.students.length || b.enrollments - a.enrollments);
}
